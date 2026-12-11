import { describe, expect, it } from "vitest";
import type { HorarioSemanal } from "../types/horario";
import { agruparHorario, estaAbierto } from "./horario";
import { _datosOriginales } from "../services/sucursalesService";

// Fechas fijas en hora de Tucumán (UTC−3, sin horario de verano).
// 2026-12-07 es lunes, 2026-12-11 viernes y 2026-12-12 sábado.
const tucuman = (iso: string) => new Date(`${iso}-03:00`);

describe("estaAbierto con el horario general (lunes a viernes de 8:30 a 17:30)", () => {
  it("lunes a las 8:30 está abierto", () => {
    expect(estaAbierto(undefined, tucuman("2026-12-07T08:30:00"))).toBe(true);
  });

  it("lunes a las 8:29 está cerrado", () => {
    expect(estaAbierto(undefined, tucuman("2026-12-07T08:29:00"))).toBe(false);
  });

  it("viernes a las 17:29 está abierto", () => {
    expect(estaAbierto(undefined, tucuman("2026-12-11T17:29:00"))).toBe(true);
  });

  it("viernes a las 17:30 está cerrado", () => {
    expect(estaAbierto(undefined, tucuman("2026-12-11T17:30:00"))).toBe(false);
  });

  it("sábado está cerrado, aunque sea en horario de oficina", () => {
    expect(estaAbierto(undefined, tucuman("2026-12-12T11:00:00"))).toBe(false);
  });

  it("usa la hora de Tucumán y no la del dispositivo", () => {
    // 11:30 UTC del lunes = 08:30 en Tucumán.
    expect(estaAbierto(undefined, new Date("2026-12-07T11:30:00Z"))).toBe(true);
    // 21:00 UTC del viernes = 18:00 en Tucumán, aunque en Europa ya sea sábado.
    expect(estaAbierto(undefined, new Date("2026-12-11T21:00:00Z"))).toBe(false);
  });
});

describe("estaAbierto por sucursal", () => {
  const SABADO_A_LA_MANANA: HorarioSemanal = {
    lunes: { abre: "09:00", cierra: "18:00" },
    martes: { abre: "09:00", cierra: "18:00" },
    miercoles: { abre: "09:00", cierra: "18:00" },
    jueves: { abre: "09:00", cierra: "18:00" },
    viernes: { abre: "09:00", cierra: "18:00" },
    sabado: { abre: "09:00", cierra: "13:00" },
    domingo: null,
  };

  it("cada sucursal usa su propio horario", () => {
    const sabado11 = tucuman("2026-12-12T11:00:00");
    expect(estaAbierto(SABADO_A_LA_MANANA, sabado11)).toBe(true);
    expect(estaAbierto(SABADO_A_LA_MANANA, tucuman("2026-12-12T13:00:00"))).toBe(false);
    // Con el mismo horario general, a las 8:45 del lunes una abre y la otra no.
    expect(estaAbierto(SABADO_A_LA_MANANA, tucuman("2026-12-07T08:45:00"))).toBe(false);
    expect(estaAbierto(undefined, tucuman("2026-12-07T08:45:00"))).toBe(true);
  });

  it.each(_datosOriginales.map((s) => [s.nombre, s.horario] as const))(
    "%s: abre lunes 8:30, cierra viernes 17:30 y no abre el fin de semana",
    (_, horario) => {
      expect(estaAbierto(horario, tucuman("2026-12-07T08:30:00"))).toBe(true);
      expect(estaAbierto(horario, tucuman("2026-12-11T17:30:00"))).toBe(false);
      expect(estaAbierto(horario, tucuman("2026-12-12T10:00:00"))).toBe(false);
      expect(estaAbierto(horario, tucuman("2026-12-13T10:00:00"))).toBe(false);
    },
  );
});

describe("agruparHorario", () => {
  it("agrupa los días consecutivos con el mismo horario", () => {
    expect(agruparHorario(_datosOriginales[0].horario)).toBe(
      "Lunes a viernes 8:30 a 17:30 · Sábado y domingo cerrado",
    );
  });

  it("separa días sueltos y dos días seguidos", () => {
    const horario: HorarioSemanal = {
      lunes: { abre: "09:00", cierra: "18:00" },
      martes: { abre: "09:00", cierra: "18:00" },
      miercoles: null,
      jueves: { abre: "09:00", cierra: "18:00" },
      viernes: { abre: "09:00", cierra: "18:00" },
      sabado: { abre: "09:00", cierra: "13:00" },
      domingo: null,
    };
    expect(agruparHorario(horario)).toBe(
      "Lunes y martes 9:00 a 18:00 · Miércoles cerrado · Jueves y viernes 9:00 a 18:00 · Sábado 9:00 a 13:00 · Domingo cerrado",
    );
  });
});
