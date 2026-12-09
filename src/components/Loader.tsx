import { useCallback, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { MARCA } from "../config/marca";
import "./Loader.css";

/**
 * Multiplica los tiempos del giro y del corte de la estrella (1 = original).
 * No afecta la lectura del nombre ni la salida, que van fijas abajo.
 */
const ESCALA_TIEMPO = 1.15;

/** Coreografía de la estrella, en segundos, antes de escalar. */
const ESTRELLA = {
  aparicion: 0.25,
  giro: 1,
  inicioCorte: 1.02,
  corte: 0.45,
  /** El nombre empieza a aparecer cuando las mitades ya se abrieron un poco. */
  inicioNombre: 1.15,
} as const;

/** Tiempos fijos (no se escalan), en segundos. */
const FUNDIDO_NOMBRE = 0.4;
/** Nombre completamente visible y quieto antes de que empiece la salida. */
const LECTURA_NOMBRE = 1;
const SALIDA = 0.5;

/** Movimiento reducido: todo visible desde el principio, lectura y fundido. */
const LECTURA_REDUCIDO = 0.8;
const SALIDA_REDUCIDO = 0.4;

const CLAVE_SESION = "rolcar:loader-visto";
/** Pase lo que pase, a los 4,5 s el loader se quita. */
const SALVAGUARDA_MS = 4500;

let decision: boolean | null = null;

/**
 * Decide una sola vez por carga de la página si el loader se muestra.
 * Se guarda a nivel de módulo para que React StrictMode (que monta dos veces
 * en desarrollo) no lo dé por visto en el segundo montaje.
 * - `?loader=1` lo fuerza siempre (para probarlo).
 * - Si sessionStorage falla, se muestra una vez por carga.
 */
function debeMostrarse(): boolean {
  if (decision !== null) return decision;
  try {
    if (new URLSearchParams(window.location.search).get("loader") === "1") {
      decision = true;
    } else {
      decision = sessionStorage.getItem(CLAVE_SESION) === null;
      sessionStorage.setItem(CLAVE_SESION, "1");
    }
  } catch {
    decision = true;
  }
  return decision;
}

/**
 * Loader inicial: la estrella aparece girando, se parte al medio y deja ver
 * "Rolcar S.A. · División Usados". No retrasa el sitio: la página carga por detrás.
 */
export default function Loader() {
  const [visible, setVisible] = useState(debeMostrarse);
  const raizRef = useRef<HTMLDivElement>(null);

  const terminar = useCallback(() => setVisible(false), []);

  useLayoutEffect(() => {
    const raiz = raizRef.current;
    if (!visible || !raiz) return;

    // Bloqueo del scroll, compensando el ancho de la barra para que nada salte.
    const html = document.documentElement;
    const anteriorOverflow = html.style.overflow;
    const anteriorPadding = document.body.style.paddingRight;
    const anchoBarra = window.innerWidth - html.clientWidth;
    html.style.overflow = "hidden";
    if (anchoBarra > 0) document.body.style.paddingRight = `${anchoBarra}px`;

    const salvaguarda = window.setTimeout(terminar, SALVAGUARDA_MS);
    let saltando = false;
    let ctx: gsap.Context | undefined;

    try {
    ctx = gsap.context(() => {
      const menosMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (menosMovimiento) {
        gsap.to(raiz, {
          autoAlpha: 0,
          duration: SALIDA_REDUCIDO,
          delay: LECTURA_REDUCIDO,
          ease: "none",
          onComplete: terminar,
        });
        return;
      }

      const estrella = raiz.querySelector<HTMLElement>(".loader__estrella")!;
      const entera = raiz.querySelector<HTMLElement>(".loader__entera")!;
      const izq = raiz.querySelector<HTMLElement>(".loader__mitad--izq")!;
      const der = raiz.querySelector<HTMLElement>(".loader__mitad--der")!;
      const nombre = raiz.querySelector<HTMLElement>(".loader__nombre")!;

      // Cuánto se separan las mitades: lo justo para dejar libre el nombre,
      // sin salirse de la pantalla en celulares angostos.
      const separacion = () => {
        const libre = nombre.offsetWidth / 2 + 16;
        const maximo = window.innerWidth / 2 - estrella.offsetWidth / 2 - 8;
        return Math.max(0, Math.min(libre, maximo));
      };

      const t = (segundos: number) => segundos * ESCALA_TIEMPO;
      const inicioNombre = t(ESTRELLA.inicioNombre);
      const inicioSalida = inicioNombre + FUNDIDO_NOMBRE + LECTURA_NOMBRE;

      gsap
        .timeline({ defaults: { ease: "power2.out" }, onComplete: terminar })
        .fromTo(estrella, { autoAlpha: 0 }, { autoAlpha: 1, duration: t(ESTRELLA.aparicion), ease: "none" }, 0)
        // 1,25 vueltas desacelerando hasta quedar derecha.
        .fromTo(estrella, { rotation: -450 }, { rotation: 0, duration: t(ESTRELLA.giro), ease: "power3.out" }, 0)
        // Mientras está entera se ve una sola imagen: así no aparece ninguna línea en el corte.
        .set(entera, { autoAlpha: 0 }, t(ESTRELLA.inicioCorte))
        .set([izq, der], { autoAlpha: 1 }, t(ESTRELLA.inicioCorte))
        .to(izq, { x: () => -separacion(), duration: t(ESTRELLA.corte), ease: "power3.inOut" }, t(ESTRELLA.inicioCorte))
        .to(der, { x: () => separacion(), duration: t(ESTRELLA.corte), ease: "power3.inOut" }, t(ESTRELLA.inicioCorte))
        .fromTo(nombre, { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: FUNDIDO_NOMBRE }, inicioNombre)
        .to(raiz, { autoAlpha: 0, duration: SALIDA, ease: "power1.in" }, inicioSalida);
    }, raiz);
    } catch {
      // Si la animación falla, el loader se va igual y libera el scroll.
      queueMicrotask(terminar);
    }

    // Saltear con clic, toque o Escape: fundido rápido y fuera.
    const saltar = () => {
      if (saltando) return;
      saltando = true;
      ctx?.kill(); // frena la secuencia donde esté, sin volver al inicio
      gsap.to(raiz, { autoAlpha: 0, duration: 0.2, ease: "none", onComplete: terminar });
    };
    const alTeclear = (e: KeyboardEvent) => {
      if (e.key === "Escape") saltar();
    };
    raiz.addEventListener("pointerdown", saltar);
    window.addEventListener("keydown", alTeclear);

    return () => {
      window.clearTimeout(salvaguarda);
      raiz.removeEventListener("pointerdown", saltar);
      window.removeEventListener("keydown", alTeclear);
      gsap.killTweensOf(raiz);
      ctx?.revert();
      html.style.overflow = anteriorOverflow;
      document.body.style.paddingRight = anteriorPadding;
    };
  }, [visible, terminar]);

  if (!visible) return null;

  const { src, ancho, alto } = MARCA.logoMercedes;

  return (
    <div ref={raizRef} className="loader" role="status">
      <span className="solo-lectores">Cargando</span>
      <div className="loader__escena" aria-hidden="true">
        <div className="loader__estrella">
          <img className="loader__entera" src={src} width={ancho} height={alto} alt="" />
          <img className="loader__mitad loader__mitad--izq" src={src} width={ancho} height={alto} alt="" />
          <img className="loader__mitad loader__mitad--der" src={src} width={ancho} height={alto} alt="" />
        </div>
        <div className="loader__nombre">
          <p className="loader__razon">{MARCA.razonSocial}</p>
          <p className="loader__division">{MARCA.division}</p>
        </div>
      </div>
    </div>
  );
}
