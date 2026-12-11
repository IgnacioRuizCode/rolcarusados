import { describe, expect, it } from "vitest";
import type { Vehiculo } from "../types/vehiculo";
import {
  mensajeConsultaFinanciacion,
  mensajeConsultaGeneral,
  mensajeConsultaSucursal,
  mensajeConsultaVehiculo,
  mensajeFormulario,
  mensajeUnidadVendida,
  saludo,
} from "./mensajes";

const VEHICULO: Vehiculo = {
  id: 12,
  marca: "Mercedes-Benz",
  modelo: "Sprinter",
  version: "416 CDI Furgón",
  anio: 2022,
  km: 68000,
  precio: 48500,
  moneda: "USD",
  provincia: "Tucumán",
  tipo: "Van",
  estado: "disponible",
  imagenes: [],
};

const URL_PUB = "https://usados.rolcar.com.ar/vehiculo/12";
const a = (hora: number) => new Date(2026, 0, 15, hora, 30);

describe("saludo", () => {
  it.each([
    [5, "Buen día"],
    [12, "Buen día"],
    [13, "Buenas tardes"],
    [19, "Buenas tardes"],
    [20, "Buenas noches"],
    [2, "Buenas noches"],
  ])("a las %i:30 dice %s", (hora, esperado) => {
    expect(saludo(a(hora))).toBe(esperado);
  });
});

describe("mensajeConsultaVehiculo", () => {
  const m = mensajeConsultaVehiculo(VEHICULO, URL_PUB, a(10));

  it("incluye todos los datos de la unidad, con la moneda del precio", () => {
    expect(m.texto.startsWith("Buen día.")).toBe(true);
    for (const dato of [
      "Mercedes-Benz Sprinter 416 CDI Furgón",
      "Año 2022",
      "68.000 km",
      "Tucumán",
      "Precio: USD 48.500",
      "Ref. #12",
      URL_PUB,
    ]) {
      expect(m.texto).toContain(dato);
    }
    expect(m.texto.endsWith("¿Sigue disponible? ¿Me pueden dar más información?")).toBe(true);
  });

  it("arma el asunto y cierra el mail pidiendo los datos de contacto", () => {
    expect(m.asunto).toBe("Consulta por Mercedes-Benz Sprinter (2022) - Ref. #12");
    expect(m.cuerpoMail.startsWith(m.texto)).toBe(true);
    expect(m.cuerpoMail.endsWith("Mis datos de contacto:\nNombre: \nTeléfono: ")).toBe(true);
  });

  it("sin versión no deja espacios dobles", () => {
    const sinVersion = mensajeConsultaVehiculo({ ...VEHICULO, version: undefined }, URL_PUB, a(10));
    expect(sinVersion.texto).toContain("\nMercedes-Benz Sprinter\n");
  });
});

describe("mensajeConsultaFinanciacion", () => {
  it("incluye plan, anticipo con porcentaje, plazo, cuota y la aclaración", () => {
    const m = mensajeConsultaFinanciacion(
      VEHICULO,
      URL_PUB,
      { plan: "Plan estándar", tna: 9.5, anticipo: 19400, anticipoPct: 40, plazoMeses: 24, cuota: 1336.4 },
      a(15),
    );
    expect(m.texto.startsWith("Buenas tardes.")).toBe(true);
    expect(m.texto).toContain("Plan: Plan estándar (TNA 9,5 %)");
    expect(m.texto).toContain("Anticipo: USD 19.400 (40 %)");
    expect(m.texto).toContain("Plazo: 24 meses");
    expect(m.texto).toContain("Cuota: USD 1.336");
    expect(m.texto).toContain("Simulación sin valor contractual");
    expect(m.texto).toContain("Ref. #12");
    expect(m.asunto).toContain("Mercedes-Benz Sprinter (2022) - Ref. #12");
    expect(m.cuerpoMail).toContain("Mis datos de contacto:");
  });
});

describe("mensajeConsultaGeneral", () => {
  it("es breve y saluda según la hora", () => {
    expect(mensajeConsultaGeneral(a(22)).texto).toBe(
      "Buenas noches. Escribo desde la web de Rolcar Usados. Quisiera hacer una consulta.",
    );
  });
});

describe("mensajeUnidadVendida", () => {
  it("nombra la unidad vendida y pregunta por similares", () => {
    const m = mensajeUnidadVendida({ ...VEHICULO, estado: "vendido" }, URL_PUB, a(9));
    expect(m.texto).toContain(
      "Vi en la web que la unidad Mercedes-Benz Sprinter 416 CDI Furgón 2022 (Ref. #12) ya fue vendida. ¿Tienen algo similar?",
    );
    expect(m.cuerpoMail).toContain("Mis datos de contacto:");
  });
});

describe("mensajeFormulario", () => {
  const base = {
    nombre: "  Ñato ",
    apellido: " Pérez ",
    email: " nato@correo.com ",
    telefono: " 381 555-1234 ",
    motivo: "Financiación" as const,
    mensaje: "¿Toman usados en parte de pago?\n¡Gracias!  ",
  };

  it("incluye motivo, nombre y apellido, email, teléfono y el mensaje, sin espacios de más", () => {
    const m = mensajeFormulario(base, a(10));
    expect(m.texto).toContain("Motivo: Financiación");
    expect(m.texto).toContain("Nombre: Ñato Pérez");
    expect(m.texto).toContain("Email: nato@correo.com");
    expect(m.texto).toContain("Teléfono: 381 555-1234");
    expect(m.texto.endsWith("¿Toman usados en parte de pago?\n¡Gracias!")).toBe(true);
    expect(m.asunto).toBe("Financiación - Ñato Pérez (web Rolcar Usados)");
    // Los datos ya están completos: no se vuelven a pedir.
    expect(m.cuerpoMail).not.toContain("Mis datos de contacto:");
  });

  it("sin teléfono no deja la línea vacía", () => {
    const m = mensajeFormulario({ ...base, telefono: "  " }, a(10));
    expect(m.texto).not.toContain("Teléfono");
  });
});

describe("mensajeConsultaSucursal", () => {
  it("nombra la sucursal y su localidad", () => {
    const m = mensajeConsultaSucursal({ nombre: "Rolcar Salta", localidad: "Salta" }, a(10));
    expect(m.texto).toBe(
      "Buen día. Escribo desde la web de Rolcar Usados. Quisiera hacer una consulta en la sucursal Rolcar Salta (Salta).",
    );
    expect(m.asunto).toBe("Consulta para Rolcar Salta (Salta)");
    expect(m.cuerpoMail).toContain("Mis datos de contacto:");
  });
});
