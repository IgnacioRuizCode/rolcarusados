import { describe, expect, it } from "vitest";
import { calcularCuota, rangoAnticipo, type LimitesFinanciacion } from "./financiacion";

// Límites fijos para que los tests no dependan de los valores de ejemplo de la config.
const LIMITES: LimitesFinanciacion = {
  anticipoMinimoPct: 30,
  anticipoMaximoPct: 80,
  plazos: [12, 24, 36, 48],
};

describe("calcularCuota", () => {
  it("con tasa 0 divide el capital en partes iguales y no cobra interés", () => {
    // 120.000 − 36.000 (30 %) = 84.000 / 12 = 7.000
    const r = calcularCuota(120_000, 36_000, 12, 0, LIMITES);

    expect(r.valido).toBe(true);
    expect(r.capital).toBe(84_000);
    expect(r.cuota).toBe(7_000);
    expect(r.totalIntereses).toBe(0);
    expect(r.totalAPagar).toBe(120_000);
  });

  it("con tasa positiva coincide con el cálculo a mano (sistema francés)", () => {
    // Capital 100.000, TNA 12 % → i = 0,01 mensual, n = 12
    // cuota = 100.000 · 0,01 / (1 − 1,01^−12) = 8.884,8788...
    // 1,01^12 = 1,12682503013197  →  1,01^−12 = 0,887449225...
    // 1 − 0,887449225 = 0,112550775  →  1.000 / 0,112550775 = 8.884,8788
    const r = calcularCuota(200_000, 100_000, 12, 12, LIMITES);

    expect(r.valido).toBe(true);
    expect(r.capital).toBe(100_000);
    expect(r.cuota).toBeCloseTo(8_884.8788, 3);
    expect(r.totalIntereses).toBeCloseTo(8_884.8788 * 12 - 100_000, 2); // ≈ 6.618,55
    expect(r.totalAPagar).toBeCloseTo(100_000 + 8_884.8788 * 12, 2);
  });

  it("no redondea: devuelve el valor exacto con decimales", () => {
    const r = calcularCuota(200_000, 100_000, 12, 12, LIMITES);
    expect(Number.isInteger(r.cuota)).toBe(false);
  });

  it("acepta el anticipo justo en el mínimo", () => {
    const precio = 98_000;
    const { minimo } = rangoAnticipo(precio, LIMITES);
    expect(minimo).toBe(29_400);

    const r = calcularCuota(precio, minimo, 24, 45, LIMITES);
    expect(r.valido).toBe(true);
    expect(r.capital).toBe(68_600);
  });

  it("acepta el anticipo justo en el máximo", () => {
    const precio = 98_000;
    const { maximo } = rangoAnticipo(precio, LIMITES);
    expect(maximo).toBe(78_400);

    const r = calcularCuota(precio, maximo, 48, 45, LIMITES);
    expect(r.valido).toBe(true);
    expect(r.capital).toBe(19_600);
  });

  it("acepta anticipos en el borde con error de coma flotante", () => {
    // 0,1 + 0,2 = 0,30000000000000004: no debe quedar afuera por eso
    const precio = 100_000;
    const anticipo = (0.1 + 0.2) * precio;
    expect(calcularCuota(precio, anticipo, 12, 45, LIMITES).valido).toBe(true);
  });

  it("rechaza anticipos por debajo del mínimo o por encima del máximo", () => {
    expect(calcularCuota(100_000, 29_999, 12, 45, LIMITES)).toMatchObject({
      valido: false,
      motivo: "anticipo-fuera-de-rango",
    });
    expect(calcularCuota(100_000, 80_001, 12, 45, LIMITES)).toMatchObject({
      valido: false,
      motivo: "anticipo-fuera-de-rango",
    });
  });

  it.each([
    ["precio NaN", NaN, 30_000, 12, 45, "precio-invalido"],
    ["precio 0", 0, 0, 12, 45, "precio-invalido"],
    ["precio negativo", -100_000, 30_000, 12, 45, "precio-invalido"],
    ["precio infinito", Infinity, 30_000, 12, 45, "precio-invalido"],
    ["anticipo NaN", 100_000, NaN, 12, 45, "anticipo-fuera-de-rango"],
    ["anticipo negativo", 100_000, -1, 12, 45, "anticipo-fuera-de-rango"],
    ["plazo no disponible", 100_000, 30_000, 18, 45, "plazo-no-disponible"],
    ["plazo 0", 100_000, 30_000, 0, 45, "plazo-no-disponible"],
    ["plazo con decimales", 100_000, 30_000, 12.5, 45, "plazo-no-disponible"],
    ["tasa negativa", 100_000, 30_000, 12, -5, "tasa-invalida"],
    ["tasa NaN", 100_000, 30_000, 12, NaN, "tasa-invalida"],
    ["tasa infinita", 100_000, 30_000, 12, Infinity, "tasa-invalida"],
  ] as const)("entrada inválida (%s) devuelve un resultado seguro", (_, precio, anticipo, plazo, tna, motivo) => {
    const r = calcularCuota(precio, anticipo, plazo, tna, LIMITES);

    expect(r).toMatchObject({ valido: false, motivo });
    for (const monto of [r.cuota, r.capital, r.totalAPagar, r.totalIntereses]) {
      expect(Number.isFinite(monto)).toBe(true);
      expect(monto).toBe(0);
    }
  });

  it("con tasas muy altas sigue devolviendo números finitos", () => {
    const r = calcularCuota(100_000, 30_000, 48, 10_000, LIMITES);
    expect(r.valido).toBe(true);
    expect(Number.isFinite(r.cuota)).toBe(true);
    expect(Number.isFinite(r.totalIntereses)).toBe(true);
  });

  it("usa la configuración del proyecto si no se pasan límites", () => {
    // La config de ejemplo tiene mínimo 30 % y plazo de 12 meses.
    expect(calcularCuota(100_000, 30_000, 12, 45).valido).toBe(true);
  });
});
