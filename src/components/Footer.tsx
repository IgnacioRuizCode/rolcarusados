import { Link } from "react-router-dom";
import { MARCA } from "../config/marca";
import { RUTA_SUCURSALES } from "../config/rutas";
import "./Footer.css";

export default function Footer() {
  const anio = new Date().getFullYear();

  return (
    <footer className="pie">
      <div className="pie__contenido contenedor">
        <p className="pie__marca">{MARCA.nombreCompleto}</p>
        <nav className="pie__nav" aria-label="Pie de página">
          <Link to="/nosotros">Nosotros</Link>
          {RUTA_SUCURSALES && <Link to={RUTA_SUCURSALES}>Sucursales</Link>}
          <Link to="/contacto">Contacto</Link>
        </nav>
        <p className="pie__copy">
          <span aria-hidden="true">©</span>
          <span className="solo-lectores">Copyright</span> {anio}
        </p>
      </div>
    </footer>
  );
}
