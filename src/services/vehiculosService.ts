/**
 * Única fuente de datos de vehículos.
 * Hoy lee un JSON local; cuando haya base de datos solo cambia este archivo.
 * La carga es async para que la firma no cambie al pasar a una API;
 * filtrar, ordenar y armar opciones son funciones puras sobre una lista.
 */
import datos from "../data/vehiculos.json";
import {
  TIPOS_VEHICULO,
  type FiltrosVehiculos,
  type Moneda,
  type OpcionesFiltros,
  type OrdenVehiculos,
  type Rango,
  type Vehiculo,
} from "../types/vehiculo";

const MARCA_PRINCIPAL = "Mercedes-Benz";
const MONEDAS: readonly Moneda[] = ["ARS", "USD"];

/** Clave de comparación: sin tildes, sin mayúsculas y sin guiones/espacios extra. */
export function clave(valor: string): string {
  return valor
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[-_\s]+/g, " ")
    .trim();
}

/** "MERCEDES BENZ", "mercedes-benz" → "Mercedes-Benz". */
export function normalizarMarca(marca: string): string {
  return clave(marca) === clave(MARCA_PRINCIPAL) ? MARCA_PRINCIPAL : marca.trim();
}

const vehiculos: Vehiculo[] = (datos as Vehiculo[]).map((v) => ({
  ...v,
  marca: normalizarMarca(v.marca),
  provincia: v.provincia.trim(),
}));

export async function getVehiculos(): Promise<Vehiculo[]> {
  return vehiculos;
}

export async function getVehiculoPorId(id: number): Promise<Vehiculo | undefined> {
  return vehiculos.find((v) => v.id === id);
}

/* ------------------------------------------------------------------ */
/* Funciones puras                                                     */
/* ------------------------------------------------------------------ */

function enRango(valor: number, rango?: Rango): boolean {
  if (!rango) return true;
  if (rango.min !== undefined && valor < rango.min) return false;
  if (rango.max !== undefined && valor > rango.max) return false;
  return true;
}

/** Devuelve una lista nueva con los vehículos que cumplen todos los filtros. */
export function filtrarVehiculos(lista: readonly Vehiculo[], filtros: FiltrosVehiculos = {}): Vehiculo[] {
  const { marca, tipo, provincia, anio, km, precio, incluirVendidos = true } = filtros;
  const claveMarca = marca ? clave(marca) : undefined;
  const claveProvincia = provincia ? clave(provincia) : undefined;

  return lista.filter((v) => {
    if (!incluirVendidos && v.estado === "vendido") return false;
    if (claveMarca && clave(v.marca) !== claveMarca) return false;
    if (tipo && v.tipo !== tipo) return false;
    if (claveProvincia && clave(v.provincia) !== claveProvincia) return false;
    if (!enRango(v.anio, anio)) return false;
    if (!enRango(v.km, km)) return false;
    if (precio && (v.moneda !== precio.moneda || !enRango(v.precio, precio))) return false;
    return true;
  });
}

/**
 * Devuelve una lista nueva ordenada.
 * - "recientes": año más nuevo primero (no hay fecha de publicación todavía).
 * - Por precio: ARS y USD no se comparan entre sí; se ordena dentro de cada moneda.
 */
export function ordenarVehiculos(lista: readonly Vehiculo[], orden: OrdenVehiculos): Vehiculo[] {
  const porMoneda = (a: Vehiculo, b: Vehiculo) => a.moneda.localeCompare(b.moneda);

  const comparar: Record<OrdenVehiculos, (a: Vehiculo, b: Vehiculo) => number> = {
    recientes: (a, b) => b.anio - a.anio || b.id - a.id,
    "precio-asc": (a, b) => porMoneda(a, b) || a.precio - b.precio,
    "precio-desc": (a, b) => porMoneda(a, b) || b.precio - a.precio,
    "km-asc": (a, b) => a.km - b.km || b.anio - a.anio,
  };

  return [...lista].sort(comparar[orden]);
}

/**
 * Opciones de los filtros armadas con los valores que existen en la lista,
 * sin duplicados por mayúsculas o guiones y con Mercedes-Benz primero.
 */
export function armarOpcionesFiltros(lista: readonly Vehiculo[]): OpcionesFiltros {
  const alfabetico = (a: string, b: string) => a.localeCompare(b, "es");

  const unicosPorClave = (valores: string[]) => {
    const vistos = new Map<string, string>();
    for (const valor of valores) {
      const texto = valor.trim();
      if (texto && !vistos.has(clave(texto))) vistos.set(clave(texto), texto);
    }
    return [...vistos.values()];
  };

  const marcas = unicosPorClave(lista.map((v) => normalizarMarca(v.marca))).sort((a, b) =>
    a === MARCA_PRINCIPAL ? -1 : b === MARCA_PRINCIPAL ? 1 : alfabetico(a, b),
  );

  const tiposPresentes = new Set(lista.map((v) => v.tipo));
  const monedas = MONEDAS.filter((m) => lista.some((v) => v.moneda === m));

  const preciosPorMoneda: OpcionesFiltros["preciosPorMoneda"] = {};
  for (const moneda of monedas) {
    const precios = lista.filter((v) => v.moneda === moneda).map((v) => v.precio);
    preciosPorMoneda[moneda] = { min: Math.min(...precios), max: Math.max(...precios) };
  }

  const disponiblesEn = (m: Moneda) =>
    lista.filter((v) => v.moneda === m && v.estado === "disponible").length;
  // reduce conserva la primera ante un empate: ARS antes que USD.
  const monedaInicial = monedas.reduce<Moneda | undefined>(
    (mejor, m) => (mejor === undefined || disponiblesEn(m) > disponiblesEn(mejor) ? m : mejor),
    undefined,
  );

  return {
    marcas,
    tipos: TIPOS_VEHICULO.filter((t) => tiposPresentes.has(t)),
    provincias: unicosPorClave(lista.map((v) => v.provincia)).sort(alfabetico),
    monedas,
    monedaInicial: monedaInicial ?? MONEDAS[0],
    preciosPorMoneda,
    anios: [...new Set(lista.map((v) => v.anio))].sort((a, b) => b - a),
  };
}
