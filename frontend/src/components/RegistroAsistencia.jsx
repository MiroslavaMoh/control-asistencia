import { useEffect, useMemo, useState } from 'react';
import { obtenerEmpleados, crearAsistencia } from '../services/api';

function hoyISO() {
  return new Date().toISOString().slice(0, 10);
}

function calcularHoras(horaEntrada, horaSalida) {
  if (!horaEntrada || !horaSalida) return '';
  const [hE, mE] = horaEntrada.split(':').map(Number);
  const [hS, mS] = horaSalida.split(':').map(Number);
  const minutos = (hS * 60 + mS) - (hE * 60 + mE);
  if (minutos <= 0) return '';
  return (minutos / 60).toFixed(2);
}

const FORM_INICIAL = {
  empleado_id: '',
  fecha: hoyISO(),
  hora_entrada: '',
  hora_salida: '',
};

function RegistroAsistencia() {
  const [empleados, setEmpleados] = useState([]);
  const [cargandoEmpleados, setCargandoEmpleados] = useState(true);
  const [errorEmpleados, setErrorEmpleados] = useState(null);

  const [form, setForm] = useState(FORM_INICIAL);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(null);
  const [exito, setExito] = useState(null);

  useEffect(() => {
    let cancelado = false;

    async function cargarEmpleados() {
      try {
        setCargandoEmpleados(true);
        const data = await obtenerEmpleados();
        if (!cancelado) {
          setEmpleados(data);
          setErrorEmpleados(null);
        }
      } catch (err) {
        if (!cancelado) setErrorEmpleados(err.message);
      } finally {
        if (!cancelado) setCargandoEmpleados(false);
      }
    }

    cargarEmpleados();
    return () => {
      cancelado = true;
    };
  }, []);

  const horasTrabajadas = useMemo(
    () => calcularHoras(form.hora_entrada, form.hora_salida),
    [form.hora_entrada, form.hora_salida]
  );

  function actualizarCampo(campo, valor) {
    setForm((prev) => ({ ...prev, [campo]: valor }));
  }

  async function manejarSubmit(e) {
    e.preventDefault();
    setError(null);
    setExito(null);

    if (!form.empleado_id) {
      setError('Debe seleccionar un empleado');
      return;
    }
    if (!form.fecha) {
      setError('La fecha es obligatoria');
      return;
    }
    if (!form.hora_entrada || !form.hora_salida) {
      setError('La hora de entrada y salida son obligatorias');
      return;
    }
    if (!horasTrabajadas) {
      setError('La hora de salida debe ser posterior a la hora de entrada');
      return;
    }

    try {
      setEnviando(true);
      await crearAsistencia({
        empleado_id: form.empleado_id,
        fecha: form.fecha,
        hora_entrada: form.hora_entrada,
        hora_salida: form.hora_salida,
        horas_trabajadas: horasTrabajadas,
      });
      setExito('Asistencia registrada correctamente');
      setForm(FORM_INICIAL);
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    < div style={{ alignItems: 'center', justifyContent: 'center', display: 'flex', flexDirection: 'column' }}>
    <div className="catalogo">
      <div className="catalogo-header">
        <h2>Registro de asistencia</h2>
      </div>

      {errorEmpleados && (
        <p className="error">Error al cargar empleados: {errorEmpleados}</p>
      )}

      <form className="corte-caja" onSubmit={manejarSubmit}>
        <div className="corte-input">
          <label htmlFor="empleado_id">Empleado</label>
          <select
            id="empleado_id"
            value={form.empleado_id}
            onChange={(e) => actualizarCampo('empleado_id', e.target.value)}
            disabled={cargandoEmpleados}
          >
            <option value="">
              {cargandoEmpleados ? 'Cargando empleados...' : 'Seleccione un empleado'}
            </option>
            {empleados.map((empleado) => (
              <option key={empleado.id} value={empleado.id}>
                {empleado.nombre}
              </option>
            ))}
          </select>
        </div>

        <div className="corte-input">
          <label htmlFor="fecha">Fecha</label>
          <input
            id="fecha"
            type="date"
            value={form.fecha}
            onChange={(e) => actualizarCampo('fecha', e.target.value)}
          />
        </div>

        <div className="corte-input">
          <label htmlFor="hora_entrada">Hora de entrada</label>
          <input
            id="hora_entrada"
            type="time"
            value={form.hora_entrada}
            onChange={(e) => actualizarCampo('hora_entrada', e.target.value)}
          />
        </div>

        <div className="corte-input">
          <label htmlFor="hora_salida">Hora de salida</label>
          <input
            id="hora_salida"
            type="time"
            value={form.hora_salida}
            onChange={(e) => actualizarCampo('hora_salida', e.target.value)}
          />
        </div>

        <div className="corte-diferencia">
          <span>Horas trabajadas</span>
          <span>{horasTrabajadas || '--'}</span>
        </div>

        {error && <p className="error">{error}</p>}
        {exito && <p className="reporte-total">{exito}</p>}

        <button type="submit" className="boton-confirmar-venta" disabled={enviando}>
          {enviando ? 'Registrando...' : 'Registrar asistencia'}
        </button>
      </form>
    </div>
    </div>
  );
}

export default RegistroAsistencia;
