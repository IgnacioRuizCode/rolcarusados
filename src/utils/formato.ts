import type { Moneda } from "../types/vehiculo";

const numero = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 });

/** 62000000 → "62.000.000" */
export function formatearNumero(valor: number): string {
  return numero.format(valor);
}

/** 68000 → "68.000 km" */
export function formatearKm(km: number): string {
  return `${formatearNumero(km)} km`;
}

/** Precio con la moneda siempre explícita: "USD 48.500" / "ARS 62.000.000". */
export function formatearPrecio(precio: number, moneda: Moneda): string {
  return `${moneda} ${formatearNumero(precio)}`;
}
