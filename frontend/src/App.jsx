import { useState } from 'react';
import ListaAsistencias from './components/ListaAsistencias';
import ListaEmpleados from './components/ListaEmpleados';
import RegistroAsistencia from './components/RegistroAsistencia';
import './App.css';

function App() {
  const [vista, setVista] = useState('tablas');

  return (
    <div className="pos-layout">
      <header className="pos-header">
        <h1>Control de Asistencia</h1>
        <button
            type="button"
            className={vista === 'tablas' ? 'activo' : ''}
            className="boton-agregar"
            onClick={() => setVista('tablas')}
          >
            Tablas de asistencia y empleados
          </button>
        <button
            type="button"
            className={vista === 'registro' ? 'activo' : ''}
            className="boton-agregar"
            onClick={() => setVista('registro')}
          >
            Registro de Asistencia
          </button>
        <nav className="pos-nav"></nav>
      </header>

      {vista === 'tablas' && (
      <main className="pos-main">
        <ListaAsistencias />
        <ListaEmpleados />
      </main>
      )}

      {vista === 'registro' && (
        <main>
           <RegistroAsistencia /> 
        </main>
      )}
    </div>
  );
}

export default App;
