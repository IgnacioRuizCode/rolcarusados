import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import Galeria from "../components/Galeria";
import SimuladorFinanciacion from "../components/SimuladorFinanciacion";
import { getVehiculoPorId } from "../services/vehiculosService";
import type { Vehiculo } from "../types/vehiculo";
import { EMAIL_CONTACTO, WHATSAPP_NUMERO } from "../config/contacto";
import { MARCA } from "../config/marca";
import {
  asuntoMail,
  cuerpoMail,
  linkMailto,
  linkWhatsapp,
  mensajeWhatsapp,
  nombreCompleto,
} from "../utils/contacto";
import { formatearKm, formatearNumero } from "../utils/formato";
import "./Detalle.css";

const TITULO_SITIO = MARCA.tituloSitio;

interface Resultado {
  id: string;
  vehiculo: Vehiculo | null;
}

/** Vuelve al listado con los filtros que tenía, si vino desde ahí. */
function useDestinoVolver(): string {
  const { state } = useLocation();
  const volverA = (state as { volverA?: unknown } | null)?.volverA;
  const base = typeof volverA === "string" && volverA.startsWith("/") ? volverA : "/";
  return `${base}#usados`;
}

export default function Detalle() {
  const { id = "" } = useParams();
  const volver = useDestinoVolver();
  const [resultado, setResultado] = useState<Resultado | null>(null);

  useEffect(() => {
    let activo = true;
    const numero = Number(id);
    const pedido = Number.isInteger(numero) ? getVehiculoPorId(numero) : Promise.resolve(undefined);
    pedido
      .catch(() => undefined)
      .then((vehiculo) => {
        if (activo) setResultado({ id, vehiculo: vehiculo ?? null });
      });
    return () => {
      activo = false;
    };
  }, [id]);

  const cargando = !resultado || resultado.id !== id;
  const vehiculo = cargando ? null : resultado.vehiculo;

  useEffect(() => {
    if (!vehiculo) return;
    document.title = `${vehiculo.marca} ${vehiculo.modelo} ${vehiculo.anio} · Rolcar Usados`;
    return () => {
      document.title = TITULO_SITIO;
    };
  }, [vehiculo]);

  if (cargando) {
    return (
      <div className="detalle contenedor">
        <p className="detalle__cargando">Cargando unidad…</p>
      </div>
    );
  }

  if (!vehiculo) {
    return (
      <section className="pagina-simple contenedor">
        <p className="pagina-simple__sobretitulo">Unidad no encontrada</p>
        <h1>No encontramos este vehículo</h1>
        <p>Puede que ya no esté publicado o que el enlace esté incompleto. Mirá las otras unidades disponibles.</p>
        <Link to={volver} className="pagina-simple__volver">
          Ver el listado
        </Link>
      </section>
    );
  }

  return <FichaVehiculo vehiculo={vehiculo} volver={volver} />;
}

function FichaVehiculo({ vehiculo, volver }: { vehiculo: Vehiculo; volver: string }) {
  const { marca, modelo, version, anio, km, provincia, tipo, precio, moneda, estado } = vehiculo;
  const vendido = estado === "vendido";
  const titulo = `${marca} ${modelo}`;
  const urlPublicacion = `${window.location.origin}/vehiculo/${vehiculo.id}`;

  const datos = [
    { etiqueta: "Año", valor: String(anio) },
    { etiqueta: "Kilómetros", valor: formatearKm(km) },
    { etiqueta: "Provincia", valor: provincia },
    { etiqueta: "Tipo", valor: tipo },
  ];

  return (
    <article className="detalle contenedor">
      <Link to={volver} className="detalle__volver">
        <span aria-hidden="true">←</span> Volver al listado
      </Link>

      <div className="detalle__layout">
        <div className="detalle__galeria">
          <Galeria key={vehiculo.id} imagenes={vehiculo.imagenes} titulo={`${titulo} ${anio}`} />
        </div>

        <div className="detalle__info">
          <header className="detalle__cabecera">
            <p className="detalle__marca">{marca}</p>
            <h1 className="detalle__modelo">{modelo}</h1>
            {version && <p className="detalle__version">{version}</p>}
            {vendido && <span className="detalle__etiqueta">Vendido</span>}
          </header>

          <p className={`detalle__precio${vendido ? " detalle__precio--vendido" : ""}`}>
            <span className="solo-lectores">Precio: </span>
            <span className="detalle__moneda">{moneda}</span>
            <span className="detalle__monto">{formatearNumero(precio)}</span>
          </p>

          <dl className="detalle__datos">
            {datos.map((dato) => (
              <div key={dato.etiqueta}>
                <dt>{dato.etiqueta}</dt>
                <dd>{dato.valor}</dd>
              </div>
            ))}
          </dl>

          <Contacto vehiculo={vehiculo} urlPublicacion={urlPublicacion} />

        </div>

        {!vendido && Number.isFinite(precio) && precio > 0 && (
          <div className="detalle__financiacion">
            <SimuladorFinanciacion
              precio={precio}
              moneda={moneda}
              nombreVehiculo={nombreCompleto(vehiculo)}
              urlPublicacion={urlPublicacion}
            />
          </div>
        )}

        {Boolean(vehiculo.descripcion || vehiculo.caracteristicas?.length) && (
          <div className="detalle__descripcion">
            {vehiculo.descripcion && (
              <section aria-labelledby="titulo-descripcion">
                <h2 id="titulo-descripcion">Descripción</h2>
                <p>{vehiculo.descripcion}</p>
              </section>
            )}
            {vehiculo.caracteristicas && vehiculo.caracteristicas.length > 0 && (
              <section aria-labelledby="titulo-caracteristicas">
                <h2 id="titulo-caracteristicas">Características</h2>
                <ul className="detalle__caracteristicas">
                  {vehiculo.caracteristicas.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}
      </div>
    </article>
  );
}

function Contacto({ vehiculo, urlPublicacion }: { vehiculo: Vehiculo; urlPublicacion: string }) {
  const vendido = vehiculo.estado === "vendido";

  if (!WHATSAPP_NUMERO && !EMAIL_CONTACTO) {
    return (
      <div className="detalle__contacto">
        <p className="detalle__contacto-alternativo">
          ¿Te interesa esta unidad? <Link to="/contacto">Escribinos</Link>.
        </p>
      </div>
    );
  }

  return (
    <div className="detalle__contacto">
      {vendido && (
        <p className="detalle__vendido" role="status">
          Unidad vendida
        </p>
      )}
      <div className="detalle__botones">
        {WHATSAPP_NUMERO && (
          <BotonContacto
            href={linkWhatsapp(WHATSAPP_NUMERO, mensajeWhatsapp(vehiculo, urlPublicacion))}
            clase="detalle__boton--principal"
            deshabilitado={vendido}
            nuevaPestana
          >
            Consultar por WhatsApp
          </BotonContacto>
        )}
        {EMAIL_CONTACTO && (
          <BotonContacto
            href={linkMailto(EMAIL_CONTACTO, asuntoMail(vehiculo), cuerpoMail(vehiculo, urlPublicacion))}
            clase="detalle__boton--secundario"
            deshabilitado={vendido}
          >
            Consultar por mail
          </BotonContacto>
        )}
      </div>
    </div>
  );
}

interface PropsBotonContacto {
  href: string;
  clase: string;
  deshabilitado: boolean;
  nuevaPestana?: boolean;
  children: string;
}

/** Un <a> no se puede deshabilitar: si la unidad está vendida se muestra un botón deshabilitado. */
function BotonContacto({ href, clase, deshabilitado, nuevaPestana, children }: PropsBotonContacto) {
  if (deshabilitado) {
    return (
      <button type="button" className={`detalle__boton ${clase}`} disabled>
        {children}
      </button>
    );
  }
  return (
    <a
      href={href}
      className={`detalle__boton ${clase}`}
      {...(nuevaPestana ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children}
    </a>
  );
}
