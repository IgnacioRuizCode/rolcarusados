/**
 * Cálculo de la simulación de financiación (sistema francés).
 * Funciones puras: no redondean; el redondeo se hace solo al mostrar.
 */
import { CONFIG_FINANCIACION } from "../config/financiacion";

export interface LimitesFinanciacion {
  anticipoMinimoPct: number;
  anticipoMaximoPct: number;
  /** Plazos permitidos en meses. */
  plazos: readonly number[];
}

export type MotivoInvalido =
  | "precio-invalido"
  | "anticipo-fuera-de-rango"
  | "plazo-no-disponible"
  | "tasa-invalida";

interface Montos {
  /** Cuota mensual fija. */
  cuota: number;
  /** Precio menos anticipo. */
  capital: number;
  /** Anticipo + todas las cuotas. */
  totalAPagar: number;
  /** Todas las cuotas menos el capital. */
  totalIntereses: number;
}

export type ResultadoCuota =
  | ({ valido: true } & Montos)
  | ({ valido: false; motivo: MotivoInvalido } & Montos);

const LIMITES_POR_DEFECTO: LimitesFinanciacion = {
  anticipoMinimoPct: CONFIG_FINANCIACION.anticipoMinimoPct,
  anticipoMaximoPct: CONFIG_FINANCIACION.anticipoMaximoPct,
  plazos: [...new Set(CONFIG_FINANCIACION.planes.flatMap((p) => p.plazos))],
};

/** Tolerancia para comparar montos que vienen de cuentas con decimales. */
const EPSILON = 1e-9;

function invalido(motivo: MotivoInvalido): ResultadoCuota {
  return { valido: false, motivo, cuota: 0, capital: 0, totalAPagar: 0, totalIntereses: 0 };
}

const esNumero = (n: number) => typeof n === "number" && Number.isFinite(n);

/** Anticipo mínimo y máximo en dinero para un precio dado. */
export function rangoAnticipo(
  precio: number,
  limites: Pick<LimitesFinanciacion, "anticipoMinimoPct" | "anticipoMaximoPct"> = LIMITES_POR_DEFECTO,
): { minimo: number; maximo: number } {
  return {
    minimo: (precio * limites.anticipoMinimoPct) / 100,
    maximo: (precio * limites.anticipoMaximoPct) / 100,
  };
}

/**
 * Cuota mensual con sistema francés.
 *
 * @param precio      Precio del vehículo (> 0).
 * @param anticipo    Anticipo en dinero, dentro del mínimo y máximo permitidos.
 * @param plazoMeses  Cantidad de cuotas; tiene que ser uno de los plazos permitidos.
 * @param tna         Tasa nominal anual en porcentaje (45 = 45 %). Con 0 no hay interés.
 *
 * i = (tna / 100) / 12   ·   cuota = capital · i / (1 − (1 + i)^−n)   ·   si i = 0: capital / n
 *
 * Nunca devuelve NaN ni Infinity: si una entrada no es válida, `valido` es `false`
 * y todos los montos son 0.
 */
export function calcularCuota(
  precio: number,
  anticipo: number,
  plazoMeses: number,
  tna: number,
  limites: LimitesFinanciacion = LIMITES_POR_DEFECTO,
): ResultadoCuota {
  if (!esNumero(precio) || precio <= 0) return invalido("precio-invalido");
  if (!esNumero(tna) || tna < 0) return invalido("tasa-invalida");
  if (!Number.isInteger(plazoMeses) || plazoMeses <= 0 || !limites.plazos.includes(plazoMeses)) {
    return invalido("plazo-no-disponible");
  }

  const { minimo, maximo } = rangoAnticipo(precio, limites);
  const tolerancia = EPSILON * precio;
  if (!esNumero(anticipo) || anticipo < minimo - tolerancia || anticipo > maximo + tolerancia) {
    return invalido("anticipo-fuera-de-rango");
  }

  const capital = precio - anticipo;
  const n = plazoMeses;
  const i = tna / 100 / 12;
  const cuota = i === 0 ? capital / n : (capital * i) / (1 - Math.pow(1 + i, -n));

  if (!esNumero(cuota)) return invalido("tasa-invalida");

  const totalCuotas = cuota * n;
  return {
    valido: true,
    cuota,
    capital,
    totalAPagar: anticipo + totalCuotas,
    totalIntereses: totalCuotas - capital,
  };
}
