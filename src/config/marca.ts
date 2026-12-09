/**
 * Única fuente de verdad para el nombre de la marca.
 * Se usa en el logo de la navbar, en el <title> (vía vite.config.ts) y en el pie de página.
 */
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
} as const;
