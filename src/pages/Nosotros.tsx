import { useState } from "react";
import { Link } from "react-router-dom";
import BotonesContacto from "../components/BotonesContacto";
import { mensajeConsultaGeneral } from "../utils/mensajes";

// Placeholder: el contenido de Nosotros se arma en otra tarea.
export default function Nosotros() {
  // El saludo depende de la hora: se arma una vez al entrar a la página.
  const [mensaje] = useState(() => mensajeConsultaGeneral());

  return (
    <section className="pagina-simple contenedor">
      <p className="pagina-simple__sobretitulo">Rolcar</p>
      <h1>Nosotros</h1>
      <p>Estamos preparando esta sección. Mientras tanto, si tenés alguna consulta, escribinos.</p>
      <BotonesContacto
        mensaje={mensaje}
        textoWhatsApp="Escribinos por WhatsApp"
        textoMail="Escribinos por mail"
        className="pagina-simple__contacto"
      />
      <Link to="/#usados" className="pagina-simple__volver">
        Ver usados
      </Link>
    </section>
  );
}
