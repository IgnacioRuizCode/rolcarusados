/**
 * Única fuente de verdad para el nombre de la marca.
 * Se usa en el logo de la navbar, en el <title> (vía vite.config.ts) y en el pie de página.
 */
// Con extensión: este archivo también lo importa vite.config.ts (resolución nodenext).
import type { HorarioSemanal } from "../types/horario.ts";

export const MARCA = {
  razonSocial: "Rolcar S.A.",
  division: "División Usados",
  /** "Rolcar S.A. División Usados" */
  nombreCompleto: "Rolcar S.A. División Usados",
  /** Título por defecto de la pestaña del navegador. */
  tituloSitio: "Rolcar S.A. División Usados | Mercedes-Benz",
  logoMercedes: {
    src: "/img/marca/mercedes-estrella.png",
    alt: "Mercedes-Benz",
    ancho: 121,
    alto: 120,
  },
  /**
   * Horario de atención general (el de Google Maps, a pedido del cliente).
   * `texto` es el que se muestra; `semana` sirve para calcular "Abierto ahora"
   * (ver utils/horario.ts). Cada sucursal tiene además el suyo en sucursales.json.
   */
  horarioAtencion: {
    texto: "Lunes a viernes de 8:30 a 17:30 hs.",
    semana: {
      lunes: { abre: "08:30", cierra: "17:30" },
      martes: { abre: "08:30", cierra: "17:30" },
      miercoles: { abre: "08:30", cierra: "17:30" },
      jueves: { abre: "08:30", cierra: "17:30" },
      viernes: { abre: "08:30", cierra: "17:30" },
      sabado: null,
      domingo: null,
    } satisfies HorarioSemanal,
  },
  /** Todos los horarios se calculan con la hora de Tucumán, esté donde esté el dispositivo. */
  zonaHoraria: "America/Argentina/Tucuman",
} as const;

/** Título de pestaña de una página interna: "Nosotros | Rolcar S.A. División Usados". */
export function tituloPagina(pagina: string): string {
  return `${pagina} | ${MARCA.nombreCompleto}`;
}
