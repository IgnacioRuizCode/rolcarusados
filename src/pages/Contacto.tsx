import { useId, useRef, useState, type ChangeEvent, type MouseEvent } from "react";
import { Link } from "react-router-dom";
import BotonMail from "../components/BotonMail";
import CopiarEmail from "../components/CopiarEmail";
import IconoWhatsApp from "../components/IconoWhatsApp";
import IndicadorHorario from "../components/IndicadorHorario";
import { emailConfigurado, hayCanalesDeContacto, normalizarEmail } from "../config/contacto";
import { MARCA } from "../config/marca";
import { RUTA_SUCURSALES } from "../config/rutas";
import { useEntradaAlScroll } from "../hooks/useEntradaAlScroll";
import { useTituloPagina } from "../hooks/useTituloPagina";
import { atributosLink, etiquetaLink, linkMail, linkWhatsApp } from "../utils/contacto";
import {
  MOTIVOS_CONSULTA,
  mensajeConsultaGeneral,
  mensajeFormulario,
  type DatosFormulario,
  type MotivoConsulta,
} from "../utils/mensajes";
import "../components/BotonesContacto.css";
import "./Contacto.css";

type Campo = Exclude<keyof DatosFormulario, "motivo">;
type Errores = Partial<Record<Campo, string>>;

const ORDEN_CAMPOS: Campo[] = ["nombre", "apellido", "email", "telefono", "mensaje"];

const VACIO: DatosFormulario = {
  nombre: "",
  apellido: "",
  email: "",
  telefono: "",
  motivo: MOTIVOS_CONSULTA[0],
  mensaje: "",
};

function validar(datos: DatosFormulario): Errores {
  const errores: Errores = {};
  if (datos.nombre.trim().length < 2) errores.nombre = "Escribí tu nombre.";
  if (datos.apellido.trim().length < 2) errores.apellido = "Escribí tu apellido.";
  if (!datos.email.trim()) errores.email = "Escribí tu email.";
  else if (!normalizarEmail(datos.email)) errores.email = "Revisá el email: tiene que ser del tipo nombre@correo.com.";
  const digitos = datos.telefono.replace(/\D/g, "");
  if (datos.telefono.trim() && digitos.length < 8) {
    errores.telefono = "Revisá el teléfono: incluí la característica (por ejemplo, 381 555 1234).";
  }
  if (datos.mensaje.trim().length < 5) errores.mensaje = "Contanos en qué te podemos ayudar.";
  return errores;
}

/**
 * Contacto sin backend: el formulario arma el mensaje y lo abre en WhatsApp
 * o en el correo de la persona, listo para enviar. No se guarda nada.
 */
export default function Contacto() {
  useTituloPagina("Contacto");
  const id = useId();
  const raizRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  useEntradaAlScroll(raizRef);

  const [datos, setDatos] = useState<DatosFormulario>(VACIO);
  const [tocados, setTocados] = useState<Partial<Record<Campo, boolean>>>({});
  const [intentoEnviar, setIntentoEnviar] = useState(false);
  // El saludo depende de la hora: se arma al entrar a la página.
  const [consultaGeneral] = useState(() => mensajeConsultaGeneral());

  const errores = validar(datos);
  const valido = Object.keys(errores).length === 0;
  const errorVisible = (campo: Campo) => (intentoEnviar || tocados[campo] ? errores[campo] : undefined);

  const mensaje = mensajeFormulario(datos);
  const whatsapp = linkWhatsApp(mensaje.texto);
  const mail = linkMail(mensaje.asunto, mensaje.cuerpoMail);
  const whatsappGeneral = linkWhatsApp(consultaGeneral.texto);
  const email = emailConfigurado();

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

  const propsCampo = (campo: Campo, obligatorio = true) => {
    const error = errorVisible(campo);
    return {
      id: `${id}-${campo}`,
      name: campo,
      value: datos[campo],
      required: obligatorio,
      onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        setDatos((actual) => ({ ...actual, [campo]: e.target.value })),
      onBlur: () => setTocados((actual) => ({ ...actual, [campo]: true })),
      "aria-invalid": error ? true : undefined,
      "aria-describedby": error ? `${id}-${campo}-error` : undefined,
    };
  };

  const etiqueta = (campo: Campo, texto: string, obligatorio = true) => (
    <label htmlFor={`${id}-${campo}`}>
      {texto}
      {obligatorio ? (
        <span className="contacto__obligatorio" aria-hidden="true">
          {" "}*
        </span>
      ) : (
        <span className="contacto__opcional"> (opcional)</span>
      )}
    </label>
  );

  const textoError = (campo: Campo) => {
    const error = errorVisible(campo);
    return error ? (
      <p id={`${id}-${campo}-error`} className="contacto__error">
        {error}
      </p>
    ) : null;
  };

  return (
    <div ref={raizRef} className="contacto contenedor">
      <header className="contacto__cabecera">
        <p className="sobretitulo">Rolcar Usados</p>
        <h1>Contacto</h1>
        <p className="contacto__bajada">Dejanos tu consulta y te respondemos en el horario de atención.</p>
      </header>

      <div className="contacto__layout">
        {hayCanalesDeContacto() ? (
          <form
            ref={formRef}
            className="contacto__form"
            noValidate
            onSubmit={(e) => e.preventDefault()}
            aria-labelledby={`${id}-titulo-form`}
            data-entrada
          >
            <h2 id={`${id}-titulo-form`} className="solo-lectores">
              Formulario de consulta
            </h2>
            <p className="contacto__nota-obligatorios">
              Los campos con <span aria-hidden="true">*</span>
              <span className="solo-lectores">asterisco</span> son obligatorios.
            </p>

            <div className="contacto__fila">
              <div className="contacto__campo">
                {etiqueta("nombre", "Nombre")}
                <input type="text" autoComplete="given-name" {...propsCampo("nombre")} />
                {textoError("nombre")}
              </div>
              <div className="contacto__campo">
                {etiqueta("apellido", "Apellido")}
                <input type="text" autoComplete="family-name" {...propsCampo("apellido")} />
                {textoError("apellido")}
              </div>
            </div>

            <div className="contacto__fila">
              <div className="contacto__campo">
                {etiqueta("email", "Email")}
                <input type="email" inputMode="email" autoComplete="email" {...propsCampo("email")} />
                {textoError("email")}
              </div>
              <div className="contacto__campo">
                {etiqueta("telefono", "Teléfono", false)}
                <input type="tel" inputMode="tel" autoComplete="tel" {...propsCampo("telefono", false)} />
                {textoError("telefono")}
              </div>
            </div>

            <div className="contacto__campo">
              <label htmlFor={`${id}-motivo`}>Motivo</label>
              <div className="contacto__select">
                <select
                  id={`${id}-motivo`}
                  name="motivo"
                  value={datos.motivo}
                  onChange={(e) => setDatos((actual) => ({ ...actual, motivo: e.target.value as MotivoConsulta }))}
                >
                  {MOTIVOS_CONSULTA.map((motivo) => (
                    <option key={motivo} value={motivo}>
                      {motivo}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="contacto__campo">
              {etiqueta("mensaje", "Mensaje")}
              <textarea rows={5} {...propsCampo("mensaje")} />
              {textoError("mensaje")}
            </div>

            <div className="botones-contacto">
              <div className="botones-contacto__acciones" data-sin-flotantes="">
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
              <p className="contacto__privacidad">
                No guardamos tus datos: al enviar se abre tu WhatsApp o tu correo con el mensaje armado.
              </p>
            </div>
          </form>
        ) : (
          <p className="contacto__sin-canales">
            Por el momento no hay canales de contacto disponibles. <Link to="/#usados">Ver usados</Link>
          </p>
        )}

        <aside className="contacto__tarjeta" aria-labelledby={`${id}-comunicate`} data-entrada>
          <h2 id={`${id}-comunicate`}>Comunicate</h2>

          {whatsappGeneral && (
            <a
              {...atributosLink(whatsappGeneral)}
              className="boton-contacto boton-contacto--principal"
              aria-label={etiquetaLink("Escribinos por WhatsApp", whatsappGeneral)}
              data-sin-flotantes=""
            >
              <IconoWhatsApp />
              Escribinos por WhatsApp
            </a>
          )}

          {email && (
            <div className="contacto__bloque" data-sin-flotantes="">
              <h3>Mail</h3>
              <CopiarEmail email={email} />
            </div>
          )}

          <div className="contacto__bloque">
            <h3>Horario de atención</h3>
            <p>{MARCA.horarioAtencion.texto}</p>
            {/* Para quitar el indicador, borrar esta línea. */}
            <IndicadorHorario />
          </div>

          {RUTA_SUCURSALES && (
            <Link to={RUTA_SUCURSALES} className="contacto__sucursales">
              Ver sucursales <span aria-hidden="true">→</span>
            </Link>
          )}
        </aside>
      </div>
    </div>
  );
}
