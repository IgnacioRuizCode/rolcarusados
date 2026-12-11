/**
 * Única fuente de datos de sucursales, igual que vehiculosService.
 * Hoy lee un JSON local; cuando haya base de datos solo cambia este archivo.
 */
import datos from "../data/sucursales.json";
import type { HorarioSemanal } from "../types/horario";
import type { Sucursal } from "../types/sucursal";
import { linkTelefono } from "../utils/contacto";
import { DIAS_SEMANA, esHoraValida } from "../utils/horario";
import { clave } from "./vehiculosService";

/** Recuadro que contiene a la Argentina continental (con margen), para validar coordenadas. */
export const LIMITES_ARGENTINA = { latMin: -55.1, latMax: -21.7, lngMin: -73.6, lngMax: -53.6 } as const;

const CAMPOS_TEXTO = ["id", "nombre", "localidad", "provincia", "direccion", "telefono", "urlMapa"] as const;

function erroresHorario(horario: HorarioSemanal | undefined): string[] {
  if (!horario || typeof horario !== "object") return ["falta el horario"];
  return DIAS_SEMANA.flatMap((dia) => {
    if (!(dia in horario)) return [`falta el horario del ${dia}`];
    const franja = horario[dia];
    if (franja === null) return [];
    if (!esHoraValida(franja.abre) || !esHoraValida(franja.cierra)) return [`hora inválida el ${dia}`];
    if (franja.abre >= franja.cierra) return [`el ${dia} cierra antes de abrir`];
    return [];
  });
}

/** Lista de problemas de una sucursal; vacía si está bien. */
export function validarSucursal(s: Partial<Sucursal>): string[] {
  const errores: string[] = [];
  for (const campo of CAMPOS_TEXTO) {
    const valor = s[campo];
    if (typeof valor !== "string" || !valor.trim()) errores.push(`falta "${campo}"`);
  }
  const { latMin, latMax, lngMin, lngMax } = LIMITES_ARGENTINA;
  if (typeof s.lat !== "number" || s.lat < latMin || s.lat > latMax) errores.push("lat fuera de Argentina");
  if (typeof s.lng !== "number" || s.lng < lngMin || s.lng > lngMax) errores.push("lng fuera de Argentina");
  if (s.telefono && !linkTelefono(s.telefono)) errores.push("teléfono inválido");
  if (s.urlMapa && !s.urlMapa.startsWith("https://www.google.com/maps/")) errores.push("urlMapa no es de Google Maps");
  if (s.whatsapp !== undefined && s.whatsapp.replace(/\D/g, "").length < 10) errores.push("whatsapp inválido");
  errores.push(...erroresHorario(s.horario));
  return errores;
}

const todas = datos as Sucursal[];

// Una sucursal con datos rotos no se muestra (y en desarrollo se avisa).
const sucursales: Sucursal[] = todas.filter((s) => {
  const errores = validarSucursal(s);
  if (errores.length && import.meta.env.DEV) {
    console.warn(`Sucursal "${s.id}" con datos inválidos (no se muestra): ${errores.join(", ")}`);
  }
  return errores.length === 0;
});

export async function getSucursales(): Promise<Sucursal[]> {
  return sucursales;
}

export async function getSucursalPorId(id: string): Promise<Sucursal | undefined> {
  return sucursales.find((s) => s.id === id);
}

/** Sucursal de una provincia ("Tucuman" y "Tucumán" son la misma). Función pura. */
export function sucursalDeProvincia(lista: readonly Sucursal[], provincia: string): Sucursal | undefined {
  return lista.find((s) => clave(s.provincia) === clave(provincia));
}

/** Datos sin filtrar, solo para los tests de validación. */
export const _datosOriginales: readonly Sucursal[] = todas;
