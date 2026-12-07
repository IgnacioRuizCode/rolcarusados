/**
 * Única fuente de datos de vehículos.
 * Hoy lee un JSON local; cuando haya base de datos solo cambia este archivo.
 * Las funciones son async para que la firma no cambie al pasar a una API.
 */
import datos from "../data/vehiculos.json";
import type {
  FiltrosVehiculos,
  Moneda,
  OpcionesFiltros,
  Rango,
  TipoVehiculo,
  Vehiculo,
} from "../types/vehiculo";

const MARCA_PRINCIPAL = "Mercedes-Benz";

/** Clave de comparación: sin tildes, sin mayúsculas y sin guiones/espacios extra. */
function clave(valor: string): string {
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

function enRango(valor: number, rango?: Rango): boolean {
  if (!rango) return true;
  if (rango.min !== undefined && valor < rango.min) return false;
  if (rango.max !== undefined && valor >= rango.max) return false;
  return true;
}

export async function getVehiculos(): Promise<Vehiculo[]> {
  return vehiculos;
}

export async function getVehiculoPorId(id: number): Promise<Vehiculo | undefined> {
  return vehiculos.find((v) => v.id === id);
}

export async function filtrarVehiculos(filtros: FiltrosVehiculos = {}): Promise<Vehiculo[]> {
  const { marca, tipo, provincia, anio, km, precio, incluirVendidos = true } = filtros;

  return vehiculos.filter((v) => {
    if (!incluirVendidos && v.estado === "vendido") return false;
    if (marca && clave(v.marca) !== clave(marca)) return false;
    if (tipo && v.tipo !== tipo) return false;
    if (provincia && clave(v.provincia) !== clave(provincia)) return false;
    if (!enRango(v.anio, anio)) return false;
    if (!enRango(v.km, km)) return false;
    if (precio && (v.moneda !== precio.moneda || !enRango(v.precio, precio))) return false;
    return true;
  });
}

/** Opciones de los filtros armadas con los valores que existen en los datos. */
export async function getOpcionesFiltros(): Promise<OpcionesFiltros> {
  const unicos = <T>(lista: T[]) => [...new Set(lista)];
  const alfabetico = (a: string, b: string) => a.localeCompare(b, "es");

  const marcas = unicos(vehiculos.map((v) => v.marca)).sort((a, b) =>
    a === MARCA_PRINCIPAL ? -1 : b === MARCA_PRINCIPAL ? 1 : alfabetico(a, b),
  );
  const anios = vehiculos.map((v) => v.anio);

  return {
    marcas,
    tipos: unicos<TipoVehiculo>(vehiculos.map((v) => v.tipo)).sort(alfabetico),
    provincias: unicos(vehiculos.map((v) => v.provincia)).sort(alfabetico),
    monedas: unicos<Moneda>(vehiculos.map((v) => v.moneda)).sort(alfabetico),
    anio: { min: Math.min(...anios), max: Math.max(...anios) },
  };
}
