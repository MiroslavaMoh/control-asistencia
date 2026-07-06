const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

async function manejarRespuesta(res) {
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(data?.error || `Error en la solicitud (${res.status})`);
  }
  return data;
}

export async function obtenerAsistencias() {
  const res = await fetch(`${API_URL}/asistencias`);
  return manejarRespuesta(res);
}

export async function obtenerEmpleados() {
  const res = await fetch(`${API_URL}/empleados`);
  return manejarRespuesta(res);
}

export async function obtenerAsistencia(id) {
  const res = await fetch(`${API_URL}/asistencias/${id}`);
  return manejarRespuesta(res);
}

export async function crearAsistencia(asistencia) {
  const res = await fetch(`${API_URL}/asistencias`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(asistencia),
  });
  return manejarRespuesta(res);
}

export async function actualizarAsistencia(id, cambios) {
  const res = await fetch(`${API_URL}/asistencias/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(cambios),
  });
  return manejarRespuesta(res);
}

export async function eliminarAsistencia(id) {
  const res = await fetch(`${API_URL}/asistencias/${id}`, {
    method: 'DELETE',
  });
  return manejarRespuesta(res);
}

export async function crearEmpleado(empleado) {
  const res = await fetch(`${API_URL}/empleados`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(empleado),
  });
  return manejarRespuesta(res);
}

export async function obtenerAsistenciasHoy() {
  const res = await fetch(`${API_URL}/asistencias/hoy`);
  return manejarRespuesta(res);
}
