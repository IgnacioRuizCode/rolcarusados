import { useCallback, useRef, useState, type KeyboardEvent } from "react";
import { usePrefiereMenosMovimiento } from "../hooks/usePrefiereMenosMovimiento";
import "./Galeria.css";

interface Props {
  imagenes: string[];
  /** Nombre del vehículo, para los textos alternativos. */
  titulo: string;
}

/**
 * Galería sin librerías: el deslizamiento lo resuelve CSS scroll-snap
 * (dedo en celular), y las flechas, miniaturas y teclado mueven el scroll.
 */
export default function Galeria({ imagenes, titulo }: Props) {
  const [activa, setActiva] = useState(0);
  const [fallidas, setFallidas] = useState<ReadonlySet<number>>(() => new Set());
  const pistaRef = useRef<HTMLDivElement>(null);
  const menosMovimiento = usePrefiereMenosMovimiento();

  const total = imagenes.length;
  const varias = total > 1;

  const marcarFallida = (indice: number) =>
    setFallidas((previas) => (previas.has(indice) ? previas : new Set(previas).add(indice)));

  const irA = useCallback(
    (indice: number) => {
      const pista = pistaRef.current;
      if (!pista) return;
      const destino = Math.max(0, Math.min(total - 1, indice));
      setActiva(destino);
      pista.scrollTo({
        left: destino * pista.clientWidth,
        behavior: menosMovimiento ? "auto" : "smooth",
      });
    },
    [total, menosMovimiento],
  );

  // La foto activa sale de la posición del scroll (sirve para el deslizamiento con el dedo).
  const pendiente = useRef(false);
  const alScrollear = () => {
    if (pendiente.current) return;
    pendiente.current = true;
    requestAnimationFrame(() => {
      pendiente.current = false;
      const pista = pistaRef.current;
      if (pista && pista.clientWidth > 0) {
        setActiva(Math.round(pista.scrollLeft / pista.clientWidth));
      }
    });
  };

  const alPresionar = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!varias) return;
    const acciones: Record<string, number> = {
      ArrowLeft: activa - 1,
      ArrowRight: activa + 1,
      Home: 0,
      End: total - 1,
    };
    if (e.key in acciones) {
      e.preventDefault();
      irA(acciones[e.key]);
    }
  };

  if (total === 0) {
    return (
      <div className="galeria">
        <div className="galeria__visor">
          <SinFoto titulo={titulo} />
        </div>
      </div>
    );
  }

  return (
    <div className="galeria">
      <div className="galeria__visor">
        <div
          ref={pistaRef}
          className="galeria__pista"
          onScroll={alScrollear}
          onKeyDown={alPresionar}
          tabIndex={varias ? 0 : undefined}
          role="region"
          aria-roledescription="galería"
          aria-label={
            varias ? `Fotos de ${titulo}. Usá las flechas para cambiar de foto.` : `Foto de ${titulo}`
          }
        >
          {imagenes.map((src, i) => (
            <div
              key={`${src}-${i}`}
              className="galeria__diapositiva"
              role={varias ? "group" : undefined}
              aria-roledescription={varias ? "foto" : undefined}
              aria-label={varias ? `${i + 1} de ${total}` : undefined}
              aria-hidden={varias && i !== activa ? true : undefined}
            >
              {fallidas.has(i) ? (
                <SinFoto titulo={titulo} />
              ) : (
                <>
                  <img
                    className="galeria__fondo"
                    src={src}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() => marcarFallida(i)}
                  />
                  <img
                    className="galeria__foto"
                    src={src}
                    alt={varias ? `${titulo}, foto ${i + 1} de ${total}` : titulo}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() => marcarFallida(i)}
                    width={1200}
                    height={900}
                  />
                </>
              )}
            </div>
          ))}
        </div>

        {varias && (
          <>
            <button
              type="button"
              className="galeria__flecha galeria__flecha--anterior"
              onClick={() => irA(activa - 1)}
              disabled={activa === 0}
              aria-label="Foto anterior"
            >
              <Flecha />
            </button>
            <button
              type="button"
              className="galeria__flecha galeria__flecha--siguiente"
              onClick={() => irA(activa + 1)}
              disabled={activa === total - 1}
              aria-label="Foto siguiente"
            >
              <Flecha />
            </button>
            <p className="galeria__contador" aria-live="polite">
              <span className="solo-lectores">Foto </span>
              {activa + 1}
              <span aria-hidden="true"> / </span>
              <span className="solo-lectores"> de </span>
              {total}
            </p>
          </>
        )}
      </div>

      {varias && (
        <ul className="galeria__miniaturas" aria-label="Miniaturas">
          {imagenes.map((src, i) => (
            <li key={`${src}-${i}`}>
              <button
                type="button"
                className="galeria__miniatura"
                onClick={() => irA(i)}
                aria-label={`Ver foto ${i + 1} de ${total}`}
                aria-current={i === activa ? "true" : undefined}
              >
                {fallidas.has(i) ? (
                  <span className="galeria__miniatura-vacia" aria-hidden="true" />
                ) : (
                  <img
                    src={src}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() => marcarFallida(i)}
                  />
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function SinFoto({ titulo }: { titulo: string }) {
  return (
    <div className="galeria__sin-foto" role="img" aria-label={`${titulo}: foto no disponible`}>
      <span aria-hidden="true">Foto próximamente</span>
    </div>
  );
}

function Flecha() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      <path
        d="M9 5l7 7-7 7"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
