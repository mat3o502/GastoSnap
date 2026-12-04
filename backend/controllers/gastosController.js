const pool = require('../config/db');
const fs = require('fs');
const path = require('path');

const CATEGORIAS = ['Alimentación', 'Transporte', 'Servicios', 'Entretenimiento', 'Otros'];
const hoy = () => new Date().toLocaleDateString('en-CA');

exports.listar = async (req, res) => {
  try {
    const [filas] = await pool.query(
      'SELECT id, descripcion, monto, categoria, fecha, nota, foto_url FROM gastos WHERE usuario_id = ? ORDER BY fecha DESC, id DESC',
      [req.usuario.id]
    );

    const base = `${req.protocol}://${req.get('host')}`;
    const gastos = filas.map((g) => ({
      ...g,
      monto: Number(g.monto),
      foto_url: g.foto_url ? `${base}${g.foto_url}` : null,
    }));

    res.json(gastos);
  } catch (e) {
    res.status(500).json({ mensaje: 'Error del servidor', detalle: e.message });
  }
};

exports.crear = async (req, res) => {
  const rechazar = (mensaje) => {
    if (req.file) fs.unlink(req.file.path, () => {});
    return res.status(422).json({ mensaje });
  };

  try {
    const descripcion = String(req.body.descripcion ?? '').trim();
    const montoTxt = String(req.body.monto ?? '').trim().replace(',', '.');
    const categoria = String(req.body.categoria ?? '').trim();
    const fecha = String(req.body.fecha ?? '').trim().slice(0, 10);
    const nota = String(req.body.nota ?? '').trim();

    if (descripcion.length < 3 || descripcion.length > 50) {
      return rechazar('La descripción debe tener entre 3 y 50 caracteres');
    }
    if (!/^\d+(\.\d{1,2})?$/.test(montoTxt) || Number(montoTxt) <= 0) {
      return rechazar('El monto debe ser mayor que 0 y tener máximo 2 decimales');
    }
    const monto = Number(montoTxt);

    if (!CATEGORIAS.includes(categoria)) {
      return rechazar('Categoría no válida');
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha) || isNaN(new Date(fecha).getTime())) {
      return rechazar('La fecha no es válida');
    }
    if (fecha > hoy()) {
      return rechazar('La fecha no puede ser futura');
    }
    if (nota.length > 150) {
      return rechazar('La nota no puede superar 150 caracteres');
    }
    if (categoria === 'Otros' && !nota) {
      return rechazar('La nota es obligatoria cuando la categoría es Otros');
    }
    if (monto >= 100 && !req.file) {
      return rechazar('La fotografía del recibo es obligatoria para montos desde Q100.00');
    }

    const fotoUrl = req.file ? `/uploads/${req.file.filename}` : null;

    const [resultado] = await pool.query(
      'INSERT INTO gastos (usuario_id, descripcion, monto, categoria, fecha, nota, foto_url) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [req.usuario.id, descripcion, monto, categoria, fecha, nota || null, fotoUrl]
    );

    res.status(201).json({ mensaje: 'Gasto registrado correctamente', id: resultado.insertId });
  } catch (e) {
    if (req.file) fs.unlink(req.file.path, () => {});
    res.status(500).json({ mensaje: 'Error del servidor', detalle: e.message });
  }
};

exports.eliminar = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(422).json({ mensaje: 'Identificador no válido' });
    }

    const [filas] = await pool.query(
      'SELECT foto_url FROM gastos WHERE id = ? AND usuario_id = ?',
      [id, req.usuario.id]
    );
    if (filas.length === 0) {
      return res.status(404).json({ mensaje: 'Gasto no encontrado' });
    }

    await pool.query('DELETE FROM gastos WHERE id = ? AND usuario_id = ?', [id, req.usuario.id]);

    if (filas[0].foto_url) {
      const archivo = path.join(__dirname, '..', 'uploads', path.basename(filas[0].foto_url));
      fs.unlink(archivo, () => {});
    }

    res.json({ mensaje: 'Gasto eliminado correctamente' });
  } catch (e) {
    res.status(500).json({ mensaje: 'Error del servidor', detalle: e.message });
  }
};
