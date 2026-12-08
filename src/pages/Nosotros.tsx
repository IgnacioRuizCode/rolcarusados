import { Link } from "react-router-dom";

// Placeholder: el contenido de Nosotros se arma en otra tarea.
export default function Nosotros() {
  return (
    <section className="pagina-simple contenedor">
      <p className="pagina-simple__sobretitulo">Rolcar</p>
      <h1>Nosotros</h1>
      <p>Estamos preparando esta sección.</p>
      <Link to="/#usados" className="pagina-simple__volver">
        Ver usados
      </Link>
    </section>
  );
}
