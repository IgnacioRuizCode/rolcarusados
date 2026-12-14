/**
 * Mapa de sucursales con Leaflet y capas oscuras de CARTO.
 * Se carga aparte (React.lazy) para no sumar Leaflet al resto del sitio;
 * si falla, la página muestra la lista igual (ver LimiteError en Sucursales).
 */
import { useEffect, useRef, useState, type RefObject } from "react";
import L, { type LatLngBoundsExpression, type Marker as MarcadorLeaflet } from "leaflet";
import { AttributionControl, MapContainer, Marker, Pane, Popup, TileLayer, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import iconoMarcador from "leaflet/dist/images/marker-icon.png";
import iconoMarcador2x from "leaflet/dist/images/marker-icon-2x.png";
import sombraMarcador from "leaflet/dist/images/marker-shadow.png";
import { ATRIBUCION_TESELAS, URL_TESELAS_BASE, URL_TESELAS_ETIQUETAS } from "../config/mapa";
import type { Sucursal } from "../types/sucursal";
import { atributosLink, etiquetaLink, linkComoLlegar } from "../utils/contacto";
import "./MapaSucursales.css";

// Leaflet arma la ruta de sus íconos a partir del CSS, y con Vite esa ruta no existe:
// se le pasan los archivos importados (Vite les pone la URL final con hash).
delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: iconoMarcador,
  iconRetinaUrl: iconoMarcador2x,
  shadowUrl: sombraMarcador,
});

const ZOOM_SUCURSAL = 15;

/**
 * Pane de las etiquetas: por encima de las teselas (tilePane, 200) y de las capas
 * vectoriales (overlayPane, 400), y por debajo de sombras y marcadores (500 y 600).
 * No recibe clics: el arrastre y los clics siguen llegando al mapa.
 */
const PANE_ETIQUETAS = "etiquetas";
const ESTILO_PANE_ETIQUETAS = { zIndex: 450, pointerEvents: "none" } as const;

/*
 * Sin detectRetina: la URL ya pide teselas @2x en pantallas retina ({r}). Con
 * detectRetina, Leaflet además pide el zoom siguiente a la mitad del tamaño y los
 * nombres de calle quedan diminutos (probado a zoom 15 en 2×).
 */
const OPCIONES_TESELAS = { maxNativeZoom: 18, maxZoom: 20 } as const;

interface Props {
  sucursales: readonly Sucursal[];
  seleccionada: string | null;
  onSeleccionar: (id: string) => void;
  menosMovimiento: boolean;
}

type Marcadores = Record<string, MarcadorLeaflet | null>;

/** Mueve el mapa cuando cambia la sucursal elegida y maneja la rueda del mouse. */
function Controlador({
  sucursales,
  seleccionada,
  menosMovimiento,
  marcadores,
}: Pick<Props, "sucursales" | "seleccionada" | "menosMovimiento"> & { marcadores: RefObject<Marcadores> }) {
  const mapa = useMap();
  const primeraVez = useRef(true);

  // La rueda del mouse no hace zoom hasta hacer clic en el mapa (así no "atrapa"
  // el scroll de la página); se vuelve a desactivar al salir del mapa.
  useEffect(() => {
    const activar = () => mapa.scrollWheelZoom.enable();
    const desactivar = () => mapa.scrollWheelZoom.disable();
    mapa.on("click", activar);
    mapa.on("mouseout", desactivar);
    return () => {
      mapa.off("click", activar);
      mapa.off("mouseout", desactivar);
    };
  }, [mapa]);

  useEffect(() => {
    const animar = !menosMovimiento && !primeraVez.current;
    primeraVez.current = false;

    if (!seleccionada) {
      const limites = L.latLngBounds(sucursales.map((s) => [s.lat, s.lng] as [number, number]));
      if (limites.isValid()) mapa.fitBounds(limites, { padding: [48, 48], animate: animar });
      return;
    }
    const sucursal = sucursales.find((s) => s.id === seleccionada);
    if (!sucursal) return;

    const abrirPopup = () => marcadores.current[sucursal.id]?.openPopup();
    if (animar) {
      mapa.once("moveend", abrirPopup);
      mapa.flyTo([sucursal.lat, sucursal.lng], ZOOM_SUCURSAL, { duration: 1.1 });
    } else {
      mapa.setView([sucursal.lat, sucursal.lng], ZOOM_SUCURSAL, { animate: false });
      abrirPopup();
    }
    return () => {
      mapa.off("moveend", abrirPopup);
    };
  }, [mapa, sucursales, seleccionada, menosMovimiento, marcadores]);

  return null;
}

export default function MapaSucursales({ sucursales, seleccionada, onSeleccionar, menosMovimiento }: Props) {
  const marcadores = useRef<Marcadores>({});
  const [sinTeselas, setSinTeselas] = useState(false);
  const algunaTeselaCargo = useRef(false);

  const limitesIniciales: LatLngBoundsExpression = sucursales.map((s) => [s.lat, s.lng] as [number, number]);

  return (
    <div className="mapa-sucursales">
      <MapContainer
        className="mapa-sucursales__mapa"
        bounds={limitesIniciales}
        boundsOptions={{ padding: [48, 48] }}
        scrollWheelZoom={false}
        attributionControl={false}
        zoomAnimation={!menosMovimiento}
        fadeAnimation={!menosMovimiento}
        markerZoomAnimation={!menosMovimiento}
      >
        <TileLayer
          url={URL_TESELAS_BASE}
          {...OPCIONES_TESELAS}
          className="mapa-sucursales__base"
          attribution={ATRIBUCION_TESELAS}
          eventHandlers={{
            tileload: () => {
              algunaTeselaCargo.current = true;
              setSinTeselas(false);
            },
            tileerror: () => {
              if (!algunaTeselaCargo.current) setSinTeselas(true);
            },
          }}
        />
        <Pane name={PANE_ETIQUETAS} style={ESTILO_PANE_ETIQUETAS}>
          <TileLayer url={URL_TESELAS_ETIQUETAS} {...OPCIONES_TESELAS} className="mapa-sucursales__etiquetas" />
        </Pane>
        {/* Abajo a la izquierda: a la derecha quedan los botones flotantes del sitio. */}
        <AttributionControl position="bottomleft" prefix={false} />

        {sucursales.map((s) => (
          <Marker
            key={s.id}
            position={[s.lat, s.lng]}
            title={s.nombre}
            alt={`Ubicación de ${s.nombre}`}
            zIndexOffset={s.id === seleccionada ? 1000 : 0}
            ref={(marcador) => {
              marcadores.current[s.id] = marcador;
            }}
            eventHandlers={{ click: () => onSeleccionar(s.id) }}
          >
            {/* Angosto (en un celular de 320 px el mapa mide ~290 px) y, al reacomodarse,
                debajo de los botones de zoom, que van por encima de los popups. */}
            <Popup maxWidth={220} autoPanPaddingTopLeft={[16, 92]} autoPanPaddingBottomRight={[16, 16]}>
              <div className="mapa-sucursales__popup">
                <strong>{s.nombre}</strong>
                <span>{s.direccion}</span>
                <a
                  {...atributosLink(linkComoLlegar(s.lat, s.lng))}
                  aria-label={etiquetaLink(`Cómo llegar a ${s.nombre}`, linkComoLlegar(s.lat, s.lng))}
                >
                  Cómo llegar
                </a>
              </div>
            </Popup>
          </Marker>
        ))}

        <Controlador
          sucursales={sucursales}
          seleccionada={seleccionada}
          menosMovimiento={menosMovimiento}
          marcadores={marcadores}
        />
      </MapContainer>

      {sinTeselas && (
        <p className="mapa-sucursales__aviso" role="status">
          No pudimos cargar el mapa. Usá “Ver en Google Maps” en cada sucursal.
        </p>
      )}
    </div>
  );
}
