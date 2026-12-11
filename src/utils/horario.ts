/**
 * Horarios de atención: "Abierto ahora" y el texto agrupado por días.
 * Siempre en hora de Tucumán, aunque el dispositivo esté en otra zona horaria.
 */
import { MARCA } from "../config/marca";
import type { DiaSemana, FranjaHoraria, HorarioSemanal } from "../types/horario";

/** Días en orden, de lunes a domingo. */
export const DIAS_SEMANA: readonly DiaSemana[] = [
  "lunes",
  "martes",
  "miercoles",
  "jueves",
  "viernes",
  "sabado",
  "domingo",
];

const NOMBRE_DIA: Record<DiaSemana, string> = {
  lunes: "lunes",
  martes: "martes",
  miercoles: "miércoles",
  jueves: "jueves",
  viernes: "viernes",
  sabado: "sábado",
  domingo: "domingo",
};

/** Intl devuelve "Mon", "Tue"…: índice en DIAS_SEMANA. */
const INDICE_DIA: Record<string, number> = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 };

const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;

export function esHoraValida(hhmm: string): boolean {
  return HHMM.test(hhmm);
}

const aMinutos = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

/** Día de la semana y minutos desde medianoche de `fecha` en la zona dada. */
function enZona(fecha: Date, zonaHoraria: string): { dia: DiaSemana | undefined; minutos: number } {
  const partes = new Intl.DateTimeFormat("en-US", {
    timeZone: zonaHoraria,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(fecha);
  const valor = (tipo: string) => partes.find((p) => p.type === tipo)?.value ?? "";
  return {
    dia: DIAS_SEMANA[INDICE_DIA[valor("weekday")]],
    minutos: Number(valor("hour")) * 60 + Number(valor("minute")),
  };
}

/**
 * ¿Está abierto en `fecha`? La apertura cuenta como abierto y el cierre como
 * cerrado (a las 17:30 de un horario hasta las 17:30 ya figura cerrado).
 */
export function estaAbierto(
  horario: HorarioSemanal = MARCA.horarioAtencion.semana,
  fecha: Date = new Date(),
  zonaHoraria: string = MARCA.zonaHoraria,
): boolean {
  const { dia, minutos } = enZona(fecha, zonaHoraria);
  const franja = dia ? horario[dia] : null;
  return Boolean(franja && minutos >= aMinutos(franja.abre) && minutos < aMinutos(franja.cierra));
}

/** "08:30" → "8:30" */
const hora = (hhmm: string) => hhmm.replace(/^0(\d)/, "$1");

const mismaFranja = (a: FranjaHoraria | null, b: FranjaHoraria | null) =>
  a === b || (a !== null && b !== null && a.abre === b.abre && a.cierra === b.cierra);

/** "Lunes a viernes", "Sábado y domingo", "Miércoles". */
function rangoDias(desde: number, hasta: number): string {
  const primero = NOMBRE_DIA[DIAS_SEMANA[desde]];
  const ultimo = NOMBRE_DIA[DIAS_SEMANA[hasta]];
  const texto =
    desde === hasta ? primero : hasta === desde + 1 ? `${primero} y ${ultimo}` : `${primero} a ${ultimo}`;
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

/**
 * Agrupa los días consecutivos con el mismo horario:
 * "Lunes a viernes 8:30 a 17:30 · Sábado y domingo cerrado".
 */
export function agruparHorario(horario: HorarioSemanal): string {
  const grupos: string[] = [];
  let inicio = 0;
  for (let i = 1; i <= DIAS_SEMANA.length; i++) {
    const termina =
      i === DIAS_SEMANA.length || !mismaFranja(horario[DIAS_SEMANA[i]], horario[DIAS_SEMANA[inicio]]);
    if (!termina) continue;
    const franja = horario[DIAS_SEMANA[inicio]];
    const dias = rangoDias(inicio, i - 1);
    grupos.push(franja ? `${dias} ${hora(franja.abre)} a ${hora(franja.cierra)}` : `${dias} cerrado`);
    inicio = i;
  }
  return grupos.join(" · ");
}
