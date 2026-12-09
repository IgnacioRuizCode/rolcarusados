import { useEffect, useRef, useState } from "react";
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
 * - Si el navegador bloquea el autoplay (por ejemplo iPhone en modo de bajo consumo),
 *   queda el poster sin ningún botón, y al tocar la portada se intenta una vez más.
 */
export default function VideoPortada() {
  const esMovil = useMediaQuery("(max-width: 768px)");
  const menosMovimiento = usePrefiereMenosMovimiento();
  const ahorroDatos = useAhorroDatos();
  const [fallo, setFallo] = useState(false);
  const [bloqueado, setBloqueado] = useState(false);
  const contenedorRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const reproducir = !menosMovimiento && !ahorroDatos && !fallo;
  const fuentes = esMovil ? VIDEO.movil : VIDEO.escritorio;

  // Intenta reproducir al montar y cada vez que la portada vuelve a ser visible
  // (al volver a la pestaña o al scrollear de nuevo hasta arriba).
  useEffect(() => {
    const video = videoRef.current;
    const contenedor = contenedorRef.current;
    if (!reproducir || !video || !contenedor) return;

    let activo = true;
    let enPantalla = true;

    const intentar = () => {
      if (!enPantalla || document.hidden || !video.paused) return;
      video
        .play()
        .then(() => {
          if (activo) setBloqueado(false);
        })
        .catch((error: unknown) => {
          // AbortError: el play se interrumpió (cambio de fuente, pausa); no es un bloqueo.
          if (activo && !(error instanceof DOMException && error.name === "AbortError")) {
            setBloqueado(true);
          }
        });
    };

    intentar();

    const alCambiarVisibilidad = () => intentar();
    document.addEventListener("visibilitychange", alCambiarVisibilidad);

    const observador = new IntersectionObserver(([entrada]) => {
      enPantalla = entrada.isIntersecting;
      intentar();
    });
    observador.observe(contenedor);

    return () => {
      activo = false;
      document.removeEventListener("visibilitychange", alCambiarVisibilidad);
      observador.disconnect();
    };
  }, [reproducir, esMovil]);

  // Si el autoplay estaba bloqueado, un toque en la portada es un gesto del usuario:
  // iOS permite reproducir. Se intenta una sola vez.
  useEffect(() => {
    const video = videoRef.current;
    // El contenedor del video está detrás del texto: se escucha en toda la portada.
    const portada = contenedorRef.current?.parentElement;
    if (!bloqueado || !video || !portada) return;

    let activo = true;
    const alTocar = () => {
      video
        .play()
        .then(() => {
          if (activo) setBloqueado(false);
        })
        .catch(() => {
          // Sigue bloqueado: queda el poster.
        });
    };
    portada.addEventListener("click", alTocar, { once: true });

    return () => {
      activo = false;
      portada.removeEventListener("click", alTocar);
    };
  }, [bloqueado]);

  return (
    <div ref={contenedorRef} className="video-portada" aria-hidden="true">
      {reproducir ? (
        <>
          {/* Debajo del video: es lo que se ve si el autoplay está bloqueado. */}
          {bloqueado && (
            <img className="video-portada__medio" src={VIDEO.poster} alt="" decoding="async" />
          )}
          <video
            // Al cruzar el corte de 768 px se vuelve a montar y carga el archivo que corresponde.
            key={esMovil ? "movil" : "escritorio"}
            ref={(video) => {
              videoRef.current = video;
              // React no siempre pone el atributo `muted`; sin él iOS no reproduce solo.
              if (video) {
                video.muted = true;
                video.defaultMuted = true;
              }
            }}
            className={`video-portada__medio${bloqueado ? " video-portada__medio--oculto" : ""}`}
            poster={VIDEO.poster}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            disablePictureInPicture
            // Si arranca más tarde por su cuenta, se vuelve a mostrar.
            onPlaying={() => setBloqueado(false)}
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
        </>
      ) : (
        <img className="video-portada__medio" src={VIDEO.poster} alt="" decoding="async" />
      )}
      <div className="video-portada__capa" />
    </div>
  );
}
