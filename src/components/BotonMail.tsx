import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { atributosLink, etiquetaLink, linkGmail, linkMail, linkOutlook } from "../utils/contacto";
import { pedirRevisionFlotantes } from "../utils/flotantes";
import { copiarTexto } from "../utils/portapapeles";
import { IconoDesplegar, IconoMail } from "./Iconos";
import "./BotonesContacto.css";

interface Props {
  asunto: string;
  cuerpo: string;
  /** Texto visible del botón. */
  texto: string;
  /** Nombre accesible completo (debe empezar con el texto visible). */
  etiqueta?: string;
  /** Clases del botón, para que conserve el estilo de donde se usa. */
  className: string;
  /** Hacia qué lado del botón se alinea el menú. */
  alinear?: "inicio" | "fin";
  /** Si devuelve `false`, no abre nada (por ejemplo, un formulario con errores). */
  antesDeAbrir?: () => boolean;
}

/** Alto aproximado del menú, para decidir si se abre hacia abajo o hacia arriba. */
const ALTO_MENU_ESTIMADO = 250;

/**
 * Botón de mail que funciona aunque la compu no tenga un programa de correo:
 * - En celulares y tablets (pointer: coarse) es un `mailto:` común: el sistema
 *   siempre tiene una app de correo.
 * - En escritorio abre un menú con Gmail, Outlook, el programa de correo
 *   (`mailto:`) y "Copiar mensaje".
 */
export default function BotonMail({
  asunto,
  cuerpo,
  texto,
  etiqueta = texto,
  className,
  alinear = "inicio",
  antesDeAbrir,
}: Props) {
  const tactil = useMediaQuery("(pointer: coarse)");
  const id = useId();
  const raizRef = useRef<HTMLDivElement>(null);
  const botonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const temporizador = useRef<number | undefined>(undefined);
  const [abierto, setAbierto] = useState(false);
  const [haciaArriba, setHaciaArriba] = useState(false);
  const [copiado, setCopiado] = useState<"no" | "si" | "error">("no");

  const mailto = linkMail(asunto, cuerpo);
  const gmail = linkGmail(asunto, cuerpo);
  const outlook = linkOutlook(asunto, cuerpo);

  // Cierra con clic o toque afuera, y si el foco sale del menú (Tab).
  useEffect(() => {
    if (!abierto) return;
    const alTocarAfuera = (e: PointerEvent) => {
      if (!raizRef.current?.contains(e.target as Node)) setAbierto(false);
    };
    const alSalirElFoco = (e: FocusEvent) => {
      if (e.relatedTarget && !raizRef.current?.contains(e.relatedTarget as Node)) setAbierto(false);
    };
    const raiz = raizRef.current;
    document.addEventListener("pointerdown", alTocarAfuera);
    raiz?.addEventListener("focusout", alSalirElFoco);
    menuRef.current?.querySelector<HTMLElement>("a, button")?.focus();
    return () => {
      document.removeEventListener("pointerdown", alTocarAfuera);
      raiz?.removeEventListener("focusout", alSalirElFoco);
    };
  }, [abierto]);

  // Los botones flotantes se apartan si el menú les queda encima.
  useEffect(() => {
    pedirRevisionFlotantes();
  }, [abierto]);

  useEffect(() => () => window.clearTimeout(temporizador.current), []);

  if (!mailto) return null;

  const puedeAbrir = () => !antesDeAbrir || antesDeAbrir();

  if (tactil) {
    return (
      <a
        {...atributosLink(mailto)}
        className={className}
        aria-label={etiqueta}
        onClick={(e) => {
          if (!puedeAbrir()) e.preventDefault();
        }}
      >
        <IconoMail />
        {texto}
      </a>
    );
  }

  const alternar = () => {
    if (abierto) {
      setAbierto(false);
      return;
    }
    if (!puedeAbrir()) return;
    const caja = raizRef.current?.getBoundingClientRect();
    setHaciaArriba(
      Boolean(caja && caja.bottom + ALTO_MENU_ESTIMADO > window.innerHeight && caja.top > ALTO_MENU_ESTIMADO),
    );
    setCopiado("no");
    setAbierto(true);
  };

  const cerrarYVolver = () => {
    setAbierto(false);
    botonRef.current?.focus();
  };

  const alPresionarTecla = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!abierto) return;
    if (e.key === "Escape") {
      e.preventDefault();
      cerrarYVolver();
      return;
    }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const opciones = Array.from(menuRef.current?.querySelectorAll<HTMLElement>("a, button") ?? []);
    if (opciones.length === 0) return;
    e.preventDefault();
    const actual = opciones.indexOf(document.activeElement as HTMLElement);
    const paso = e.key === "ArrowDown" ? 1 : -1;
    opciones[(actual + paso + opciones.length) % opciones.length].focus();
  };

  const copiarMensaje = async () => {
    const ok = await copiarTexto(`Asunto: ${asunto}\n\n${cuerpo}`);
    setCopiado(ok ? "si" : "error");
    window.clearTimeout(temporizador.current);
    temporizador.current = window.setTimeout(() => setCopiado("no"), 2500);
  };

  /** Al elegir un link se cierra el menú (el link sigue su curso). */
  const alElegir = () => setAbierto(false);

  const opcionesWeb = [
    { href: gmail, texto: "Abrir en Gmail" },
    { href: outlook, texto: "Abrir en Outlook" },
  ];

  return (
    <div ref={raizRef} className="boton-mail" onKeyDown={alPresionarTecla}>
      <button
        ref={botonRef}
        type="button"
        className={className}
        aria-label={etiqueta}
        aria-expanded={abierto}
        aria-controls={`${id}-menu`}
        onClick={alternar}
      >
        <IconoMail />
        {texto}
        <IconoDesplegar className="boton-mail__flecha" />
      </button>

      {abierto && (
        <ul
          ref={menuRef}
          id={`${id}-menu`}
          className={[
            "boton-mail__menu",
            haciaArriba ? "boton-mail__menu--arriba" : "",
            alinear === "fin" ? "boton-mail__menu--fin" : "",
          ]
            .filter(Boolean)
            .join(" ")}
          aria-label="Cómo querés enviar el mail"
          data-sin-flotantes=""
        >
          {opcionesWeb.map(
            (opcion) =>
              opcion.href && (
                <li key={opcion.texto}>
                  <a
                    {...atributosLink(opcion.href)}
                    className="boton-mail__opcion"
                    aria-label={etiquetaLink(opcion.texto, opcion.href)}
                    onClick={alElegir}
                  >
                    {opcion.texto}
                  </a>
                </li>
              ),
          )}
          <li>
            <a {...atributosLink(mailto)} className="boton-mail__opcion" onClick={alElegir}>
              Usar mi programa de correo
            </a>
          </li>
          <li>
            <button type="button" className="boton-mail__opcion" onClick={copiarMensaje}>
              {copiado === "si" ? "Copiado" : copiado === "error" ? "No se pudo copiar" : "Copiar mensaje"}
            </button>
            <span className="solo-lectores" role="status">
              {copiado === "si" && "Asunto y mensaje copiados."}
            </span>
          </li>
        </ul>
      )}
    </div>
  );
}
