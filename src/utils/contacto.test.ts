import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  atributosLink,
  LARGO_MAXIMO_LINK_MAIL,
  linkGmail,
  linkMail,
  linkOutlook,
  linkPublicacion,
  linkTelefono,
  linkWhatsApp,
} from "./contacto";
import { mensajeConsultaFinanciacion, mensajeFormulario } from "./mensajes";
import type { Vehiculo } from "../types/vehiculo";

const TEXTO_RARO = "Camión ñandú & cía #12 al 100% ¿sí?\nSegunda línea\r\nTercera";

/** Devuelve el valor crudo (sin decodificar) de un parámetro de la URL. */
function parametroCrudo(url: string, nombre: string): string {
  const match = url.match(new RegExp(`[?&]${nombre}=([^&]*)`));
  if (!match) throw new Error(`Falta el parámetro ${nombre} en ${url}`);
  return match[1];
}

beforeEach(() => {
  vi.stubEnv("VITE_WHATSAPP_NUMBER", "+54 9 381 555-1234");
  vi.stubEnv("VITE_CONTACT_EMAIL", "usados@rolcar.com.ar");
  vi.stubEnv("VITE_SITE_URL", "https://usados.rolcar.com.ar/");
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("linkWhatsApp", () => {
  it("deja solo los dígitos del número de la variable de entorno", () => {
    const url = linkWhatsApp("Hola")!;
    expect(url).toMatch(/^https:\/\/wa\.me\/\d+\?text=/);
    expect(url.startsWith("https://wa.me/5493815551234?")).toBe(true);
  });

  it("usa el número que se le pasa (otra sucursal), también limpio", () => {
    const url = linkWhatsApp("Hola", "+54 9 (3865) 44-5555")!;
    expect(url.startsWith("https://wa.me/5493865445555?")).toBe(true);
  });

  it("codifica tildes, ñ, &, #, % y saltos de línea", () => {
    const url = linkWhatsApp(TEXTO_RARO)!;
    const crudo = parametroCrudo(url, "text");

    expect(crudo).toContain("Cami%C3%B3n");
    expect(crudo).toContain("%C3%B1and%C3%BA");
    expect(crudo).toContain("%26");
    expect(crudo).toContain("%2312");
    expect(crudo).toContain("100%25");
    expect(crudo).toContain("%0A");
    expect(crudo).not.toMatch(/[&#\s+]/);
    // Los espacios van como %20, nunca como "+".
    expect(crudo).toContain("%20");
    expect(decodeURIComponent(crudo)).toBe(TEXTO_RARO);
  });

  it("sin número configurado no arma el link y avisa en consola", () => {
    vi.stubEnv("VITE_WHATSAPP_NUMBER", "");
    expect(linkWhatsApp("Hola")).toBeUndefined();
    expect(linkWhatsApp("Hola", "12")).toBeUndefined();
  });
});

describe("linkMail", () => {
  it("apunta al mail de la variable de entorno", () => {
    expect(linkMail("Asunto", "Cuerpo")).toMatch(/^mailto:usados@rolcar\.com\.ar\?subject=/);
  });

  it("codifica asunto y cuerpo con %20 y saltos como %0D%0A", () => {
    const url = linkMail("Consulta por Camión (2022) - Ref. #12", TEXTO_RARO)!;
    const asunto = parametroCrudo(url, "subject");
    const cuerpo = parametroCrudo(url, "body");

    expect(asunto).toBe("Consulta%20por%20Cami%C3%B3n%20(2022)%20-%20Ref.%20%2312");
    expect(cuerpo).not.toContain("+");
    expect(cuerpo).toContain("%26");
    expect(cuerpo).toContain("%25");
    expect(cuerpo).toContain("%C3%B1");
    // Todos los saltos (\n, \r\n) quedan como CRLF, sin %0A sueltos.
    expect(cuerpo.match(/%0D%0A/g)).toHaveLength(2);
    expect(cuerpo.replace(/%0D%0A/g, "")).not.toMatch(/%0A|%0D/);
    expect(decodeURIComponent(cuerpo)).toBe(TEXTO_RARO.replace(/\r?\n/g, "\r\n"));
  });

  it("sin mail válido configurado no arma el link", () => {
    vi.stubEnv("VITE_CONTACT_EMAIL", "no-es-un-mail");
    expect(linkMail("a", "b")).toBeUndefined();
  });
});

describe("atributosLink", () => {
  it("los mailto: no abren pestaña nueva", () => {
    expect(atributosLink("mailto:a@b.com?subject=x")).toEqual({ href: "mailto:a@b.com?subject=x" });
  });

  it("wa.me y https abren pestaña nueva sin exponer la página", () => {
    for (const href of ["https://wa.me/549381?text=x", "https://mail.google.com/mail/?view=cm"]) {
      expect(atributosLink(href)).toEqual({ href, target: "_blank", rel: "noopener noreferrer" });
    }
  });
});

describe("linkGmail", () => {
  it("arma la redacción de Gmail con destino, asunto y cuerpo codificados", () => {
    const url = linkGmail("Consulta por Camión - Ref. #12", TEXTO_RARO)!;
    expect(url.startsWith("https://mail.google.com/mail/?view=cm&fs=1&to=usados%40rolcar.com.ar&su=")).toBe(true);
    expect(decodeURIComponent(parametroCrudo(url, "su"))).toBe("Consulta por Camión - Ref. #12");
    expect(decodeURIComponent(parametroCrudo(url, "body"))).toBe(TEXTO_RARO);
    expect(parametroCrudo(url, "body")).not.toContain("+");
  });

  it("sin mail configurado no arma el link", () => {
    vi.stubEnv("VITE_CONTACT_EMAIL", "");
    expect(linkGmail("a", "b")).toBeUndefined();
  });
});

describe("linkOutlook", () => {
  it("arma la redacción de Outlook web con destino, asunto y cuerpo codificados", () => {
    const url = linkOutlook("Consulta por Camión - Ref. #12", TEXTO_RARO)!;
    expect(
      url.startsWith("https://outlook.live.com/mail/0/deeplink/compose?to=usados%40rolcar.com.ar&subject="),
    ).toBe(true);
    expect(decodeURIComponent(parametroCrudo(url, "subject"))).toBe("Consulta por Camión - Ref. #12");
    expect(decodeURIComponent(parametroCrudo(url, "body"))).toBe(TEXTO_RARO);
    expect(url.length).toBeLessThanOrEqual(LARGO_MAXIMO_LINK_MAIL);
  });
});

describe("largo máximo de los links de mail", () => {
  const VEHICULO: Vehiculo = {
    id: 12,
    marca: "Mercedes-Benz",
    modelo: "Sprinter",
    version: "416 CDI Furgón Techo Elevado Versión Larga Edición Especial",
    anio: 2022,
    km: 68000,
    precio: 148_500_000,
    moneda: "ARS",
    provincia: "Santiago del Estero",
    tipo: "Van",
    estado: "disponible",
    imagenes: [],
  };
  const URL_PUB = "https://usados.rolcar.com.ar/vehiculo/12";
  const financiacion = mensajeConsultaFinanciacion(VEHICULO, URL_PUB, {
    plan: "Tasa preferencial",
    tna: 29.9,
    anticipo: 59_400_000,
    anticipoPct: 40,
    plazoMeses: 36,
    cuota: 3_768_123,
  });

  it("la consulta más larga de las plantillas entra completa, sin recorte", () => {
    for (const url of [
      linkMail(financiacion.asunto, financiacion.cuerpoMail)!,
      linkGmail(financiacion.asunto, financiacion.cuerpoMail)!,
    ]) {
      expect(url.length).toBeLessThanOrEqual(LARGO_MAXIMO_LINK_MAIL);
      expect(decodeURIComponent(parametroCrudo(url, "body")).replaceAll("\r\n", "\n")).toBe(financiacion.cuerpoMail);
    }
  });

  it("si se pasa, recorta el final y conserva vehículo, precio y link", () => {
    const relleno = "Texto con tildes, eñes y ¿signos? que ocupa mucho al codificarse. ".repeat(40);
    const cuerpo = `${financiacion.cuerpoMail}\n\n${relleno}`;
    for (const url of [linkMail(financiacion.asunto, cuerpo)!, linkGmail(financiacion.asunto, cuerpo)!]) {
      expect(url.length).toBeLessThanOrEqual(LARGO_MAXIMO_LINK_MAIL);
      const texto = decodeURIComponent(parametroCrudo(url, "body"));
      expect(texto).toContain("Mercedes-Benz Sprinter");
      expect(texto).toContain("Precio: ARS 148.500.000");
      expect(texto).toContain(URL_PUB);
      expect(texto.endsWith("[…]")).toBe(true);
      expect(parametroCrudo(url, "body")).not.toMatch(/%[0-9A-F]?$/); // sin % partido al final
    }
  });

  it("en el formulario recorta el mensaje libre, no el nombre ni el teléfono", () => {
    const m = mensajeFormulario({
      nombre: "Ana",
      apellido: "Gómez",
      email: "ana@correo.com",
      telefono: "381 555 1234",
      motivo: "Otra consulta",
      mensaje: "Hola ñandú. ".repeat(300),
    });
    const url = linkMail(m.asunto, m.cuerpoMail)!;
    const texto = decodeURIComponent(parametroCrudo(url, "body"));
    expect(url.length).toBeLessThanOrEqual(LARGO_MAXIMO_LINK_MAIL);
    expect(texto).toContain("Nombre: Ana Gómez");
    expect(texto).toContain("Email: ana@correo.com");
    expect(texto).toContain("Teléfono: 381 555 1234");
    expect(texto.endsWith("[…]")).toBe(true);
  });

  it("corta un asunto exageradamente largo", () => {
    const url = linkMail("Consulta de " + "Ñ".repeat(500), "Hola")!;
    expect(decodeURIComponent(parametroCrudo(url, "subject")).length).toBeLessThanOrEqual(120);
    expect(url).toContain("&body=Hola");
  });
});

describe("linkPublicacion", () => {
  it("usa VITE_SITE_URL sin la barra final", () => {
    expect(linkPublicacion(12)).toBe("https://usados.rolcar.com.ar/vehiculo/12");
  });
});

describe("aviso en desarrollo", () => {
  it("avisa una sola vez por variable faltante", async () => {
    vi.resetModules();
    vi.stubEnv("VITE_CONTACT_EMAIL", "");
    const { linkMail: linkMailNuevo } = await import("./contacto");

    linkMailNuevo("a", "b");
    linkMailNuevo("a", "b");

    const avisos = vi.mocked(console.warn).mock.calls.filter(([m]) => String(m).includes("VITE_CONTACT_EMAIL"));
    expect(avisos).toHaveLength(1);
  });
});

describe("linkTelefono", () => {
  it.each([
    ["0381 410-6650", "tel:+543814106650"],
    ["0387 428-0022", "tel:+543874280022"],
    ["0385 518-9510", "tel:+543855189510"],
    ["0388 428-0777", "tel:+543884280777"],
    ["(0381) 4106650", "tel:+543814106650"],
    ["+54 381 410-6650", "tel:+543814106650"],
  ])("%s → %s", (telefono, esperado) => {
    expect(linkTelefono(telefono)).toBe(esperado);
  });

  it("no arma links con números incompletos o de otro país", () => {
    expect(linkTelefono("410-6650")).toBeUndefined();
    expect(linkTelefono("+1 212 555 0100")).toBeUndefined();
    expect(linkTelefono("")).toBeUndefined();
  });
});
