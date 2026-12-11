import { useLayoutEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePrefiereMenosMovimiento } from "./usePrefiereMenosMovimiento";

gsap.registerPlugin(ScrollTrigger);

/**
 * Entrada suave (fundido y subida corta) de los elementos con `data-entrada`
 * dentro de `raiz`, la primera vez que aparecen en pantalla. Los que entran
 * juntos se escalonan. Con prefers-reduced-motion no anima nada.
 */
export function useEntradaAlScroll(raiz: RefObject<HTMLElement | null>) {
  const menosMovimiento = usePrefiereMenosMovimiento();

  useLayoutEffect(() => {
    if (menosMovimiento || !raiz.current) return;

    const ctx = gsap.context(() => {
      const elementos = gsap.utils.toArray<HTMLElement>("[data-entrada]");
      gsap.set(elementos, { autoAlpha: 0, y: 28 });
      ScrollTrigger.batch(elementos, {
        start: "top 90%",
        once: true,
        onEnter: (lote) =>
          gsap.to(lote, { autoAlpha: 1, y: 0, duration: 0.8, ease: "power3.out", stagger: 0.1, overwrite: true }),
      });
    }, raiz);

    return () => ctx.revert();
  }, [raiz, menosMovimiento]);
}
