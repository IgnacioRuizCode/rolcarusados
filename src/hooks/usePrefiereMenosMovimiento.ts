import { useMediaQuery } from "./useMediaQuery";

/** `true` si el sistema pide reducir animaciones. */
export function usePrefiereMenosMovimiento(): boolean {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}
