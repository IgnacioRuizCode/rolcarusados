import type { Vehiculo } from "../types/vehiculo";

/** "Mercedes-Benz Sprinter 416 CDI Furgón 3665 TN 2022" */
export function nombreCompleto(v: Vehiculo): string {
  return [v.marca, v.modelo, v.version, v.anio].filter(Boolean).join(" ");
}

export function mensajeWhatsapp(v: Vehiculo, urlPublicacion: string): string {
  return `Hola, quiero consultar por el ${nombreCompleto(v)} publicado en Rolcar Usados: ${urlPublicacion}`;
}

export function asuntoMail(v: Vehiculo): string {
  return `Consulta por ${v.marca} ${v.modelo} ${v.anio}`;
}

export function cuerpoMail(v: Vehiculo, urlPublicacion: string): string {
  return [
    "Hola,",
    "",
    `Quiero recibir más información sobre el ${nombreCompleto(v)}.`,
    `Publicación: ${urlPublicacion}`,
    "",
    "Gracias.",
  ].join("\n");
}

/** Link wa.me con el mensaje codificado. `numero`: solo dígitos, formato internacional. */
export function linkWhatsapp(numero: string, mensaje: string): string {
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;
}

/** mailto con asunto y cuerpo codificados (espacios como %20, no como +). */
export function linkMailto(email: string, asunto: string, cuerpo: string): string {
  return `mailto:${email}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;
}

export interface DatosSimulacion {
  plan: string;
  tna: number;
  moneda: string;
  anticipo: string;
  plazoMeses: number;
  cuota: string;
}

/** Mensaje de consulta por financiación con la simulación elegida (montos ya formateados). */
export function mensajeFinanciacion(nombreVehiculo: string, urlPublicacion: string, s: DatosSimulacion): string {
  const tna = s.tna.toLocaleString("es-AR");
  return [
    `Hola, quiero consultar por la financiación del ${nombreVehiculo} publicado en Rolcar Usados: ${urlPublicacion}`,
    "",
    `Simulé: ${s.plan} (TNA ${tna} %), anticipo de ${s.moneda} ${s.anticipo} y ${s.plazoMeses} cuotas de ${s.moneda} ${s.cuota}.`,
    "¿Me pasan las condiciones reales?",
  ].join("\n");
}
