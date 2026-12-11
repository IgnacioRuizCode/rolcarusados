import { useRef } from "react";
import { Link } from "react-router-dom";
import { NOSOTROS } from "../data/nosotros";
import { useEntradaAlScroll } from "../hooks/useEntradaAlScroll";
import { useTituloPagina } from "../hooks/useTituloPagina";
import imagen800 from "../assets/img/nosotros/seccion-nosotros-800.webp";
import imagen1600 from "../assets/img/nosotros/seccion-nosotros-1600.webp";
import "./Nosotros.css";

/** Medidas reales del archivo de 1600 px (el de 800 mantiene la proporción). */
const IMAGEN = { ancho: 1600, alto: 1066 };

export default function Nosotros() {
  useTituloPagina("Nosotros");
  const raizRef = useRef<HTMLDivElement>(null);
  useEntradaAlScroll(raizRef);

  return (
    <div ref={raizRef} className="nosotros">
      {/* a. Encabezado */}
      <header className="nosotros__cabecera contenedor">
        <p className="sobretitulo">Nosotros</p>
        <h1 className="nosotros__titulo titulo-resaltado">
          {NOSOTROS.titulo.inicio} <em>{NOSOTROS.titulo.resaltado}</em>
        </h1>
      </header>

      {/* b. Párrafo + compromiso */}
      <section className="nosotros__intro contenedor" aria-label="Quiénes somos">
        <p className="nosotros__parrafo" data-entrada>
          {NOSOTROS.parrafo}
        </p>
        <blockquote className="nosotros__cita" data-entrada>
          <p>{NOSOTROS.compromiso}</p>
        </blockquote>
      </section>

      {/* c. Lo que nos define */}
      <section className="nosotros__valores" aria-labelledby="titulo-valores">
        <div className="contenedor">
          <h2 id="titulo-valores" className="nosotros__subtitulo" data-entrada>
            Lo que nos define
          </h2>
          <ul className="nosotros__cards">
            {NOSOTROS.valores.map((valor, i) => (
              <li key={valor.titulo} className="nosotros__card" data-entrada>
                <span className="nosotros__card-numero" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3>{valor.titulo}</h3>
                <p>{valor.frase}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* d. Nuestra visión */}
      <section className="nosotros__vision contenedor" aria-labelledby="titulo-vision">
        <figure className="nosotros__foto" data-entrada>
          <img
            src={imagen1600}
            srcSet={`${imagen800} 800w, ${imagen1600} 1600w`}
            sizes="(min-width: 1200px) 560px, (min-width: 768px) 46vw, calc(100vw - 2rem)"
            width={IMAGEN.ancho}
            height={IMAGEN.alto}
            loading="lazy"
            decoding="async"
            alt="Una asesora con una carpeta conversa con un cliente junto a un auto plateado en el salón de exhibición."
          />
        </figure>
        <div className="nosotros__vision-texto" data-entrada>
          <h2 id="titulo-vision" className="nosotros__subtitulo">
            {NOSOTROS.vision.titulo}
          </h2>
          <p>{NOSOTROS.vision.texto}</p>
        </div>
      </section>

      {/* e. Cierre */}
      <section className="nosotros__cierre contenedor" aria-label="Siguientes pasos">
        <div className="nosotros__botones" data-entrada>
          <Link to="/#usados" className="boton boton--principal">
            Ver unidades
          </Link>
          <Link to="/contacto" className="boton boton--secundario">
            Contactanos
          </Link>
        </div>
      </section>
    </div>
  );
}
