/**
 * Traducción entre los parámetros de la URL (?marca=...&km=...) y los filtros.
 * Todo lo que llega por URL se valida: un valor inválido se ignora.
 */
import { clave } from "../services/vehiculosService";
import {
  TIPOS_VEHICULO,
  type FiltrosVehiculos,
  type Moneda,
  type OpcionesFiltros,
  type OrdenVehiculos,
  type Rango,
  type TipoVehiculo,
} from "../types/vehiculo";

export interface RangoKm {
  id: string;
  etiqueta: string;
  rango: Rango;
}

/** Rangos cerrados que no se pisan: cada uno arranca en el número siguiente al anterior. */
export const RANGOS_KM: readonly RangoKm[] = [
  { id: "0-10000", etiqueta: "Hasta 10.000 km", rango: { min: 0, max: 10_000 } },
  { id: "10001-30000", etiqueta: "10.001 a 30.000 km", rango: { min: 10_001, max: 30_000 } },
  { id: "30001-50000", etiqueta: "30.001 a 50.000 km", rango: { min: 30_001, max: 50_000 } },
  { id: "50001-100000", etiqueta: "50.001 a 100.000 km", rango: { min: 50_001, max: 100_000 } },
  { id: "100001-300000", etiqueta: "100.001 a 300.000 km", rango: { min: 100_001, max: 300_000 } },
  { id: "300001", etiqueta: "Más de 300.000 km", rango: { min: 300_001 } },
];

export const OPCIONES_ORDEN: readonly { valor: OrdenVehiculos; etiqueta: string }[] = [
  { valor: "recientes", etiqueta: "Más recientes" },
  { valor: "precio-asc", etiqueta: "Menor precio" },
  { valor: "precio-desc", etiqueta: "Mayor precio" },
  { valor: "km-asc", etiqueta: "Menor kilometraje" },
];

const ORDEN_POR_DEFECTO: OrdenVehiculos = "recientes";

/** Valores tal como los muestra el formulario. "" o `undefined` = sin filtro. */
export interface ValoresFiltros {
  marca: string;
  tipo: TipoVehiculo | "";
  provincia: string;
  desde?: number;
  hasta?: number;
  km: string;
  /** Moneda del filtro de precio. "" = la moneda inicial de los datos (se resuelve en `ajustarAOpciones`). */
  moneda: Moneda | "";
  precioMin?: number;
  precioMax?: number;
  ocultarVendidos: boolean;
  orden: OrdenVehiculos;
}

export const VALORES_VACIOS: ValoresFiltros = {
  marca: "",
  tipo: "",
  provincia: "",
  km: "",
  moneda: "",
  ocultarVendidos: false,
  orden: ORDEN_POR_DEFECTO,
};

/** Nombres cortos de los parámetros en la URL. */
const P = {
  marca: "marca",
  tipo: "tipo",
  provincia: "provincia",
  desde: "desde",
  hasta: "hasta",
  km: "km",
  moneda: "moneda",
  precioMin: "pmin",
  precioMax: "pmax",
  vendidos: "vendidos",
  orden: "orden",
} as const;

function leerEntero(valor: string | null): number | undefined {
  if (valor === null || !/^\d+$/.test(valor)) return undefined;
  const n = Number(valor);
  return Number.isSafeInteger(n) ? n : undefined;
}

function esUnoDe<T extends string>(valor: string | null, lista: readonly T[]): valor is T {
  return valor !== null && (lista as readonly string[]).includes(valor);
}

export function leerValores(params: URLSearchParams): ValoresFiltros {
  const tipo = params.get(P.tipo);
  const moneda = params.get(P.moneda);
  const km = params.get(P.km);
  const orden = params.get(P.orden);

  return {
    marca: params.get(P.marca)?.trim() ?? "",
    tipo: esUnoDe(tipo, TIPOS_VEHICULO) ? tipo : "",
    provincia: params.get(P.provincia)?.trim() ?? "",
    desde: leerEntero(params.get(P.desde)),
    hasta: leerEntero(params.get(P.hasta)),
    km: RANGOS_KM.some((r) => r.id === km) ? (km as string) : "",
    moneda: esUnoDe(moneda, ["ARS", "USD"] as const) ? moneda : "",
    precioMin: leerEntero(params.get(P.precioMin)),
    precioMax: leerEntero(params.get(P.precioMax)),
    ocultarVendidos: params.get(P.vendidos) === "ocultar",
    orden: esUnoDe(orden, OPCIONES_ORDEN.map((o) => o.valor)) ? orden : ORDEN_POR_DEFECTO,
  };
}

/** Hay un mínimo o un máximo escrito: solo entonces se filtra por precio. */
export function hayPrecio(v: ValoresFiltros): boolean {
  return v.precioMin !== undefined || v.precioMax !== undefined;
}

/**
 * Arma los parámetros de la URL; omite todo lo vacío o por defecto.
 * La moneda se omite si es la inicial y no hay montos escritos.
 */
export function escribirValores(v: ValoresFiltros, monedaInicial?: Moneda): URLSearchParams {
  const params = new URLSearchParams();
  const poner = (nombre: string, valor: string | number | undefined) => {
    if (valor !== undefined && valor !== "") params.set(nombre, String(valor));
  };

  poner(P.marca, v.marca);
  poner(P.tipo, v.tipo);
  poner(P.provincia, v.provincia);
  poner(P.desde, v.desde);
  poner(P.hasta, v.hasta);
  poner(P.km, v.km);
  if (v.moneda !== monedaInicial || hayPrecio(v)) poner(P.moneda, v.moneda);
  poner(P.precioMin, v.precioMin);
  poner(P.precioMax, v.precioMax);
  if (v.ocultarVendidos) params.set(P.vendidos, "ocultar");
  if (v.orden !== ORDEN_POR_DEFECTO) params.set(P.orden, v.orden);
  return params;
}

/** Convierte los valores del formulario al formato que entiende el servicio. */
export function aFiltros(v: ValoresFiltros): FiltrosVehiculos {
  const filtros: FiltrosVehiculos = { incluirVendidos: !v.ocultarVendidos };
  if (v.marca) filtros.marca = v.marca;
  if (v.tipo) filtros.tipo = v.tipo;
  if (v.provincia) filtros.provincia = v.provincia;
  if (v.desde !== undefined || v.hasta !== undefined) filtros.anio = { min: v.desde, max: v.hasta };
  const km = RANGOS_KM.find((r) => r.id === v.km);
  if (km) filtros.km = km.rango;
  // La moneda sola no filtra: el precio se aplica solo con un mínimo o un máximo escrito.
  if (v.moneda && hayPrecio(v)) {
    // Si el mínimo quedó mayor que el máximo, se interpretan al revés.
    const [min, max] =
      v.precioMin !== undefined && v.precioMax !== undefined && v.precioMin > v.precioMax
        ? [v.precioMax, v.precioMin]
        : [v.precioMin, v.precioMax];
    filtros.precio = { moneda: v.moneda, min, max };
  }
  return filtros;
}

/** Cantidad de filtros activos (el orden no cuenta como filtro). */
export function contarFiltrosActivos(v: ValoresFiltros): number {
  return [
    v.marca,
    v.tipo,
    v.provincia,
    v.desde !== undefined || v.hasta !== undefined,
    v.km,
    hayPrecio(v),
    v.ocultarVendidos,
  ].filter(Boolean).length;
}

/**
 * Ajusta los valores leídos de la URL a las opciones reales:
 * "mercedes benz" → "Mercedes-Benz", descarta lo que no existe en los datos
 * y, si no hay moneda (o no existe), usa la moneda inicial.
 */
export function ajustarAOpciones(v: ValoresFiltros, opciones: OpcionesFiltros): ValoresFiltros {
  const buscar = (valor: string, lista: string[]) =>
    valor ? (lista.find((op) => clave(op) === clave(valor)) ?? "") : "";

  return {
    ...v,
    marca: buscar(v.marca, opciones.marcas),
    provincia: buscar(v.provincia, opciones.provincias),
    tipo: v.tipo && opciones.tipos.includes(v.tipo) ? v.tipo : "",
    moneda: v.moneda && opciones.monedas.includes(v.moneda) ? v.moneda : opciones.monedaInicial,
  };
}
