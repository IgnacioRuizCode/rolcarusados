import { useEffect, useState } from "react";
import { MARCA } from "../config/marca";
import type { HorarioSemanal } from "../types/horario";
import { estaAbierto } from "../utils/horario";
import "./IndicadorHorario.css";

/** Cada cuánto se recalcula, por si la página queda abierta al pasar la hora de apertura o cierre. */
const INTERVALO_MS = 60_000;

interface Props {
  /** Por defecto, el horario general de config/marca.ts. */
  horario?: HorarioSemanal;
  textoAbierto?: string;
  textoCerrado?: string;
}

/**
 * "Abierto ahora" / "Fuera del horario de atención", con la hora de Tucumán.
 * Es independiente: para quitarlo alcanza con borrar <IndicadorHorario /> de donde se usa.
 */
export default function IndicadorHorario({
  horario = MARCA.horarioAtencion.semana,
  textoAbierto = "Abierto ahora",
  textoCerrado = "Fuera del horario de atención",
}: Props) {
  const [ahora, setAhora] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setAhora(new Date()), INTERVALO_MS);
    return () => window.clearInterval(id);
  }, []);

  const abierto = estaAbierto(horario, ahora);

  return (
    <p className={`indicador-horario${abierto ? " indicador-horario--abierto" : ""}`}>
      <span className="indicador-horario__punto" aria-hidden="true" />
      {abierto ? textoAbierto : textoCerrado}
    </p>
  );
}
