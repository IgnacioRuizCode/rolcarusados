/**
 * Plantillas de los mensajes que el cliente manda por WhatsApp o mail.
 * Funciones puras: reciben todo lo que necesitan (incluida la hora, para el saludo).
 *
 * Cada plantilla devuelve el texto de WhatsApp y el asunto y cuerpo del mail.
 * El cuerpo del mail termina con los datos de contacto para que la persona los complete.
 */
import type { Vehiculo } from "../types/vehiculo";
import { formatearKm, formatearPrecio } from "./formato";

export interface Mensaje {
  /** Texto para WhatsApp. */
  texto: string;
  asunto: string;
  cuerpoMail: string;
}

/** Saludo según la hora del dispositivo. */
export function saludo(ahora: Date = new Date()): string {
  const hora = ahora.getHours();
  if (hora >= 5 && hora < 13) return "Buen día";
  if (hora >= 13 && hora < 20) return "Buenas tardes";
  return "Buenas noches";
}

/** "Mercedes-Benz Sprinter 416 CDI Furgón" (sin año). */
export function nombreVehiculo(v: Vehiculo): string {
  return [v.marca, v.modelo, v.version].filter(Boolean).join(" ");
}

/** "Mercedes-Benz Sprinter 416 CDI Furgón 2022" */
export function nombreCompleto(v: Vehiculo): string {
  return `${nombreVehiculo(v)} ${v.anio}`;
}

const referencia = (v: Vehiculo) => `Ref. #${v.id}`;

/** "Mercedes-Benz Sprinter (2022) - Ref. #12" */
const resumenAsunto = (v: Vehiculo) => `${v.marca} ${v.modelo} (${v.anio}) - ${referencia(v)}`;

const PIE_DATOS_CONTACTO = ["Mis datos de contacto:", "Nombre: ", "Teléfono: "].join("\n");

const lineas = (...partes: string[]) => partes.join("\n");

function conDatosDeContacto(texto: string): string {
  return lineas(texto, "", PIE_DATOS_CONTACTO);
}

/** Bloque con los datos de la unidad, igual en todas las consultas por un vehículo. */
function fichaVehiculo(v: Vehiculo, urlPublicacion: string): string {
  return lineas(
    nombreVehiculo(v),
    `Año ${v.anio} · ${formatearKm(v.km)} · ${v.provincia}`,
    `Precio: ${formatearPrecio(v.precio, v.moneda)}`,
    referencia(v),
    urlPublicacion,
  );
}

/** a. Consulta por un vehículo publicado. */
export function mensajeConsultaVehiculo(v: Vehiculo, urlPublicacion: string, ahora?: Date): Mensaje {
  const texto = lineas(
    `${saludo(ahora)}. Me interesa esta unidad que vi en la web de Rolcar Usados:`,
    "",
    fichaVehiculo(v, urlPublicacion),
    "",
    "¿Sigue disponible? ¿Me pueden dar más información?",
  );
  return {
    texto,
    asunto: `Consulta por ${resumenAsunto(v)}`,
    cuerpoMail: conDatosDeContacto(texto),
  };
}

export interface SimulacionElegida {
  plan: string;
  /** Tasa nominal anual en porcentaje (45 = 45 %). */
  tna: number;
  anticipo: number;
  /** Porcentaje del precio, ya redondeado. */
  anticipoPct: number;
  plazoMeses: number;
  cuota: number;
}

/** b. Consulta por la financiación simulada de un vehículo. */
export function mensajeConsultaFinanciacion(
  v: Vehiculo,
  urlPublicacion: string,
  s: SimulacionElegida,
  ahora?: Date,
): Mensaje {
  const dinero = (n: number) => formatearPrecio(n, v.moneda);
  const texto = lineas(
    `${saludo(ahora)}. Quisiera consultar por la financiación de esta unidad que vi en la web de Rolcar Usados:`,
    "",
    fichaVehiculo(v, urlPublicacion),
    "",
    "Lo que simulé:",
    `Plan: ${s.plan} (TNA ${s.tna.toLocaleString("es-AR")} %)`,
    `Anticipo: ${dinero(s.anticipo)} (${s.anticipoPct} %)`,
    `Plazo: ${s.plazoMeses} meses`,
    `Cuota: ${dinero(s.cuota)}`,
    "(Simulación sin valor contractual)",
    "",
    "¿Me pueden pasar las condiciones reales?",
  );
  return {
    texto,
    asunto: `Consulta por financiación: ${resumenAsunto(v)}`,
    cuerpoMail: conDatosDeContacto(texto),
  };
}

/** c. Consulta general (botón flotante, Nosotros). */
export function mensajeConsultaGeneral(ahora?: Date): Mensaje {
  const texto = `${saludo(ahora)}. Escribo desde la web de Rolcar Usados. Quisiera hacer una consulta.`;
  return {
    texto,
    asunto: "Consulta desde la web de Rolcar Usados",
    cuerpoMail: conDatosDeContacto(texto),
  };
}

/** d. La unidad ya se vendió: pregunta por otras parecidas. */
export function mensajeUnidadVendida(v: Vehiculo, urlPublicacion: string, ahora?: Date): Mensaje {
  const texto = lineas(
    `${saludo(ahora)}. Vi en la web que la unidad ${nombreCompleto(v)} (${referencia(v)}) ya fue vendida. ¿Tienen algo similar?`,
    urlPublicacion,
  );
  return {
    texto,
    asunto: `Unidades similares a ${resumenAsunto(v)}`,
    cuerpoMail: conDatosDeContacto(texto),
  };
}

export interface DatosFormulario {
  nombre: string;
  telefono: string;
  mensaje: string;
}

/** e. Formulario de Contacto: la persona ya escribió sus datos. */
export function mensajeFormulario(datos: DatosFormulario, ahora?: Date): Mensaje {
  const nombre = datos.nombre.trim();
  const telefono = datos.telefono.trim();
  const texto = lineas(
    `${saludo(ahora)}. Escribo desde el formulario de contacto de la web de Rolcar Usados.`,
    "",
    // Los datos van antes del mensaje: si el mail es muy largo se recorta el final.
    `Nombre: ${nombre}`,
    `Teléfono: ${telefono}`,
    "",
    datos.mensaje.trim(),
  );
  return {
    texto,
    asunto: `Consulta de ${nombre} desde la web de Rolcar Usados`,
    cuerpoMail: texto,
  };
}
