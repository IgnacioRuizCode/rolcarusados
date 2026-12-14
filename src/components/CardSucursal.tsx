import type { MouseEvent, Ref } from "react";
import type { Sucursal } from "../types/sucursal";
import { atributosLink, etiquetaLink, linkComoLlegar, linkTelefono, linkWhatsApp } from "../utils/contacto";
import { agruparHorario } from "../utils/horario";
import { mensajeConsultaSucursal } from "../utils/mensajes";
import IconoWhatsApp from "./IconoWhatsApp";
import IndicadorHorario from "./IndicadorHorario";
import "./CardSucursal.css";

interface Props {
  sucursal: Sucursal;
  seleccionada: boolean;
  onSeleccionar: () => void;
  ref?: Ref<HTMLElement>;
}

export default function CardSucursal({ sucursal: s, seleccionada, onSeleccionar, ref }: Props) {
  const telefono = linkTelefono(s.telefono);
  const comoLlegar = linkComoLlegar(s.lat, s.lng);
  // Usa el WhatsApp propio de la sucursal si lo tiene; si no, el general (.env).
  const whatsapp = linkWhatsApp(mensajeConsultaSucursal(s).texto, s.whatsapp);

  /** Tocar cualquier parte de la card la elige (salvo sus links y botones). */
  const alTocar = (e: MouseEvent<HTMLElement>) => {
    if ((e.target as Element).closest("a, button")) return;
    onSeleccionar();
  };

  return (
    <article
      ref={ref}
      className={`sucursal${seleccionada ? " sucursal--seleccionada" : ""}`}
      onClick={alTocar}
      aria-labelledby={`sucursal-${s.id}`}
      aria-current={seleccionada ? "true" : undefined}
    >
      <header className="sucursal__cabecera">
        <h2 className="sucursal__nombre">
          {/* El nombre es el botón para elegirla con teclado: muestra su ubicación en el mapa. */}
          <button
            type="button"
            id={`sucursal-${s.id}`}
            className="sucursal__elegir"
            aria-pressed={seleccionada}
            onClick={onSeleccionar}
          >
            {s.nombre}
            <span className="solo-lectores">: ver en el mapa</span>
          </button>
        </h2>
        <p className="sucursal__localidad">
          {s.localidad}, {s.provincia}
        </p>
      </header>

      <dl className="sucursal__datos">
        <div>
          <dt>Dirección</dt>
          <dd>{s.direccion}</dd>
        </div>
        <div>
          <dt>Teléfono</dt>
          <dd>
            {telefono ? (
              <a href={telefono} className="sucursal__telefono" aria-label={`Llamar a ${s.nombre}: ${s.telefono}`}>
                {s.telefono}
              </a>
            ) : (
              s.telefono
            )}
          </dd>
        </div>
        <div>
          <dt>Horario</dt>
          <dd className="sucursal__horario">
            <span>{agruparHorario(s.horario)}</span>
            <IndicadorHorario horario={s.horario} textoCerrado="Cerrado ahora" />
          </dd>
        </div>
      </dl>

      <div className="sucursal__acciones">
        <a
          {...atributosLink(comoLlegar)}
          className="boton boton--chico boton--principal"
          aria-label={etiquetaLink(`Cómo llegar a ${s.nombre}`, comoLlegar)}
        >
          Cómo llegar
        </a>
        <a
          {...atributosLink(s.urlMapa)}
          className="boton boton--chico boton--secundario"
          aria-label={etiquetaLink(`Ver ${s.nombre} en Google Maps`, s.urlMapa)}
        >
          Ver en Google Maps
        </a>
        {whatsapp && (
          <a
            {...atributosLink(whatsapp)}
            className="boton boton--chico boton--secundario"
            aria-label={etiquetaLink(`WhatsApp de ${s.nombre}`, whatsapp)}
            data-sin-flotantes=""
          >
            <IconoWhatsApp />
            WhatsApp
          </a>
        )}
      </div>
    </article>
  );
}
