/**
 * Coordinación entre los botones flotantes (WhatsApp y volver arriba) y los
 * controles de contacto de la página: los flotantes se apartan cuando se les
 * superpondrían (ver AccionesFlotantes.tsx).
 */

/** Atributo que marca un elemento que los flotantes nunca deben tapar. */
export const ATRIBUTO_SIN_FLOTANTES = "data-sin-flotantes";

/** Se dispara cuando algo cambia de tamaño o aparece sin scroll (por ejemplo, un menú que se abre). */
export const EVENTO_REVISAR_FLOTANTES = "rolcar:revisar-flotantes";

export function pedirRevisionFlotantes() {
  window.dispatchEvent(new Event(EVENTO_REVISAR_FLOTANTES));
}
