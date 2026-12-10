import { useEffect, useRef, useState } from "react";
import { copiarTexto } from "../utils/portapapeles";
import { IconoCopiar, IconoMail, IconoTilde } from "./Iconos";
import "./BotonesContacto.css";

type Estado = "inicial" | "copiado" | "error";

/**
 * La dirección de mail en su propia fila, siempre en una línea, con un botón
 * para copiarla (por si la persona prefiere escribir desde su propia cuenta).
 */
export default function CopiarEmail({ email }: { email: string }) {
  const [estado, setEstado] = useState<Estado>("inicial");
  const textoRef = useRef<HTMLSpanElement>(null);
  const temporizador = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(temporizador.current), []);

  const copiar = async () => {
    const ok = await copiarTexto(email);
    setEstado(ok ? "copiado" : "error");
    if (!ok && textoRef.current) {
      // Deja la dirección seleccionada para copiarla a mano.
      window.getSelection()?.selectAllChildren(textoRef.current);
    }
    window.clearTimeout(temporizador.current);
    temporizador.current = window.setTimeout(() => setEstado("inicial"), 2500);
  };

  return (
    <div className="copiar-email-contenedor">
      <div className="copiar-email">
        <IconoMail className="copiar-email__icono" />
        <span ref={textoRef} className="copiar-email__direccion">
          {email}
        </span>
        <button
          type="button"
          className={`copiar-email__boton${estado === "copiado" ? " es-copiado" : ""}`}
          onClick={copiar}
          aria-label={`Copiar la dirección de mail ${email}`}
          title="Copiar dirección"
        >
          {estado === "copiado" ? <IconoTilde /> : <IconoCopiar />}
        </button>
        <span className="solo-lectores" role="status">
          {estado === "copiado" && "Dirección de mail copiada."}
          {estado === "error" && "No se pudo copiar: la dirección quedó seleccionada para copiarla a mano."}
        </span>
      </div>
    </div>
  );
}
