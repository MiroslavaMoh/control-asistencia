const express = require('express');
const cors = require('cors');

const asistenciasRoutes = require('./routes/asistencias.routes');
const empleadosRoutes = require('./routes/empleados.routes');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK' });
});

app.use('/api/asistencias', asistenciasRoutes);
app.use('/api/empleados', empleadosRoutes);

module.exports = app;