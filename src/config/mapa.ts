/**
 * Capas del mapa de sucursales: CARTO "dark_all" (raster).
 *
 * CARTO exige una API key: sin ella, las teselas llegan con la marca de agua
 * "API KEY REQUIRED". La key es gratis (se pide con un mail en
 * https://carto.com/basemaps/apikey) y conviene restringirla al dominio del sitio
 * desde su panel, porque queda visible en el código del navegador.
 */
const clave = (import.meta.env.VITE_CARTO_API_KEY ?? "").trim();

/** `undefined` si falta la key en .env. */
export const CARTO_API_KEY: string | undefined = clave || undefined;

/** Plantilla de CARTO: la key va como `?key=` en cada tesela. */
export const URL_TESELAS =
  "https://basemaps.cartocdn.com/rastertiles/dark_all/{z}/{x}/{y}{r}.png" +
  (CARTO_API_KEY ? `?key=${encodeURIComponent(CARTO_API_KEY)}` : "");

export const ATRIBUCION_TESELAS =
  '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors © <a href="https://carto.com/attribution/">CARTO</a>';

if (import.meta.env.DEV && !CARTO_API_KEY) {
  console.warn(
    "Falta VITE_CARTO_API_KEY en .env: el mapa de sucursales se ve con la marca de agua de CARTO (ver .env.example).",
  );
}
