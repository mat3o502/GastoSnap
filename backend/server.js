require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const pool = require('./config/db');

const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ mensaje: 'GastoSnap API funcionando', bd: 'conectada' });
  } catch (e) {
    res.status(500).json({ mensaje: 'Error de conexión a la BD', detalle: e.message });
  }
});

app.use('/api/auth', require('./routes/auth'));
app.use('/api/gastos', require('./routes/gastos'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => console.log(`Servidor en puerto ${PORT}`));
