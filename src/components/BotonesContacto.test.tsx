import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import BotonesContacto from "./BotonesContacto";
import BarraContacto from "./BarraContacto";
import { mensajeConsultaGeneral } from "../utils/mensajes";

// Simula celular (pointer: coarse) o escritorio sin depender de un navegador.
const pantalla = vi.hoisted(() => ({ tactil: false }));
vi.mock("../hooks/useMediaQuery", () => ({
  useMediaQuery: (consulta: string) => consulta === "(pointer: coarse)" && pantalla.tactil,
}));

beforeEach(() => {
  vi.stubEnv("VITE_WHATSAPP_NUMBER", "5493815551234");
  vi.stubEnv("VITE_CONTACT_EMAIL", "usados@rolcar.com.ar");
});

afterEach(() => {
  vi.unstubAllEnvs();
  pantalla.tactil = false;
});

/** Cada <a> renderizado, con sus atributos. */
function links(html: string) {
  return [...html.matchAll(/<a\b([^>]*)>/g)].map(([, attrs]) => ({
    href: attrs.match(/href="([^"]*)"/)?.[1] ?? "",
    target: attrs.match(/target="([^"]*)"/)?.[1],
    rel: attrs.match(/rel="([^"]*)"/)?.[1],
  }));
}

const mensaje = mensajeConsultaGeneral();

describe.each([
  ["BotonesContacto", () => renderToStaticMarkup(<BotonesContacto mensaje={mensaje} />)],
  ["BarraContacto", () => renderToStaticMarkup(<BarraContacto mensaje={mensaje} contexto="por la web" />)],
])("%s", (_, render) => {
  it.each([true, false])("con pantalla táctil = %s, mailto sin target y https con noopener", (tactil) => {
    pantalla.tactil = tactil;
    const encontrados = links(render());
    expect(encontrados.length).toBeGreaterThan(0);
    for (const link of encontrados) {
      if (link.href.startsWith("mailto:")) {
        expect(link.target).toBeUndefined();
        expect(link.rel).toBeUndefined();
      } else {
        expect(link.href.startsWith("https://")).toBe(true);
        expect(link.target).toBe("_blank");
        expect(link.rel).toBe("noopener noreferrer");
      }
    }
  });

  it("el botón de WhatsApp usa el logo (no el ícono genérico)", () => {
    expect(render()).toContain('fill="currentColor"');
  });
});

describe("botón de mail", () => {
  it("en celulares y tablets es un mailto directo", () => {
    pantalla.tactil = true;
    const html = renderToStaticMarkup(<BotonesContacto mensaje={mensaje} />);
    expect(links(html).some((l) => l.href.startsWith("mailto:usados@rolcar.com.ar?"))).toBe(true);
    expect(html).not.toContain("aria-expanded");
  });

  it("en escritorio es un botón que despliega el menú (cerrado al principio)", () => {
    const html = renderToStaticMarkup(<BotonesContacto mensaje={mensaje} />);
    expect(html).toMatch(/<button[^>]*aria-expanded="false"[^>]*aria-controls="[^"]+"/);
    expect(links(html).some((l) => l.href.startsWith("mailto:"))).toBe(false);
  });

  it("muestra la dirección y un botón de copiar con aria-label", () => {
    const html = renderToStaticMarkup(<BotonesContacto mensaje={mensaje} />);
    expect(html).toContain(">usados@rolcar.com.ar<");
    expect(html).toContain('aria-label="Copiar la dirección de mail usados@rolcar.com.ar"');
  });
});
