/**
 * Datos de contacto leídos de las variables de entorno (.env, ver .env.example).
 * Nunca se escriben números ni mails a mano en los componentes.
 *
 * Son funciones (no constantes) para leer el valor en el momento de usarlo:
 * así los tests pueden cambiar las variables con `vi.stubEnv`.
 * Si una variable falta o es inválida devuelven `undefined` y la UI no muestra ese canal.
 */

/** Mínimo de dígitos de un número internacional con código de país (54 9 381 …). */
const MIN_DIGITOS_WHATSAPP = 10;

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Deja solo los dígitos: "+54 9 381 555-1234" → "5493815551234". Inválido → `undefined`. */
export function normalizarNumeroWhatsApp(numero: string | undefined): string | undefined {
  const digitos = (numero ?? "").replace(/\D/g, "");
  return digitos.length >= MIN_DIGITOS_WHATSAPP ? digitos : undefined;
}

export function normalizarEmail(email: string | undefined): string | undefined {
  const limpio = (email ?? "").trim();
  return EMAIL_VALIDO.test(limpio) ? limpio : undefined;
}

/** Número de WhatsApp del concesionario, solo dígitos. */
export function numeroWhatsAppConfigurado(): string | undefined {
  return normalizarNumeroWhatsApp(import.meta.env.VITE_WHATSAPP_NUMBER);
}

/** Mail de contacto: el mismo que se muestra en pantalla y al que apunta el `mailto:`. */
export function emailConfigurado(): string | undefined {
  return normalizarEmail(import.meta.env.VITE_CONTACT_EMAIL);
}

/**
 * URL pública del sitio, sin barra final. Sale de VITE_SITE_URL (para que los links
 * compartidos apunten al dominio real aunque se pruebe en otro) y, si no está,
 * del origen actual del navegador.
 */
export function urlSitio(): string {
  const configurada = (import.meta.env.VITE_SITE_URL ?? "").trim().replace(/\/+$/, "");
  if (/^https?:\/\/[^\s/]+/i.test(configurada)) return configurada;
  return typeof window === "undefined" ? "" : window.location.origin;
}

/** Hay al menos un canal (WhatsApp o mail) configurado. */
export function hayCanalesDeContacto(): boolean {
  return Boolean(numeroWhatsAppConfigurado() || emailConfigurado());
}
