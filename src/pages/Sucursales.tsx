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

export default function Sucursales() {
  useTituloPagina("Sucursales");
  const [sucursales, setSucursales] = useState<Sucursal[] | null>(null);
  const [error, setError] = useState(false);
  const [params, setParams] = useSearchParams();
  const esEscritorio = useMediaQuery("(min-width: 1024px)");
  const menosMovimiento = usePrefiereMenosMovimiento();
  const mapaRef = useRef<HTMLDivElement>(null);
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

  const comportamiento: ScrollBehavior = menosMovimiento ? "auto" : "smooth";

  /** Desde una card: en celular, baja (o sube) hasta el mapa para ver el vuelo. */
  const elegirDesdeCard = (id: string) => {
    elegir(id);
    if (!esEscritorio) mapaRef.current?.scrollIntoView({ behavior: comportamiento, block: "start" });
  };

  /** Desde un marcador: en escritorio, deja la card a la vista al costado del mapa. */
  const elegirDesdeMapa = useCallback(
    (id: string) => {
      elegir(id);
      if (esEscritorio) cardsRef.current[id]?.scrollIntoView({ behavior: comportamiento, block: "nearest" });
    },
    [elegir, esEscritorio, comportamiento],
  );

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
        <div className="sucursales__layout">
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
                  onSeleccionar={elegirDesdeMapa}
                  menosMovimiento={menosMovimiento}
                />
              </Suspense>
            </LimiteError>
          </section>

          <ul className="sucursales__lista" aria-label="Listado de sucursales">
            {sucursales.map((s) => (
              <li key={s.id}>
                <CardSucursal
                  ref={(el) => {
                    cardsRef.current[s.id] = el;
                  }}
                  sucursal={s}
                  seleccionada={s.id === seleccionada}
                  onSeleccionar={() => elegirDesdeCard(s.id)}
                />
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
