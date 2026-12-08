import { Link, useParams } from "react-router-dom";

// Placeholder: el detalle con galería y financiación se arma en la próxima tarea.
export default function Detalle() {
  const { id } = useParams();

  return (
    <section className="pagina-simple contenedor">
      <p className="pagina-simple__sobretitulo">Unidad #{id}</p>
      <h1>Detalle en preparación</h1>
      <p>Muy pronto vas a poder ver la galería, la ficha completa y simular la financiación.</p>
      <Link to="/#usados" className="pagina-simple__volver">
        Volver a los usados
      </Link>
    </section>
  );
}
