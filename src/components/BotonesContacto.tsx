import { emailConfigurado } from "../config/contacto";
import { atributosLink, etiquetaLink, linkMail, linkWhatsApp } from "../utils/contacto";
import type { Mensaje } from "../utils/mensajes";
import BotonMail from "./BotonMail";
import CopiarEmail from "./CopiarEmail";
import IconoWhatsApp from "./IconoWhatsApp";
import "./BotonesContacto.css";

interface Props {
  mensaje: Mensaje;
  /** Texto visible de cada botón. */
  textoWhatsApp?: string;
  textoMail?: string;
  /** Qué se consulta, para el aria-label: "por el Mercedes-Benz Sprinter 2022". */
  contexto?: string;
  className?: string;
}

/**
 * Botones de WhatsApp y mail con el mensaje prearmado, más la dirección de mail
 * con "Copiar". Si falta un dato de contacto en .env, ese botón no se muestra.
 */
export default function BotonesContacto({
  mensaje,
  textoWhatsApp = "Consultar por WhatsApp",
  textoMail = "Consultar por mail",
  contexto,
  className = "",
}: Props) {
  const whatsapp = linkWhatsApp(mensaje.texto);
  const hayMail = Boolean(linkMail(mensaje.asunto, mensaje.cuerpoMail));
  const email = emailConfigurado();

  if (!whatsapp && !hayMail) return null;

  const detalle = contexto ? ` ${contexto}` : "";

  return (
    <div className={`botones-contacto ${className}`.trim()} data-sin-flotantes="">
      <div className="botones-contacto__acciones">
        {whatsapp && (
          <a
            {...atributosLink(whatsapp)}
            className="boton-contacto boton-contacto--principal"
            aria-label={etiquetaLink(`${textoWhatsApp}${detalle}`, whatsapp)}
          >
            <IconoWhatsApp />
            {textoWhatsApp}
          </a>
        )}
        {hayMail && (
          <BotonMail
            asunto={mensaje.asunto}
            cuerpo={mensaje.cuerpoMail}
            texto={textoMail}
            etiqueta={`${textoMail}${detalle}`}
            className="boton-contacto boton-contacto--secundario"
          />
        )}
      </div>
      {hayMail && email && <CopiarEmail email={email} />}
    </div>
  );
}
