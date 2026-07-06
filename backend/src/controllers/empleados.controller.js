const pool = require('../config/db');

const esNumero = (valor) => valor !== undefined && valor !== null && valor !== '' && !isNaN(Number(valor));

const listarEmpleados = async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT id, nombre, puesto FROM empleados ORDER BY id'
    );
    res.json(rows);
  } catch (error) {
    console.error('Error al listar empleados:', error);
    res.status(500).json({ error: 'Error al listar empleados' });
  }
};

const obtenerEmpleado = async (req, res) => {
  const { id } = req.params;
  if (!esNumero(id)) {
    return res.status(400).json({ error: 'El id debe ser numérico' });
  }

  try {
    const { rows } = await pool.query(
      'SELECT id, nombre, puesto FROM empleados WHERE id = $1',
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Empleado no encontrado' });
    }

    res.json(rows[0]);
  } catch (error) {
    console.error('Error al obtener empleado:', error);
    res.status(500).json({ error: 'Error al obtener empleado' });
  }
};

const crearEmpleado = async (req, res) => {
  const { nombre, puesto } = req.body;

  if (!nombre || typeof nombre !== 'string' || !nombre.trim()) {
    return res.status(400).json({ error: 'El nombre es obligatorio' });
  }
  if (!puesto || typeof puesto !== 'string' || !puesto.trim()) {
    return res.status(400).json({ error: 'El puesto es obligatorio' });
  }


  try {
    const { rows } = await pool.query(
      `INSERT INTO empleados (nombre, puesto)
       VALUES ($1, $2)
       RETURNING id, nombre, puesto`,
      [nombre.trim(), puesto.trim()]
    );

    res.status(201).json(rows[0]);
  } catch (error) {
    console.error('Error al crear empleado:', error);
    res.status(500).json({ error: 'Error al crear empleado' });
  }
};

const actualizarEmpleado = async (req, res) => {
  const { id } = req.params;
  const { nombre, puesto } = req.body;

  if (!esNumero(id)) {
    return res.status(400).json({ error: 'El id debe ser numérico' });
  }

  const campos = [];
  const valores = [];
  let indice = 1;

  if (nombre !== undefined) {
    if (typeof nombre !== 'string' || !nombre.trim()) {
      return res.status(400).json({ error: 'El nombre no puede estar vacío' });
    }
    campos.push(`nombre = $${indice++}`);
    valores.push(nombre.trim());
  }

  if (puesto !== undefined) {
    if (typeof puesto !== 'string' || !puesto.trim()) {
      return res.status(400).json({ error: 'El puesto no puede estar vacío' });
    }
    campos.push(`puesto = $${indice++}`);
    valores.push(puesto.trim());
  }
  if (campos.length === 0) {
    return res.status(400).json({ error: 'Debe enviar al menos un campo para actualizar' });
  }

  valores.push(id);

  try {
    const { rows } = await pool.query(
      `UPDATE empleados SET ${campos.join(', ')} WHERE id = $${indice}
       RETURNING id, nombre, puesto`,
      valores
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Empleado no encontrado' });
    }

    res.json(rows[0]);
  } catch (error) {
    console.error('Error al actualizar empleado:', error);
    res.status(500).json({ error: 'Error al actualizar empleado' });
  }
};

const eliminarEmpleado = async (req, res) => {
  const { id } = req.params;
  if (!esNumero(id)) {
    return res.status(400).json({ error: 'El id debe ser numérico' });
  }

  try {
    const { rows } = await pool.query(
      `DELETE FROM empleados WHERE id = $1
       RETURNING id, nombre, puesto`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Empleado no encontrado' });
    }

    res.json({ mensaje: 'Empleado eliminado correctamente', empleado: rows[0] });
  } catch (error) {
    console.error('Error al eliminar empleado:', error);
    res.status(500).json({ error: 'Error al eliminar empleado' });
  }
};

module.exports = {
  listarEmpleados,
  obtenerEmpleado,
  crearEmpleado,
  actualizarEmpleado,
  eliminarEmpleado
};
