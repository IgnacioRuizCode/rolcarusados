import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { MARCA } from './src/config/marca.ts'

/** Reemplaza %TITULO_SITIO% en index.html con el nombre de src/config/marca.ts. */
function tituloDesdeMarca(): Plugin {
  return {
    name: 'titulo-desde-marca',
    transformIndexHtml: (html) => html.replaceAll('%TITULO_SITIO%', MARCA.tituloSitio),
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tituloDesdeMarca()],
})
