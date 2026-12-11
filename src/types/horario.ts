export type DiaSemana = "lunes" | "martes" | "miercoles" | "jueves" | "viernes" | "sabado" | "domingo";

/** Horario de un día, en hora de Tucumán. Desde `abre` (incluida) hasta `cierra` (excluida). */
export interface FranjaHoraria {
  /** "HH:MM" */
  abre: string;
  /** "HH:MM" */
  cierra: string;
}

/** Horario de cada día de la semana; `null` = cerrado ese día. */
export type HorarioSemanal = Record<DiaSemana, FranjaHoraria | null>;
