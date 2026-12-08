import { Link } from "react-router-dom";

export default function NoEncontrada() {
  return (
    <section className="pagina-simple contenedor">
      <p className="pagina-simple__sobretitulo">Error 404</p>
      <h1>No encontramos esta página</h1>
      <p>Puede que el enlace esté mal escrito o que la unidad ya no esté publicada.</p>
      <Link to="/" className="pagina-simple__volver">
        Ir al inicio
      </Link>
    </section>
  );
}
