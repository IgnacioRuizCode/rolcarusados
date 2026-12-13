export type Moneda = "ARS" | "USD";

export type TipoVehiculo = "Auto" | "Van" | "Pick Up" | "Camión";

export type EstadoVehiculo = "disponible" | "vendido";

export interface Vehiculo {
  id: number;
  marca: string;
  modelo: string;
  version?: string;
  anio: number;
  km: number;
  precio: number;
  moneda: Moneda;
  provincia: string;
  tipo: TipoVehiculo;
  estado: EstadoVehiculo;
  /** Fotos en orden: la primera es la principal (card y galería). */
  imagenes: string[];
  descripcion?: string;
  caracteristicas?: string[];
}

export const TIPOS_VEHICULO: readonly TipoVehiculo[] = ["Auto", "Van", "Pick Up", "Camión"];

/**
 * Rango numérico cerrado: incluye `min` y `max`.
 * Los rangos consecutivos no se pisan porque arrancan en el número siguiente
 * (0–10.000 y 10.001–30.000).
 */
export interface Rango {
  min?: number;
  max?: number;
}

export interface FiltrosVehiculos {
  marca?: string;
  tipo?: TipoVehiculo;
  provincia?: string;
  anio?: Rango;
  km?: Rango;
  /**
   * Deja solo las unidades publicadas en `moneda` y, si hay `min`/`max`,
   * compara el precio dentro de esa moneda (nunca mezcla ARS con USD).
   */
  precio?: Rango & { moneda: Moneda };
  /** Por defecto `true`: los vendidos se muestran (marcados como tales). */
  incluirVendidos?: boolean;
}

export type OrdenVehiculos = "recientes" | "precio-asc" | "precio-desc" | "km-asc";

export interface OpcionesFiltros {
  marcas: string[];
  tipos: TipoVehiculo[];
  provincias: string[];
  monedas: Moneda[];
  /**
   * Moneda con más unidades disponibles; en caso de empate, la primera de `monedas`.
   * Es la que muestra el filtro de precio al entrar o al limpiar.
   */
  monedaInicial: Moneda;
  /** Precio más bajo y más alto de las unidades publicadas en cada moneda. */
  preciosPorMoneda: Partial<Record<Moneda, { min: number; max: number }>>;
  /** Años con unidades, del más nuevo al más viejo. */
  anios: number[];
}
