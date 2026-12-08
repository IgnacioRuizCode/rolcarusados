import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import CardVehiculo from "../components/CardVehiculo";
import { getVehiculos } from "../services/vehiculosService";
import type { Vehiculo } from "../types/vehiculo";
import { usePrefiereMenosMovimiento } from "../hooks/usePrefiereMenosMovimiento";
import "./Home.css";

gsap.registerPlugin(ScrollTrigger);

type Estado = "cargando" | "listo" | "error";

export default function Home() {
  const [vehiculos, setVehiculos] = useState<Vehiculo[]>([]);
  const [estado, setEstado] = useState<Estado>("cargando");
  const menosMovimiento = usePrefiereMenosMovimiento();
  const grillaRef = useRef<HTMLUListElement>(null);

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

  // Entrada escalonada de las cards a medida que aparecen en pantalla.
  useLayoutEffect(() => {
    if (vehiculos.length === 0 || menosMovimiento) return;

    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>(".home__item");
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
  }, [vehiculos, menosMovimiento]);

  const disponibles = vehiculos.filter((v) => v.estado === "disponible").length;

  return (
    <>
      <section className="home__hero">
        <div className="contenedor">
          <p className="home__sobretitulo">Concesionario oficial Mercedes-Benz · Tucumán</p>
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
        <div className="home__encabezado">
          <h2 id="titulo-usados">Unidades</h2>
          {estado === "listo" && (
            <p className="home__contador">
              {disponibles} {disponibles === 1 ? "disponible" : "disponibles"} de {vehiculos.length}
            </p>
          )}
        </div>

        {estado === "cargando" && <p className="home__mensaje">Cargando unidades…</p>}
        {estado === "error" && (
          <p className="home__mensaje" role="alert">
            No pudimos cargar las unidades. Probá de nuevo en unos minutos.
          </p>
        )}
        {estado === "listo" && vehiculos.length === 0 && (
          <p className="home__mensaje">Por ahora no hay unidades publicadas.</p>
        )}

        {vehiculos.length > 0 && (
          <ul ref={grillaRef} className="home__grilla">
            {vehiculos.map((vehiculo) => (
              <li key={vehiculo.id} className="home__item">
                <CardVehiculo vehiculo={vehiculo} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
