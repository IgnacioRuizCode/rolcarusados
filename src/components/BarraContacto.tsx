import { atributosLink, etiquetaLink, linkMail, linkWhatsApp } from "../utils/contacto";
import type { Mensaje } from "../utils/mensajes";
import BotonMail from "./BotonMail";
import IconoWhatsApp from "./IconoWhatsApp";
import "./BarraContacto.css";

interface Props {
  mensaje: Mensaje;
  /** Para el aria-label: "por el Mercedes-Benz Sprinter 2022". */
  contexto: string;
}

/**
 * Barra fija abajo con WhatsApp y Mail, solo en celular (en pantallas grandes
 * los botones ya están a la vista en la columna fija del detalle).
 */
export default function BarraContacto({ mensaje, contexto }: Props) {
  const whatsapp = linkWhatsApp(mensaje.texto);
  const mail = linkMail(mensaje.asunto, mensaje.cuerpoMail);

  if (!whatsapp && !mail) return null;

  return (
    <nav className="barra-contacto" aria-label="Contacto rápido">
      {whatsapp && (
        <a
          {...atributosLink(whatsapp)}
          className="barra-contacto__boton barra-contacto__boton--principal"
          aria-label={etiquetaLink(`WhatsApp: consultar ${contexto}`, whatsapp)}
        >
          <IconoWhatsApp />
          WhatsApp
        </a>
      )}
      {mail && (
        <BotonMail
          asunto={mensaje.asunto}
          cuerpo={mensaje.cuerpoMail}
          texto="Mail"
          etiqueta={`Mail: consultar ${contexto}`}
          className="barra-contacto__boton"
          alinear="fin"
        />
      )}
    </nav>
  );
}
