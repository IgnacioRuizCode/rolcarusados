import { useSyncExternalStore } from "react";

/** Network Information API: no está en los tipos de TS ni en todos los navegadores. */
interface Conexion extends EventTarget {
  saveData?: boolean;
}

const conexion = (): Conexion | undefined =>
  (navigator as Navigator & { connection?: Conexion }).connection;

function suscribir(avisar: () => void) {
  const c = conexion();
  c?.addEventListener("change", avisar);
  return () => c?.removeEventListener("change", avisar);
}

/** `true` si el usuario activó el ahorro de datos (navigator.connection.saveData). */
export function useAhorroDatos(): boolean {
  return useSyncExternalStore(
    suscribir,
    () => conexion()?.saveData === true,
    () => false,
  );
}
