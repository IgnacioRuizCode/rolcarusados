import { describe, expect, it } from "vitest";
import {
  _datosOriginales,
  getSucursales,
  LIMITES_ARGENTINA,
  sucursalDeProvincia,
  validarSucursal,
} from "./sucursalesService";

describe("datos de sucursales", () => {
  it("son las cuatro sucursales y ninguna se descarta por datos inválidos", async () => {
    expect(_datosOriginales).toHaveLength(4);
    expect(await getSucursales()).toHaveLength(4);
  });

  it.each(_datosOriginales.map((s) => [s.id, s] as const))("%s tiene todos los datos bien", (_, sucursal) => {
    expect(validarSucursal(sucursal)).toEqual([]);
  });

  it("lat y lng están dentro de Argentina", () => {
    const { latMin, latMax, lngMin, lngMax } = LIMITES_ARGENTINA;
    for (const s of _datosOriginales) {
      expect(s.lat).toBeGreaterThanOrEqual(latMin);
      expect(s.lat).toBeLessThanOrEqual(latMax);
      expect(s.lng).toBeGreaterThanOrEqual(lngMin);
      expect(s.lng).toBeLessThanOrEqual(lngMax);
    }
  });

  it("los ids no se repiten", () => {
    const ids = _datosOriginales.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("no tienen el WhatsApp general escrito en el JSON", () => {
    for (const s of _datosOriginales) expect(s.whatsapp).toBeUndefined();
  });
});

describe("validarSucursal", () => {
  const valida = _datosOriginales[0];

  it("detecta campos obligatorios vacíos", () => {
    expect(validarSucursal({ ...valida, nombre: "  " })).toContain('falta "nombre"');
    const sinDireccion: Partial<typeof valida> = { ...valida };
    delete sinDireccion.direccion;
    expect(validarSucursal(sinDireccion)).toContain('falta "direccion"');
  });

  it("detecta coordenadas fuera de Argentina (por ejemplo, lat y lng invertidas)", () => {
    const errores = validarSucursal({ ...valida, lat: valida.lng, lng: valida.lat });
    expect(errores).toContain("lat fuera de Argentina");
    expect(errores).toContain("lng fuera de Argentina");
  });

  it("detecta horarios mal cargados", () => {
    expect(validarSucursal({ ...valida, horario: { ...valida.horario, lunes: { abre: "18:00", cierra: "09:00" } } }))
      .toContain("el lunes cierra antes de abrir");
    expect(validarSucursal({ ...valida, horario: { ...valida.horario, martes: { abre: "8:30", cierra: "17:30" } } }))
      .toContain("hora inválida el martes");
  });
});

describe("sucursalDeProvincia", () => {
  it("encuentra la sucursal aunque la provincia venga sin tilde", () => {
    expect(sucursalDeProvincia(_datosOriginales, "Tucuman")?.id).toBe("tucuman");
    expect(sucursalDeProvincia(_datosOriginales, "SANTIAGO DEL ESTERO")?.id).toBe("santiago");
    expect(sucursalDeProvincia(_datosOriginales, "Córdoba")).toBeUndefined();
  });
});
