import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import CardSucursal from "../components/CardSucursal";
import LimiteError from "../components/LimiteError";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { usePrefiereMenosMovimiento } from "../hooks/usePrefiereMenosMovimiento";
import { useTituloPagina } from "../hooks/useTituloPagina";
import { getSucursales } from "../services/sucursalesService";
import type { Sucursal } from "../types/sucursal";
import "./Sucursales.css";

// Leaflet se descarga solo al entrar a esta página.
const MapaSucursales = lazy(() => import("../components/MapaSucursales"));

const PARAMETRO = "sucursal";

/**
 * Escritorio: mapa y lista miden lo mismo y entran en la pantalla debajo de la navbar.
 * Mueve la página solo lo necesario para que la grilla quede completa a la vista
 * (si ya lo está, no la mueve).
 */
function encuadrarGrilla(grilla: HTMLElement, mapa: HTMLElement, behavior: ScrollBehavior) {
  const r = grilla.getBoundingClientRect();
  const arriba = parseFloat(getComputedStyle(mapa).top) || 0; // donde se pega el mapa sticky
  // Margen inferior de 1.5rem, si entra (es el que deja el alto del mapa en el CSS).
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const margen = Math.max(0, Math.min(1.5 * rem, window.innerHeight - arriba - r.height));
  let delta = 0;
  if (r.top < arriba - 1) delta = r.top - arriba;
  else if (r.bottom > window.innerHeight + 1) delta = Math.min(r.bottom - window.innerHeight + margen, r.top - arriba);
  if (Math.abs(delta) >= 1) window.scrollTo({ top: window.scrollY + delta, behavior });
}

/**
 * Escritorio: scroll dentro de la lista (no de la página) para dejar la card elegida
 * centrada; si es más alta que la lista, alineada arriba.
 */
function mostrarCardEnLista(lista: HTMLElement, card: HTMLElement, behavior: ScrollBehavior) {
  const rLista = lista.getBoundingClientRect();
  const rCard = card.getBoundingClientRect();
  const relleno = parseFloat(getComputedStyle(lista).paddingTop) || 0;
  const desdeArriba = rCard.top - rLista.top + lista.scrollTop - relleno;
  const visible = lista.clientHeight - 2 * relleno;
  const destino = rCard.height < visible ? desdeArriba - (visible - rCard.height) / 2 : desdeArriba;
  const maximo = lista.scrollHeight - lista.clientHeight;
  const top = Math.round(Math.max(0, Math.min(destino, maximo)));
  if (Math.abs(top - lista.scrollTop) >= 1) lista.scrollTo({ top, behavior });
}

export default function Sucursales() {
  useTituloPagina("Sucursales");
  const [sucursales, setSucursales] = useState<Sucursal[] | null>(null);
  const [error, setError] = useState(false);
  const [params, setParams] = useSearchParams();
  const esEscritorio = useMediaQuery("(min-width: 1024px)");
  const menosMovimiento = usePrefiereMenosMovimiento();
  const mapaRef = useRef<HTMLDivElement>(null);
  const grillaRef = useRef<HTMLDivElement>(null);
  const listaRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    let activo = true;
    getSucursales()
      .then((lista) => activo && setSucursales(lista))
      .catch(() => activo && setError(true));
    return () => {
      activo = false;
    };
  }, []);

  // La sucursal elegida vive en la URL (?sucursal=<id>): se puede compartir el link.
  const pedida = params.get(PARAMETRO);
  const seleccionada = sucursales?.some((s) => s.id === pedida) ? pedida : null;

  const elegir = useCallback(
    (id: string) =>
      setParams(
        (actuales) => {
          const nuevos = new URLSearchParams(actuales);
          nuevos.set(PARAMETRO, id);
          return nuevos;
        },
        { replace: true, preventScrollReset: true },
      ),
    [setParams],
  );

  /*
   * Al cambiar la sucursal elegida (al llegar con ?sucursal=, desde una card o
   * desde un pin), dejar a la vista el mapa y su card:
   * - Escritorio: la página se mueve lo justo para ver mapa y lista completos, y la
   *   lista (con scroll propio) se desplaza hasta la card. Un scroll por contenedor.
   * - Celular: se sube hasta el mapa; la card elegida va primera en la lista
   *   (ver Sucursales.css), así queda justo debajo.
   * La ref evita repetir el scroll por la misma sucursal (StrictMode, re-renders).
   */
  const ultimaConScroll = useRef<string | null>(null);
  useEffect(() => {
    if (!seleccionada || ultimaConScroll.current === seleccionada) return;
    ultimaConScroll.current = seleccionada;

    const behavior: ScrollBehavior = menosMovimiento ? "auto" : "smooth";
    // Un frame de espera: que el layout (orden de la lista en celular) ya esté aplicado.
    let hecho = false;
    const frame = requestAnimationFrame(() => {
      hecho = true;
      if (esEscritorio) {
        const [grilla, mapa, lista, card] = [grillaRef.current, mapaRef.current, listaRef.current, cardsRef.current[seleccionada]];
        if (grilla && mapa) encuadrarGrilla(grilla, mapa, behavior);
        if (lista && card) mostrarCardEnLista(lista, card, behavior);
      } else {
        mapaRef.current?.scrollIntoView({ behavior, block: "start" });
      }
    });
    return () => {
      // Si se canceló antes de scrollear (StrictMode), que el próximo intento lo haga.
      if (!hecho) {
        cancelAnimationFrame(frame);
        ultimaConScroll.current = null;
      }
    };
  }, [seleccionada, esEscritorio, menosMovimiento]);

  return (
    <div className="sucursales contenedor">
      <header className="sucursales__cabecera">
        <p className="sobretitulo">Rolcar</p>
        <h1>Sucursales</h1>
        <p className="sucursales__bajada">
          Encontrá la sucursal más cercana, con su dirección, teléfono y horario.
        </p>
      </header>

      {error && (
        <p className="sucursales__mensaje" role="alert">
          No pudimos cargar las sucursales. Probá de nuevo en unos minutos.
        </p>
      )}
      {!sucursales && !error && <p className="sucursales__mensaje">Cargando sucursales…</p>}

      {sucursales && (
        <div ref={grillaRef} className="sucursales__layout">
          <section ref={mapaRef} className="sucursales__mapa" aria-label="Mapa de sucursales">
            <LimiteError
              respaldo={
                <p className="sucursales__mapa-aviso">
                  No pudimos cargar el mapa. Cada sucursal tiene su link a Google Maps.
                </p>
              }
            >
              <Suspense fallback={<p className="sucursales__mapa-aviso">Cargando mapa…</p>}>
                <MapaSucursales
                  sucursales={sucursales}
                  seleccionada={seleccionada}
                  onSeleccionar={elegir}
                  menosMovimiento={menosMovimiento}
                />
              </Suspense>
            </LimiteError>
          </section>

          {/* En escritorio es una zona con scroll propio: se puede enfocar para moverla con el teclado. */}
          <div
            ref={listaRef}
            className="sucursales__lista-zona"
            role="region"
            aria-label="Listado de sucursales"
            tabIndex={esEscritorio ? 0 : undefined}
          >
            <ul className="sucursales__lista">
              {sucursales.map((s) => (
                <li key={s.id} className={s.id === seleccionada ? "sucursales__item--elegida" : undefined}>
                  <CardSucursal
                    ref={(el) => {
                      cardsRef.current[s.id] = el;
                    }}
                    sucursal={s}
                    seleccionada={s.id === seleccionada}
                    onSeleccionar={() => elegir(s.id)}
                  />
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
