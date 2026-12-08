/*
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║  VALORES DE EJEMPLO, reemplazar por las condiciones reales de     ║
 * ║  Rolcar. Ninguna tasa, plazo ni anticipo de este archivo es real. ║
 * ╚══════════════════════════════════════════════════════════════════╝
 *
 * Toda la configuración de la simulación vive acá: los componentes no
 * tienen tasas, plazos ni porcentajes escritos a mano.
 */
import type { Moneda } from "../types/vehiculo";

export interface PlanFinanciacion {
  id: string;
  nombre: string;
  /**
   * Tasa nominal anual en porcentaje (45 = 45 %), por moneda:
   * un crédito en USD no tiene la misma tasa que uno en ARS.
   */
  tna: Record<Moneda, number>;
  /** Plazos disponibles en meses. */
  plazos: readonly number[];
}

export interface ConfigFinanciacion {
  planes: readonly PlanFinanciacion[];
  /** Anticipo mínimo y máximo, en porcentaje del precio. */
  anticipoMinimoPct: number;
  anticipoMaximoPct: number;
  /** Anticipo con el que arranca el simulador, en porcentaje del precio. */
  anticipoInicialPct: number;
}

export const CONFIG_FINANCIACION: ConfigFinanciacion = {
  planes: [
    {
      id: "estandar",
      nombre: "Plan estándar",
      tna: { ARS: 45, USD: 9 },
      plazos: [12, 24, 36, 48],
    },
    {
      id: "preferencial",
      nombre: "Tasa preferencial",
      tna: { ARS: 29.9, USD: 5.9 },
      plazos: [12, 24, 36],
    },
  ],
  anticipoMinimoPct: 30,
  anticipoMaximoPct: 80,
  anticipoInicialPct: 40,
};

export const AVISO_VALORES_EJEMPLO =
  "Valores de ejemplo: las tasas y condiciones son ilustrativas y no corresponden a una oferta vigente.";

export const TEXTO_LEGAL_SIMULACION =
  "Simulación sin valor contractual. Las cuotas son aproximadas, calculadas con sistema francés sobre la TNA indicada, y no incluyen gastos de otorgamiento, seguros, impuestos ni CFT. La aprobación y las condiciones finales están sujetas a evaluación crediticia y a las políticas vigentes al momento de la operación.";
