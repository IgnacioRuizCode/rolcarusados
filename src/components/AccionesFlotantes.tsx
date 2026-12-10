import { useEffect, useRef, useState } from "react";
import { atributosLink, linkWhatsApp } from "../utils/contacto";
import { ATRIBUTO_SIN_FLOTANTES, EVENTO_REVISAR_FLOTANTES } from "../utils/flotantes";
import { mensajeConsultaGeneral } from "../utils/mensajes";
import { usePrefiereMenosMovimiento } from "../hooks/usePrefiereMenosMovimiento";
import { IconoFlechaArriba } from "./Iconos";
import IconoWhatsApp from "./IconoWhatsApp";
import "./AccionesFlotantes.css";

/** Píxeles de scroll a partir de los cuales aparece "Volver arriba". */
const UMBRAL_VOLVER_ARRIBA = 600;
/** Margen alrededor de los flotantes que tiene que quedar libre, en píxeles. */
const MARGEN_LIBRE = 8;

function seSuperponen(a: DOMRect, b: DOMRect): boolean {
  return (
    a.left < b.right + MARGEN_LIBRE &&
    a.right > b.left - MARGEN_LIBRE &&
    a.top < b.bottom + MARGEN_LIBRE &&
    a.bottom > b.top - MARGEN_LIBRE
  );
}

/**
 * Botones fijos abajo a la derecha: WhatsApp (consulta general) y, encima,
 * volver arriba. Si quedarían encima de un control de contacto (marcado con
 * data-sin-flotantes), se apartan mientras dure la superposición.
 */
export default function AccionesFlotantes() {
  const menosMovimiento = usePrefiereMenosMovimiento();
  const raizRef = useRef<HTMLDivElement>(null);
  const [mostrarArriba, setMostrarArriba] = useState(false);
  const [apartadas, setApartadas] = useState(false);
  // El saludo depende de la hora: se arma al montar, no en cada render.
  const [whatsapp] = useState(() => linkWhatsApp(mensajeConsultaGeneral().texto));

  useEffect(() => {
    let pendiente = 0;

    const revisar = () => {
      pendiente = 0;
      setMostrarArriba(window.scrollY > UMBRAL_VOLVER_ARRIBA);

      // Se miden los botones aunque estén apartados (con opacidad 0 conservan su lugar).
      const botones = Array.from(raizRef.current?.querySelectorAll<HTMLElement>(".acciones-flotantes__boton") ?? [])
        .map((b) => b.getBoundingClientRect())
        .filter((r) => r.width > 0);
      const protegidos = document.querySelectorAll<HTMLElement>(`[${ATRIBUTO_SIN_FLOTANTES}]`);
      const choca = Array.from(protegidos).some((el) => {
        const zona = el.getBoundingClientRect();
        return zona.width > 0 && botones.some((b) => seSuperponen(b, zona));
      });
      setApartadas(choca);
    };

    const programar = () => {
      if (!pendiente) pendiente = requestAnimationFrame(revisar);
    };

    revisar();
    window.addEventListener("scroll", programar, { passive: true });
    window.addEventListener("resize", programar);
    window.addEventListener(EVENTO_REVISAR_FLOTANTES, programar);
    return () => {
      cancelAnimationFrame(pendiente);
      window.removeEventListener("scroll", programar);
      window.removeEventListener("resize", programar);
      window.removeEventListener(EVENTO_REVISAR_FLOTANTES, programar);
    };
  }, []);

  const volverArriba = () => {
    window.scrollTo({ top: 0, behavior: menosMovimiento ? "auto" : "smooth" });
    document.getElementById("contenido")?.focus({ preventScroll: true });
  };

  const arribaVisible = mostrarArriba && !apartadas;

  return (
    <div ref={raizRef} className={`acciones-flotantes${apartadas ? " acciones-flotantes--apartadas" : ""}`}>
      <button
        type="button"
        className={`acciones-flotantes__boton acciones-flotantes__arriba${mostrarArriba ? " es-visible" : ""}`}
        onClick={volverArriba}
        aria-label="Volver arriba"
        tabIndex={arribaVisible ? 0 : -1}
        aria-hidden={!arribaVisible}
      >
        <IconoFlechaArriba />
      </button>

      {whatsapp && (
        <a
          {...atributosLink(whatsapp)}
          className="acciones-flotantes__boton acciones-flotantes__whatsapp"
          aria-label="Escribinos por WhatsApp"
          tabIndex={apartadas ? -1 : undefined}
          aria-hidden={apartadas || undefined}
        >
          <IconoWhatsApp tamano={30} />
        </a>
      )}
    </div>
  );
}
