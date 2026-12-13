import { describe, expect, it } from "vitest";
import {
  VALORES_VACIOS,
  aFiltros,
  ajustarAOpciones,
  contarFiltrosActivos,
  escribirValores,
  leerValores,
  type ValoresFiltros,
} from "./filtrosUrl";
import { armarOpcionesFiltros, filtrarVehiculos } from "../services/vehiculosService";
import type { Moneda, Vehiculo } from "../types/vehiculo";

let siguienteId = 1;
function vehiculo(moneda: Moneda, precio: number, estado: Vehiculo["estado"] = "disponible"): Vehiculo {
  return {
    id: siguienteId++,
    marca: "Mercedes-Benz",
    modelo: "Sprinter",
    anio: 2020,
    km: 50_000,
    precio,
    moneda,
    provincia: "Tucumán",
    tipo: "Van",
    estado,
    imagenes: [],
  };
}

const LISTA: Vehiculo[] = [
  vehiculo("ARS", 5_000_000),
  vehiculo("ARS", 62_000_000),
  vehiculo("USD", 18_000),
  vehiculo("USD", 48_500),
  vehiculo("USD", 30_000),
  vehiculo("USD", 90_000, "vendido"),
];

const opciones = armarOpcionesFiltros(LISTA);

/** Valores como los ve la página: leídos de la URL y ajustados a los datos. */
const desdeUrl = (busqueda: string) => ajustarAOpciones(leerValores(new URLSearchParams(busqueda)), opciones);

describe("opciones de precio", () => {
  it("la moneda inicial es la que tiene más unidades disponibles", () => {
    expect(opciones.monedas).toEqual(["ARS", "USD"]);
    expect(opciones.monedaInicial).toBe("USD");
  });

  it("los vendidos no cuentan para elegir la moneda inicial", () => {
    const lista = [vehiculo("ARS", 1), vehiculo("ARS", 2), vehiculo("USD", 3), vehiculo("USD", 4, "vendido"), vehiculo("USD", 5, "vendido")];
    expect(armarOpcionesFiltros(lista).monedaInicial).toBe("ARS");
  });

  it("ante un empate gana ARS", () => {
    expect(armarOpcionesFiltros([vehiculo("USD", 1), vehiculo("ARS", 2)]).monedaInicial).toBe("ARS");
  });

  it("calcula el precio más bajo y el más alto de cada moneda desde los datos", () => {
    expect(opciones.preciosPorMoneda).toEqual({
      ARS: { min: 5_000_000, max: 62_000_000 },
      USD: { min: 18_000, max: 90_000 },
    });
  });

  it("sin unidades no hay monedas ni precios de referencia", () => {
    const vacias = armarOpcionesFiltros([]);
    expect(vacias.monedas).toEqual([]);
    expect(vacias.preciosPorMoneda).toEqual({});
  });
});

describe("filtro de precio", () => {
  it("sin mínimo ni máximo escritos no filtra por precio ni por moneda", () => {
    const valores = desdeUrl("");
    expect(valores.moneda).toBe("USD");

    const filtros = aFiltros(valores);
    expect(filtros.precio).toBeUndefined();
    expect(filtrarVehiculos(LISTA, filtros)).toHaveLength(LISTA.length);
    expect(contarFiltrosActivos(valores)).toBe(0);
  });

  it("elegir otra moneda sin escribir montos tampoco filtra", () => {
    const valores = desdeUrl("moneda=ARS");
    expect(valores.moneda).toBe("ARS");
    expect(aFiltros(valores).precio).toBeUndefined();
    expect(contarFiltrosActivos(valores)).toBe(0);
  });

  it("con un mínimo escrito filtra dentro de la moneda elegida", () => {
    const valores = desdeUrl("moneda=ARS&pmin=10000000");
    expect(aFiltros(valores).precio).toEqual({ moneda: "ARS", min: 10_000_000, max: undefined });
    expect(filtrarVehiculos(LISTA, aFiltros(valores)).map((v) => v.precio)).toEqual([62_000_000]);
    expect(contarFiltrosActivos(valores)).toBe(1);
  });

  it("un monto sin moneda en la URL usa la moneda inicial", () => {
    const valores = desdeUrl("pmax=40000");
    expect(aFiltros(valores).precio).toEqual({ moneda: "USD", min: undefined, max: 40_000 });
  });

  it("una moneda inválida o sin unidades vuelve a la inicial", () => {
    expect(desdeUrl("moneda=EUR").moneda).toBe("USD");
    const soloArs = armarOpcionesFiltros([vehiculo("ARS", 1)]);
    expect(ajustarAOpciones(leerValores(new URLSearchParams("moneda=USD")), soloArs).moneda).toBe("ARS");
  });
});

describe("URL", () => {
  const conCambios = (cambios: Partial<ValoresFiltros>): ValoresFiltros => ({ ...VALORES_VACIOS, ...cambios });

  it("no escribe la moneda inicial si no hay montos", () => {
    expect(escribirValores(conCambios({ moneda: "USD" }), "USD").toString()).toBe("");
  });

  it("escribe la moneda si no es la inicial", () => {
    expect(escribirValores(conCambios({ moneda: "ARS" }), "USD").toString()).toBe("moneda=ARS");
  });

  it("escribe la moneda junto con los montos, aunque sea la inicial", () => {
    expect(escribirValores(conCambios({ moneda: "USD", precioMin: 20_000 }), "USD").toString()).toBe(
      "moneda=USD&pmin=20000",
    );
  });

  it("limpiar los filtros vuelve a la moneda inicial", () => {
    const limpios = ajustarAOpciones(
      leerValores(escribirValores({ ...VALORES_VACIOS }, opciones.monedaInicial)),
      opciones,
    );
    expect(limpios.moneda).toBe(opciones.monedaInicial);
    expect(limpios.precioMin).toBeUndefined();
    expect(limpios.precioMax).toBeUndefined();
  });
});
