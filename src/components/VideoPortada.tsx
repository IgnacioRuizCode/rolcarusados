import { useState } from "react";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { usePrefiereMenosMovimiento } from "../hooks/usePrefiereMenosMovimiento";
import { useAhorroDatos } from "../hooks/useAhorroDatos";
import "./VideoPortada.css";

const VIDEO = {
  poster: "/video/poster.jpg",
  movil: [{ src: "/video/hero-mobile.mp4", tipo: "video/mp4" }],
  escritorio: [
    { src: "/video/hero.webm", tipo: "video/webm" },
    { src: "/video/hero.mp4", tipo: "video/mp4" },
  ],
} as const;

/**
 * Video de fondo de la portada (decorativo).
 * - Hasta 768 px usa la versión de 480p; desde ahí, la de 720p (WebM o MP4).
 *   Se elige con matchMedia porque el atributo `media` de <source> no es confiable.
 * - Con prefers-reduced-motion o ahorro de datos no se carga: queda solo el poster.
 * - Si el video falla, también queda el poster.
 */
export default function VideoPortada() {
  const esMovil = useMediaQuery("(max-width: 768px)");
  const menosMovimiento = usePrefiereMenosMovimiento();
  const ahorroDatos = useAhorroDatos();
  const [fallo, setFallo] = useState(false);

  const reproducir = !menosMovimiento && !ahorroDatos && !fallo;
  const fuentes = esMovil ? VIDEO.movil : VIDEO.escritorio;

  return (
    <div className="video-portada" aria-hidden="true">
      {reproducir ? (
        <video
          // Al cruzar el corte de 768 px se vuelve a montar y carga el archivo que corresponde.
          key={esMovil ? "movil" : "escritorio"}
          ref={(video) => {
            // React no siempre pone el atributo `muted`; sin él iOS no reproduce solo.
            if (video) {
              video.muted = true;
              video.defaultMuted = true;
            }
          }}
          className="video-portada__medio"
          poster={VIDEO.poster}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          disablePictureInPicture
          onError={() => setFallo(true)}
        >
          {fuentes.map((fuente, i) => (
            <source
              key={fuente.src}
              src={fuente.src}
              type={fuente.tipo}
              // El error de carga se dispara en el último <source>, no en el <video>.
              onError={i === fuentes.length - 1 ? () => setFallo(true) : undefined}
            />
          ))}
        </video>
      ) : (
        <img className="video-portada__medio" src={VIDEO.poster} alt="" decoding="async" />
      )}
      <div className="video-portada__capa" />
    </div>
  );
}
