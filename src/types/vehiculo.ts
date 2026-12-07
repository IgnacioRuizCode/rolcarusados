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
  imagenes: string[];
}

/**
 * Rango numérico semiabierto: incluye `min` y excluye `max`.
 * Así dos rangos consecutivos (0–50.000 y 50.000–100.000) no se solapan en el borde.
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
  /** El precio solo se compara dentro de una misma moneda. */
  precio?: Rango & { moneda: Moneda };
  /** Por defecto `true`: los vendidos se muestran (marcados como tales). */
  incluirVendidos?: boolean;
}

export interface OpcionesFiltros {
  marcas: string[];
  tipos: TipoVehiculo[];
  provincias: string[];
  monedas: Moneda[];
  anio: { min: number; max: number };
}
