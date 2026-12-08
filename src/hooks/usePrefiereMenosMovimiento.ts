import { useSyncExternalStore } from "react";

const consulta = "(prefers-reduced-motion: reduce)";

function suscribir(avisar: () => void) {
  const mql = window.matchMedia(consulta);
  mql.addEventListener("change", avisar);
  return () => mql.removeEventListener("change", avisar);
}

/** `true` si el sistema pide reducir animaciones. */
export function usePrefiereMenosMovimiento(): boolean {
  return useSyncExternalStore(
    suscribir,
    () => window.matchMedia(consulta).matches,
    () => false,
  );
}
