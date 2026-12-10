import { useId, useRef, useState, type MouseEvent } from "react";
import { Link } from "react-router-dom";
import BotonMail from "../components/BotonMail";
import CopiarEmail from "../components/CopiarEmail";
import IconoWhatsApp from "../components/IconoWhatsApp";
import { emailConfigurado, hayCanalesDeContacto } from "../config/contacto";
import { atributosLink, etiquetaLink, linkMail, linkWhatsApp } from "../utils/contacto";
import { mensajeFormulario, type DatosFormulario } from "../utils/mensajes";
import "../components/BotonesContacto.css";
import "./Contacto.css";

type Campo = keyof DatosFormulario;
type Errores = Partial<Record<Campo, string>>;

const ORDEN_CAMPOS: Campo[] = ["nombre", "telefono", "mensaje"];

function validar(datos: DatosFormulario): Errores {
  const errores: Errores = {};
  if (datos.nombre.trim().length < 2) errores.nombre = "Escribí tu nombre.";
  if (datos.telefono.replace(/\D/g, "").length < 8) {
    errores.telefono = "Escribí un teléfono con característica (por ejemplo, 381 555 1234).";
  }
  if (datos.mensaje.trim().length < 5) errores.mensaje = "Contanos en qué te podemos ayudar.";
  return errores;
}

/**
 * Formulario sin envío propio: arma el mensaje y lo abre en WhatsApp o en el
 * programa de mail de la persona, listo para mandar.
 */
export default function Contacto() {
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [datos, setDatos] = useState<DatosFormulario>({ nombre: "", telefono: "", mensaje: "" });
  const [intentoEnviar, setIntentoEnviar] = useState(false);

  const errores = validar(datos);
  const valido = Object.keys(errores).length === 0;
  const mostrarError = (campo: Campo) => (intentoEnviar ? errores[campo] : undefined);

  const mensaje = mensajeFormulario(datos);
  const whatsapp = linkWhatsApp(mensaje.texto);
  const mail = linkMail(mensaje.asunto, mensaje.cuerpoMail);
  const email = emailConfigurado();

  const cambiar = (campo: Campo) => (e: { target: { value: string } }) =>
    setDatos((actual) => ({ ...actual, [campo]: e.target.value }));

  /** Si falta algo, marca los errores, lleva el foco al primero y devuelve `false`. */
  const puedeEnviar = (): boolean => {
    if (valido) return true;
    setIntentoEnviar(true);
    const primero = ORDEN_CAMPOS.find((c) => errores[c]);
    if (primero) formRef.current?.querySelector<HTMLElement>(`[name="${primero}"]`)?.focus();
    return false;
  };

  const revisarAntesDeAbrir = (e: MouseEvent<HTMLAnchorElement>) => {
    if (!puedeEnviar()) e.preventDefault();
  };

  const propsCampo = (campo: Campo) => {
    const error = mostrarError(campo);
    return {
      id: `${id}-${campo}`,
      name: campo,
      value: datos[campo],
      onChange: cambiar(campo),
      required: true,
      "aria-invalid": error ? true : undefined,
      "aria-describedby": error ? `${id}-${campo}-error` : undefined,
    };
  };

  const textoError = (campo: Campo) => {
    const error = mostrarError(campo);
    return error ? (
      <p id={`${id}-${campo}-error`} className="contacto__error">
        {error}
      </p>
    ) : null;
  };

  return (
    <section className="contacto contenedor" aria-labelledby={`${id}-titulo`}>
      <header className="contacto__cabecera">
        <p className="contacto__sobretitulo">Rolcar Usados</p>
        <h1 id={`${id}-titulo`}>Contacto</h1>
        <p>
          Dejanos tu consulta y elegí cómo mandarla: se abre WhatsApp o tu programa de mail con el
          mensaje listo para enviar.
        </p>
      </header>

      {hayCanalesDeContacto() ? (
        <form ref={formRef} className="contacto__form" noValidate onSubmit={(e) => e.preventDefault()}>
          <div className="contacto__campo">
            <label htmlFor={`${id}-nombre`}>Nombre</label>
            <input type="text" autoComplete="name" {...propsCampo("nombre")} />
            {textoError("nombre")}
          </div>

          <div className="contacto__campo">
            <label htmlFor={`${id}-telefono`}>Teléfono</label>
            <input type="tel" inputMode="tel" autoComplete="tel" {...propsCampo("telefono")} />
            {textoError("telefono")}
          </div>

          <div className="contacto__campo">
            <label htmlFor={`${id}-mensaje`}>Mensaje</label>
            <textarea rows={5} {...propsCampo("mensaje")} />
            {textoError("mensaje")}
          </div>

          <div className="botones-contacto" data-sin-flotantes="">
            <div className="botones-contacto__acciones">
              {whatsapp && (
                <a
                  {...atributosLink(whatsapp)}
                  onClick={revisarAntesDeAbrir}
                  className="boton-contacto boton-contacto--principal"
                  aria-label={etiquetaLink("Enviar por WhatsApp", whatsapp)}
                >
                  <IconoWhatsApp />
                  Enviar por WhatsApp
                </a>
              )}
              {mail && (
                <BotonMail
                  asunto={mensaje.asunto}
                  cuerpo={mensaje.cuerpoMail}
                  texto="Enviar por mail"
                  className="boton-contacto boton-contacto--secundario"
                  antesDeAbrir={puedeEnviar}
                />
              )}
            </div>
            {mail && email && <CopiarEmail email={email} />}
          </div>
        </form>
      ) : (
        <p className="contacto__sin-canales">
          Por el momento no hay canales de contacto disponibles. <Link to="/#usados">Ver usados</Link>
        </p>
      )}
    </section>
  );
}
