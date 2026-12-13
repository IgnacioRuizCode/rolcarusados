import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import CardVehiculo from "../components/CardVehiculo";
import Filtros from "../components/Filtros";
import VideoPortada from "../components/VideoPortada";
import {
  armarOpcionesFiltros,
  filtrarVehiculos,
  getVehiculos,
  ordenarVehiculos,
} from "../services/vehiculosService";
import type { OrdenVehiculos, Vehiculo } from "../types/vehiculo";
import {
  OPCIONES_ORDEN,
  VALORES_VACIOS,
  aFiltros,
  ajustarAOpciones,
  contarFiltrosActivos,
  escribirValores,
  hayPrecio,
  leerValores,
  type ValoresFiltros,
} from "../utils/filtrosUrl";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { usePrefiereMenosMovimiento } from "../hooks/usePrefiereMenosMovimiento";
import "./Home.css";

gsap.registerPlugin(ScrollTrigger);

type Estado = "cargando" | "listo" | "error";

export default function Home() {
  const [vehiculos, setVehiculos] = useState<Vehiculo[]>([]);
  const [estado, setEstado] = useState<Estado>("cargando");
  const [panelAbierto, setPanelAbierto] = useState(false);

  const menosMovimiento = usePrefiereMenosMovimiento();
  const esEscritorio = useMediaQuery("(min-width: 1024px)");
  const grillaRef = useRef<HTMLUListElement>(null);
  const botonFiltrosRef = useRef<HTMLButtonElement>(null);

  const [params] = useSearchParams();
  const { hash } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    let activo = true;
    getVehiculos()
      .then((lista) => {
        if (!activo) return;
        setVehiculos(lista);
        setEstado("listo");
      })
      .catch(() => {
        if (activo) setEstado("error");
      });
    return () => {
      activo = false;
    };
  }, []);

  const opciones = useMemo(() => armarOpcionesFiltros(vehiculos), [vehiculos]);
  const valores = useMemo(
    () => ajustarAOpciones(leerValores(params), opciones),
    [params, opciones],
  );
  const resultados = useMemo(
    () => ordenarVehiculos(filtrarVehiculos(vehiculos, aFiltros(valores)), valores.orden),
    [vehiculos, valores],
  );
  const activos = contarFiltrosActivos(valores);

  // Cada cambio queda en el historial (botón atrás). Se conserva el #ancla
  // para que la página no salte arriba.
  const aplicar = useCallback(
    (nuevos: ValoresFiltros) => {
      const busqueda = escribirValores(nuevos, opciones.monedaInicial).toString();
      navigate({ search: busqueda ? `?${busqueda}` : "", hash }, { preventScrollReset: true });
    },
    [navigate, hash, opciones.monedaInicial],
  );

  const cambiar = useCallback(
    (cambios: Partial<ValoresFiltros>) => aplicar({ ...valores, ...cambios }),
    [aplicar, valores],
  );

  // Limpiar conserva el orden elegido (no es un filtro) y vuelve a la moneda inicial.
  const limpiar = useCallback(
    () => aplicar({ ...VALORES_VACIOS, orden: valores.orden }),
    [aplicar, valores.orden],
  );

  const cerrarPanel = useCallback(() => {
    setPanelAbierto(false);
    botonFiltrosRef.current?.focus();
  }, []);

  // Animación del listado: entrada escalonada al aparecer en pantalla la primera vez,
  // y un fundido corto cada vez que cambian los resultados.
  const claveResultados = resultados.map((v) => v.id).join(",");
  const ultimaClave = useRef<string | null>(null);

  useLayoutEffect(() => {
    const esCambio = ultimaClave.current !== null && ultimaClave.current !== claveResultados;
    ultimaClave.current = claveResultados;
    if (!claveResultados || menosMovimiento) return;

    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>(".home__item");
      if (esCambio) {
        gsap.fromTo(
          items,
          { autoAlpha: 0, y: 12 },
          { autoAlpha: 1, y: 0, duration: 0.4, ease: "power2.out", stagger: 0.03 },
        );
        return;
      }
      gsap.set(items, { autoAlpha: 0, y: 32 });
      ScrollTrigger.batch(items, {
        start: "top 92%",
        once: true,
        onEnter: (lote) =>
          gsap.to(lote, {
            autoAlpha: 1,
            y: 0,
            duration: 0.7,
            ease: "power3.out",
            stagger: 0.08,
            overwrite: true,
          }),
      });
    }, grillaRef);

    return () => ctx.revert();
  }, [claveResultados, menosMovimiento]);

  const n = resultados.length;
  const textoEncontrados = `${n} ${n === 1 ? "vehículo encontrado" : "vehículos encontrados"}`;
  const ordenPorPrecio = valores.orden === "precio-asc" || valores.orden === "precio-desc";

  return (
    <>
      <section className="home__hero">
        <VideoPortada />
        <div className="home__hero-contenido contenedor">
          <p className="home__sobretitulo">Concesionario oficial Mercedes-Benz</p>
          <h1 className="home__titulo">
            Usados <em>seleccionados</em>
          </h1>
          <p className="home__bajada">
            Autos, utilitarios y camiones revisados por nuestro equipo, con la atención de siempre
            en todo el NOA.
          </p>
        </div>
      </section>

      <section id="usados" className="home__listado contenedor" aria-labelledby="titulo-usados">
        {estado === "cargando" && <p className="home__mensaje">Cargando unidades…</p>}
        {estado === "error" && (
          <p className="home__mensaje" role="alert">
            No pudimos cargar las unidades. Probá de nuevo en unos minutos.
          </p>
        )}

        {estado === "listo" && (
          <div className="home__layout">
            <Filtros
              valores={valores}
              opciones={opciones}
              cantidadResultados={n}
              abierto={panelAbierto}
              esEscritorio={esEscritorio}
              onCambiar={cambiar}
              onLimpiar={limpiar}
              onCerrar={cerrarPanel}
            />

            <div className="home__resultados">
              <div className="home__encabezado">
                <h2 id="titulo-usados">Unidades</h2>
                <p className="home__contador" aria-live="polite">
                  {textoEncontrados}
                </p>
              </div>

              <div className="home__barra">
                <button
                  ref={botonFiltrosRef}
                  type="button"
                  className="home__boton-filtros"
                  aria-expanded={panelAbierto}
                  aria-controls="panel-filtros"
                  onClick={() => setPanelAbierto(true)}
                >
                  <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
                    <path
                      d="M3 5h14M6 10h8M8.5 15h3"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                  </svg>
                  Filtros
                  {activos > 0 && (
                    <span className="home__insignia">
                      {activos}
                      <span className="solo-lectores"> activos</span>
                    </span>
                  )}
                </button>

                <div className="home__orden">
                  <label htmlFor="orden">Ordenar por</label>
                  <select
                    id="orden"
                    value={valores.orden}
                    onChange={(e) => cambiar({ orden: e.target.value as OrdenVehiculos })}
                  >
                    {OPCIONES_ORDEN.map((op) => (
                      <option key={op.valor} value={op.valor}>
                        {op.etiqueta}
                      </option>
                    ))}
                  </select>
                </div>

                {activos > 0 && (
                  <button type="button" className="home__limpiar" onClick={limpiar}>
                    Limpiar filtros
                  </button>
                )}
              </div>

              {ordenPorPrecio && !hayPrecio(valores) && opciones.monedas.length > 1 && (
                <p className="home__nota">
                  Los precios se ordenan dentro de cada moneda: primero ARS y después USD.
                </p>
              )}

              {n > 0 ? (
                <ul ref={grillaRef} className="home__grilla">
                  {resultados.map((vehiculo) => (
                    <li key={vehiculo.id} className="home__item">
                      <CardVehiculo vehiculo={vehiculo} />
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="home__vacio">
                  <p className="home__vacio-titulo">
                    {vehiculos.length === 0
                      ? "Por ahora no hay unidades publicadas."
                      : "No encontramos vehículos con esos filtros."}
                  </p>
                  {activos > 0 && (
                    <>
                      <p>Probá ampliar la búsqueda o empezá de nuevo.</p>
                      <button type="button" className="home__vacio-boton" onClick={limpiar}>
                        Limpiar filtros
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </section>
    </>
  );
}
