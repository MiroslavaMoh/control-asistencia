import { useEffect, useMemo, useState } from 'react';
import { obtenerAsistencias } from '../services/api';

function ListaAsistencias({ onAgregar }) {
  const [asistencias, setAsistencias] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelado = false;

    async function cargarAsistencias() {
        try {
            setCargando(true);
            const data = await obtenerAsistencias();
            if (!cancelado) {
                setAsistencias(data);
                setError(null);
            }
              } catch (err) {
                if (!cancelado) setError(err.message);
            } finally {
                if (!cancelado) setCargando(false);
            }
            }

    cargarAsistencias();
            return () => {
      cancelado = true;
    };
  }, []);

  const asistenciasFiltradas = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();
    if (!termino) return asistencias;
    return asistencias.filter((asistencia) =>
      (asistencia.empleado_nombre ?? '').toLowerCase().includes(termino) ||
      (asistencia.fecha ?? '').includes(termino)
    );
  }, [asistencias, busqueda]);

  return (
    <div className="reporte-ventas">
        <div className="reporte-header">
            <h2>Lista de asistencias</h2>
            <input
          type="search"
          className="buscador"
          placeholder="Buscar asistencia por nombre..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
      </div>

      {cargando && <p>Cargando asistencias...</p>}
      {error && <p className="error">Error al cargar asistencias: {error}</p>}

      {!cargando && !error && asistenciasFiltradas.length === 0 && (
        <p>No se encontraron asistencias.</p>
      )}

      <table className="reporte-tabla">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Fecha</th>
              <th>Hora entrada</th>
              <th>Hora salida</th>
              <th>Horas trabajadas</th>
            </tr>
          </thead>
          <tbody>
            {asistenciasFiltradas.map((asistencia) => (
              <tr key={asistencia.id}>
                <td>{asistencia.id}</td>
                <td>{asistencia.empleado_nombre ?? `Empleado #${asistencia.empleado_id}`}</td>
                <td>{asistencia.fecha}</td>
                <td>{asistencia.hora_entrada}</td>
                <td>{asistencia.hora_salida}</td>
                <td>{asistencia.horas_trabajadas}</td>
              </tr>
            ))}
          </tbody>
          </table>
    </div>
  );
}

export default ListaAsistencias;