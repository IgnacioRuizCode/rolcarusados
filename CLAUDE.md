# Rolcar Usados — demo de landing

## Contexto
Rediseño de la web de usados de Rolcar (concesionario Mercedes-Benz de Tucumán, Argentina). La web actual (usados.rolcarsa.com.ar) está hecha en PHP sobre una plantilla de turismo sin limpiar. Esta versión es una **demo** para mostrarle al cliente cómo puede quedar el sitio y, si les gusta, seguir con una fase 2.

El dueño del proyecto está aprendiendo bases de datos: **no hay backend ni base de datos en esta fase**.

## Stack
- Vite + React + TypeScript
- pnpm (usar siempre `pnpm`, nunca `npm` ni `yarn`)
- react-router-dom para las rutas
- gsap para animaciones (loader y transiciones)
- Datos en `src/data/vehiculos.json`, leídos solo a través de `src/services/vehiculosService.ts`

## Alcance de la fase 1 (demo)
- Home con listado de vehículos en cards **del mismo tamaño**
- Filtros que funcionen de verdad: marca, tipo, provincia, año, kilómetros, precio
- Detalle del vehículo con galería
- Cálculo de financiación según el precio (simulación)
- Botón de WhatsApp (link `wa.me` con mensaje prearmado que incluya el auto) y mail (`mailto:` con asunto y cuerpo prearmados)
- Loader inicial con el logo de Mercedes-Benz que gira y se abre al medio mostrando "Rolcar Usados"
- Páginas Nosotros y Contacto
- Deploy de la demo (Vercel o Netlify)

Fuera de alcance por ahora: base de datos, panel de carga, formulario de contacto con envío real, migración de datos.

## Estructura
```
src/
  components/   Loader, Navbar, Footer, CardVehiculo, Filtros
  pages/        Home, Detalle, Contacto, Nosotros
  services/     vehiculosService.ts (única fuente de datos)
  data/         vehiculos.json
  utils/        financiacion.ts
  hooks/
  types/        vehiculo.ts
  assets/img/
```

## Modelo de datos
```ts
export interface Vehiculo {
  id: number;
  marca: string;
  modelo: string;
  version?: string;
  anio: number;
  km: number;
  precio: number;
  moneda: "ARS" | "USD";
  provincia: string;
  tipo: "Auto" | "Van" | "Pick Up" | "Camión";
  estado: "disponible" | "vendido";
  imagenes: string[];
}
```
Cuando se pase a base de datos real, solo debe cambiar `vehiculosService.ts`. Los componentes no deben importar el JSON directamente.

## Reglas
- Normalizar valores antes de filtrar: "MERCEDES BENZ" y "MERCEDES-BENZ" son la misma marca.
- Los filtros se arman con los valores que existen en los datos (sin opciones vacías) y la marca Mercedes-Benz va primera.
- Rangos de kilómetros y precio sin solaparse en los bordes.
- Mostrar siempre la moneda del precio (ARS o USD).
- Los vehículos vendidos se muestran marcados como vendidos o se pueden ocultar con un filtro, nunca mezclados sin distinción.
- Nunca mostrar datos internos al cliente (por ejemplo, campos tipo "etiqueta: 0").
- Financiación: tasas, plazos y anticipo viven en un archivo de configuración aparte, no dentro de los componentes. Los valores actuales son de ejemplo y la UI debe aclarar "Simulación sin valor contractual".
- Teléfono, WhatsApp y mail van en variables de entorno (`.env`, con un `.env.example` versionado). No hardcodear números ni mails.
- Textos de la interfaz en español rioplatense, sin restos en inglés.
- Diseño: elegante, llamativo y pensado primero para celular. Cards parejas, buena tipografía, animaciones cuidadas sin ser pesadas, y respetar `prefers-reduced-motion`.
- El loader dura unos 3,2 s (giro y corte de la estrella + ~1 s de lectura del nombre + salida), se puede saltear con clic, toque o Escape y se muestra una sola vez por sesión.
- Logos de Mercedes-Benz y Rolcar: usar solo los archivos oficiales que provea el cliente (SVG si es posible). Fotos de unidades reales cuando estén disponibles.
- Accesibilidad básica: `alt` en imágenes, foco visible, contraste suficiente.

## Errores de la web actual que NO hay que repetir
- Restos de la plantilla (carrito, filtros de hotel, textos en inglés, meta description de otro rubro)
- Precios vacíos en las publicaciones
- Dos números de WhatsApp distintos y links mal armados
- `mailto:` que apunta a un dominio distinto del que se muestra
- Cards de distinto tamaño y filtros que no filtran
- Paginación con links `#` que no funciona

## Comandos
```bash
pnpm install
pnpm dev        # servidor local en localhost:5173
pnpm build
pnpm lint
```

## Commits
Mensajes cortos en español con prefijo convencional (`feat:`, `fix:`, `chore:`, `style:`).