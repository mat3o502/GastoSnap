const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

exports.registro = async (req, res) => {
  try {
    const { nombre, correo, password } = req.body;

    if (!nombre || !correo || !password) {
      return res.status(422).json({ mensaje: 'Completa todos los campos' });
    }

    const correoNormalizado = correo.trim().toLowerCase();

    if (!emailRegex.test(correoNormalizado)) {
      return res.status(422).json({ mensaje: 'El correo no es válido' });
    }
    if (password.length < 6) {
      return res.status(422).json({
        mensaje: 'La contraseña debe tener al menos 6 caracteres',
      });
    }

    const [existe] = await pool.query(
      'SELECT id FROM usuarios WHERE correo = ?',
      [correoNormalizado]
    );
    if (existe.length > 0) {
      return res.status(409).json({ mensaje: 'El correo ya está registrado' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    await pool.query(
      'INSERT INTO usuarios (nombre, correo, password_hash) VALUES (?, ?, ?)',
      [nombre.trim(), correoNormalizado, passwordHash]
    );

    res.status(201).json({ mensaje: 'Usuario registrado correctamente' });
  } catch (e) {
    res.status(500).json({ mensaje: 'Error del servidor', detalle: e.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { correo, password } = req.body;

    if (!correo || !password) {
      return res.status(422).json({
        mensaje: 'Correo y contraseña son obligatorios',
      });
    }

    const [filas] = await pool.query(
      'SELECT id, nombre, correo, password_hash FROM usuarios WHERE correo = ?',
      [correo.trim().toLowerCase()]
    );
    const usuario = filas[0];

    if (!usuario || !(await bcrypt.compare(password, usuario.password_hash))) {
      return res.status(401).json({ mensaje: 'Credenciales incorrectas' });
    }

    const token = jwt.sign(
      { id: usuario.id, correo: usuario.correo },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.json({
      mensaje: 'Login exitoso',
      token,
      usuario: { id: usuario.id, nombre: usuario.nombre, correo: usuario.correo },
    });
  } catch (e) {
    res.status(500).json({ mensaje: 'Error del servidor', detalle: e.message });
  }
};
