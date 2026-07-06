import { useEffect, useMemo, useState } from 'react';
import { obtenerEmpleados } from '../services/api';

const INTERVALO_ACTUALIZACION_MS = 30000;

function ListaEmpleados({ onAgregar }) {
  const [empleados, setEmpleados] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelado = false;
    
    async function cargarEmpleados() {
        try {
            setCargando(true);
            const data = await obtenerEmpleados();
            if (!cancelado) {
                setEmpleados(data);
                setError(null);
            }
        } catch (err) {
            if (!cancelado) setError(err.message);
        } finally {
            if (!cancelado) setCargando(false);
        }
        }

    cargarEmpleados();
    const intervalo = setInterval(cargarEmpleados, INTERVALO_ACTUALIZACION_MS);

    return () => {
      cancelado = true;
      clearInterval(intervalo);
    };
    }, []);

    const empleadosFiltrados = useMemo(() => {
        const termino = busqueda.trim().toLowerCase();
        if (!termino) return empleados;
        return empleados.filter((empleado) =>
            empleado.nombre.toLowerCase().includes(termino) ||
            (empleado.puesto ?? '').toLowerCase().includes(termino)
        );
    }, [empleados, busqueda]);

    return (
        <div className="reporte-ventas">
            <div className="reporte-header">
                <h2>Lista de empleados</h2>
                <input
                type="search"
                className="buscador"
                placeholder="Buscar empleado..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                />
            </div>

            {cargando && <p>Cargando empleados...</p>}
            {error && <p className="error">Error al cargar empleados: {error}</p>}

            {!cargando && !error && empleadosFiltrados.length === 0 && (
                <p>No se encontraron empleados.</p>
            )}

            <table className="reporte-tabla">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Puesto</th>
            </tr>
          </thead>
          <tbody>
            {empleadosFiltrados.map((empleado) => (
              <tr key={empleado.id}>
                <td>{empleado.id}</td>
                <td>{empleado.nombre}</td>
                <td>{empleado.puesto}</td>
              </tr>
            ))}
          </tbody>
          </table>

      </div>

    );
}   

export default ListaEmpleados;
