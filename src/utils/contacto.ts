/**
 * Arma los links de WhatsApp y mail. Es el único lugar del sitio que lo hace.
 *
 * Devuelven `undefined` cuando falta el dato de contacto (variable de entorno vacía
 * o inválida): el componente no muestra el botón en vez de generar un link roto.
 */
import {
  emailConfigurado,
  normalizarNumeroWhatsApp,
  numeroWhatsAppConfigurado,
  urlSitio,
} from "../config/contacto";

/** Se suma al aria-label de los links que abren otra pestaña. */
const AVISO_NUEVA_PESTANA = " (se abre en una pestaña nueva)";

/** El link abre otra pestaña: solo los https (wa.me, Gmail). Un `mailto:` nunca. */
export function abreNuevaPestana(href: string): boolean {
  return href.startsWith("https://");
}

/**
 * Atributos para un link de contacto. Los `mailto:` no llevan `target`: con
 * target="_blank" Chrome abre una pestaña vacía (negra si el manejador de mail es Gmail).
 */
export function atributosLink(href: string): { href: string; target?: "_blank"; rel?: string } {
  return abreNuevaPestana(href) ? { href, target: "_blank", rel: "noopener noreferrer" } : { href };
}

/** aria-label con el aviso de pestaña nueva solo cuando corresponde. */
export function etiquetaLink(texto: string, href: string): string {
  return abreNuevaPestana(href) ? `${texto}${AVISO_NUEVA_PESTANA}` : texto;
}

const avisados = new Set<string>();

/** Avisa una sola vez por variable, y solo en desarrollo. */
function avisarFaltante(variable: string) {
  if (!import.meta.env.DEV || avisados.has(variable)) return;
  avisados.add(variable);
  console.warn(`Falta o es inválida ${variable} en .env (ver .env.example): no se muestran los botones que la usan.`);
}

/**
 * https://wa.me/<número>?text=<mensaje>
 *
 * @param numero Opcional, para otra sucursal. Por defecto, VITE_WHATSAPP_NUMBER.
 *               Se aceptan espacios, guiones o "+": quedan solo los dígitos.
 */
export function linkWhatsApp(mensaje: string, numero?: string): string | undefined {
  const destino = numero === undefined ? numeroWhatsAppConfigurado() : normalizarNumeroWhatsApp(numero);
  if (!destino) {
    avisarFaltante(numero === undefined ? "VITE_WHATSAPP_NUMBER" : `el número de WhatsApp "${numero}"`);
    return undefined;
  }
  return `https://wa.me/${destino}?text=${encodeURIComponent(mensaje)}`;
}

/**
 * Largo máximo de los links de mail. Algunos navegadores y programas de mail
 * cortan o ignoran URLs más largas (sobre todo en Windows y en Android).
 */
export const LARGO_MAXIMO_LINK_MAIL = 1800;

/** El asunto nunca debería ser largo; si lo es (nombre enorme en el formulario), se corta. */
const LARGO_MAXIMO_ASUNTO = 120;

const MARCA_RECORTE = "\n[…]";

/**
 * Codifica para un `mailto:`. No usa URLSearchParams porque pasa los espacios a "+"
 * y los programas de mail los muestran literales. Los saltos de línea quedan como
 * %0D%0A (CRLF), que es lo que pide el estándar de mailto.
 */
function codificarMailto(texto: string): string {
  return encodeURIComponent(texto.replace(/\r\n|\r|\n/g, "\r\n"));
}

/** Corta un texto a `n` caracteres sin partir emojis ni letras con tilde compuesta. */
function cortar(texto: string, n: number): string {
  return Array.from(texto).slice(0, n).join("");
}

/**
 * Recorta el cuerpo desde el final hasta que el link entre en `maximo`.
 * Las plantillas (utils/mensajes.ts) ponen primero lo importante (vehículo,
 * precio y link a la publicación), así que eso es lo último que se pierde.
 * Corta en un salto de línea o espacio para no dejar palabras por la mitad.
 */
export function recortarCuerpo(
  cuerpo: string,
  presupuesto: number,
  codificar: (texto: string) => string,
): string {
  if (codificar(cuerpo).length <= presupuesto) return cuerpo;

  const caracteres = Array.from(cuerpo).length;
  let entra = 0;
  let noEntra = caracteres;
  // Búsqueda binaria del largo más grande que, codificado, entra en el presupuesto.
  while (noEntra - entra > 1) {
    const medio = Math.floor((entra + noEntra) / 2);
    if (codificar(cortar(cuerpo, medio) + MARCA_RECORTE).length <= presupuesto) entra = medio;
    else noEntra = medio;
  }

  const recortado = cortar(cuerpo, entra);
  const ultimoCorte = Math.max(recortado.lastIndexOf("\n"), recortado.lastIndexOf(" "));
  const limpio = ultimoCorte > recortado.length * 0.6 ? recortado.slice(0, ultimoCorte) : recortado;
  return limpio.trimEnd() + MARCA_RECORTE;
}

/** Arma `prefijo + asunto + cuerpo` sin pasarse de LARGO_MAXIMO_LINK_MAIL. */
function armarLinkMail(
  base: string,
  campoAsunto: string,
  campoCuerpo: string,
  asunto: string,
  cuerpo: string,
  codificar: (texto: string) => string,
): string {
  const asuntoCorto =
    Array.from(asunto).length > LARGO_MAXIMO_ASUNTO ? `${cortar(asunto, LARGO_MAXIMO_ASUNTO - 1)}…` : asunto;
  const inicio = `${base}${campoAsunto}=${codificar(asuntoCorto)}&${campoCuerpo}=`;
  const cuerpoFinal = recortarCuerpo(cuerpo, LARGO_MAXIMO_LINK_MAIL - inicio.length, codificar);
  return inicio + codificar(cuerpoFinal);
}

function emailDestino(): string | undefined {
  const destino = emailConfigurado();
  if (!destino) avisarFaltante("VITE_CONTACT_EMAIL");
  return destino;
}

/** mailto:<VITE_CONTACT_EMAIL>?subject=…&body=… (como mucho LARGO_MAXIMO_LINK_MAIL caracteres). */
export function linkMail(asunto: string, cuerpo: string): string | undefined {
  const destino = emailDestino();
  if (!destino) return undefined;
  return armarLinkMail(`mailto:${destino}?`, "subject", "body", asunto, cuerpo, codificarMailto);
}

/**
 * Redacción de Gmail en la web, para quien no tiene un programa de mail configurado:
 * https://mail.google.com/mail/?view=cm&fs=1&to=…&su=…&body=…
 */
export function linkGmail(asunto: string, cuerpo: string): string | undefined {
  const destino = emailDestino();
  if (!destino) return undefined;
  const base = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(destino)}&`;
  return armarLinkMail(base, "su", "body", asunto, cuerpo, encodeURIComponent);
}

/**
 * Redacción de Outlook en la web (cuentas personales: Hotmail, Outlook.com):
 * https://outlook.live.com/mail/0/deeplink/compose?to=…&subject=…&body=…
 */
export function linkOutlook(asunto: string, cuerpo: string): string | undefined {
  const destino = emailDestino();
  if (!destino) return undefined;
  const base = `https://outlook.live.com/mail/0/deeplink/compose?to=${encodeURIComponent(destino)}&`;
  return armarLinkMail(base, "subject", "body", asunto, cuerpo, encodeURIComponent);
}

/** Un número nacional argentino tiene 10 dígitos: código de área sin el 0 + número. */
const DIGITOS_NACIONAL = 10;

/**
 * Link para llamar desde el celular, en formato internacional:
 * "0381 410-6650" → "tel:+543814106650" (sin el 0 del código de área).
 * También acepta números que ya vienen con +54. Si no es válido, `undefined`.
 */
export function linkTelefono(telefono: string): string | undefined {
  let digitos = telefono.replace(/\D/g, "");
  if (telefono.trim().startsWith("+")) {
    if (!digitos.startsWith("54")) return undefined;
    digitos = digitos.slice(2);
  } else if (digitos.startsWith("0")) {
    digitos = digitos.slice(1);
  }
  return digitos.length === DIGITOS_NACIONAL ? `tel:+54${digitos}` : undefined;
}

/** Indicaciones para llegar en Google Maps, desde donde esté la persona. */
export function linkComoLlegar(lat: number, lng: number): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
}

/** Link absoluto a la ficha de un vehículo, para incluir en los mensajes. */
export function linkPublicacion(id: number): string {
  return `${urlSitio()}/vehiculo/${id}`;
}
