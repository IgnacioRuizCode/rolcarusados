/**
 * Datos de contacto leídos de las variables de entorno (.env).
 * Nunca se escriben números ni mails a mano en los componentes.
 * Si una variable falta o es inválida queda `undefined` y la UI no muestra ese canal.
 */
const whatsapp = (import.meta.env.VITE_WHATSAPP_NUMBER ?? "").replace(/\D/g, "");
const email = (import.meta.env.VITE_CONTACT_EMAIL ?? "").trim();

export const WHATSAPP_NUMERO: string | undefined = whatsapp.length >= 10 ? whatsapp : undefined;

export const EMAIL_CONTACTO: string | undefined = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ? email
  : undefined;

if (import.meta.env.DEV) {
  if (!WHATSAPP_NUMERO) console.warn("Falta VITE_WHATSAPP_NUMBER en .env (ver .env.example).");
  if (!EMAIL_CONTACTO) console.warn("Falta VITE_CONTACT_EMAIL en .env (ver .env.example).");
}
