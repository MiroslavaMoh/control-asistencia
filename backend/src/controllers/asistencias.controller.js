const pool = require('../config/db');

const esNumero = (valor) => valor !== undefined && valor !== null && valor !== '' && !isNaN(Number(valor));

const listarAsistencias = async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT a.id, a.empleado_id, e.nombre AS empleado_nombre, a.fecha, a.hora_entrada, a.hora_salida, a.horas_trabajadas
       FROM Asistencias a
       JOIN empleados e ON e.id = a.empleado_id
       ORDER BY a.id`
    );
    res.json(rows);
  } catch (error) {
    console.error('Error al listar asistencias:', error);
    res.status(500).json({ error: 'Error al listar asistencias' });
  }
};

const obtenerAsistencia = async (req, res) => {
  const { id } = req.params;
  if (!esNumero(id)) {
    return res.status(400).json({ error: 'El id debe ser numérico' });
  }

  try {
    const { rows } = await pool.query(
      'SELECT id, empleado_id, fecha, hora_entrada, hora_salida, horas_trabajadas FROM Asistencias WHERE id = $1',
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Asistencia no encontrada' });
    }

    res.json(rows[0]);
  } catch (error) {
    console.error('Error al obtener asistencia:', error);
    res.status(500).json({ error: 'Error al obtener asistencia' });
  }
};

const crearAsistencia = async (req, res) => {
  const { empleado_id, fecha, hora_entrada, hora_salida, horas_trabajadas } = req.body;

  if (!empleado_id || !esNumero(empleado_id)) {
    return res.status(400).json({ error: 'El ID del empleado es obligatorio y debe ser numérico' });
  }
  if (!fecha) {
    return res.status(400).json({ error: 'La fecha es obligatoria' });
  }
  if (!hora_entrada) {
    return res.status(400).json({ error: 'La hora de entrada es obligatoria' });
  }
  if (!hora_salida) {
    return res.status(400).json({ error: 'La hora de salida es obligatoria' });
  }
  if (horas_trabajadas !== undefined && (!esNumero(horas_trabajadas) || Number(horas_trabajadas) < 0)) {
    return res.status(400).json({ error: 'Las horas trabajadas deben ser un número válido' });
  }

  try {
    const { rows } = await pool.query(
      `INSERT INTO Asistencias (empleado_id, fecha, hora_entrada, hora_salida, horas_trabajadas)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, empleado_id, fecha, hora_entrada, hora_salida, horas_trabajadas`,
      [Number(empleado_id), fecha, hora_entrada, hora_salida, horas_trabajadas !== undefined ? Number(horas_trabajadas) : null]
    );

    res.status(201).json(rows[0]);
  } catch (error) {
    console.error('Error al crear asistencia:', error);
    res.status(500).json({ error: 'Error al crear asistencia' });
  }
};

const actualizarAsistencia = async (req, res) => {
  const { id } = req.params;
  const { empleado_id,fecha,hora_entrada,hora_salida,horas_trabajadas } = req.body;

  if (!esNumero(id)) {
    return res.status(400).json({ error: 'El id debe ser numérico' });
  }

  const campos = [];
  const valores = [];
  let indice = 1;

  if (empleado_id !== undefined) {
    if (!esNumero(empleado_id)) {
      return res.status(400).json({ error: 'El ID del empleado debe ser numérico' });
    }
    campos.push(`empleado_id = $${indice++}`);
    valores.push(Number(empleado_id));
  }

  if (fecha !== undefined) {
    campos.push(`fecha = $${indice++}`);
    valores.push(fecha);
  }

  if (hora_entrada !== undefined) {
    campos.push(`hora_entrada = $${indice++}`);
    valores.push(hora_entrada);
  }

  if (hora_salida !== undefined) {
    campos.push(`hora_salida = $${indice++}`);
    valores.push(hora_salida);
  }

  if (horas_trabajadas !== undefined) {
    if (!esNumero(horas_trabajadas) || Number(horas_trabajadas) < 0) {
      return res.status(400).json({ error: 'Las horas trabajadas deben ser un número válido' });
    }
    campos.push(`horas_trabajadas = $${indice++}`);
    valores.push(Number(horas_trabajadas));
  }


  if (campos.length === 0) {
    return res.status(400).json({ error: 'Debe enviar al menos un campo para actualizar' });
  }

  valores.push(id);

  try {
    const { rows } = await pool.query(
      `UPDATE Asistencias SET ${campos.join(', ')} WHERE id = $${indice}
       RETURNING id, empleado_id, fecha, hora_entrada, hora_salida, horas_trabajadas`,
      valores
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    res.json(rows[0]);
  } catch (error) {
    console.error('Error al actualizar producto:', error);
    res.status(500).json({ error: 'Error al actualizar producto' });
  }
};

const eliminarAsistencia = async (req, res) => {
  const { id } = req.params;
  if (!esNumero(id)) {
    return res.status(400).json({ error: 'El id debe ser numérico' });
  }

  try {
    const { rows } = await pool.query(
      `DELETE FROM Asistencias WHERE id = $1
       RETURNING id, empleado_id, fecha, hora_entrada, hora_salida, horas_trabajadas`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Asistencia no encontrada' });
    }

    res.json({ mensaje: 'Asistencia eliminada correctamente', asistencia: rows[0] });
  } catch (error) {
    console.error('Error al eliminar asistencia:', error);
    res.status(500).json({ error: 'Error al eliminar asistencia' });
  }
};

module.exports = {
  listarAsistencias,
  obtenerAsistencia,
  crearAsistencia,
  actualizarAsistencia,
  eliminarAsistencia
};
