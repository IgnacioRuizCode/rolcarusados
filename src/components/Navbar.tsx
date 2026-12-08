import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import gsap from "gsap";
import { usePrefiereMenosMovimiento } from "../hooks/usePrefiereMenosMovimiento";
import "./Navbar.css";

interface EnlaceNav {
  etiqueta: string;
  destino: string;
  activo: (ruta: string, hash: string) => boolean;
}

const ENLACES: EnlaceNav[] = [
  { etiqueta: "Inicio", destino: "/", activo: (r, h) => r === "/" && h !== "#usados" },
  { etiqueta: "Usados", destino: "/#usados", activo: (r, h) => r === "/" && h === "#usados" },
  { etiqueta: "Nosotros", destino: "/nosotros", activo: (r) => r === "/nosotros" },
  { etiqueta: "Contacto", destino: "/contacto", activo: (r) => r === "/contacto" },
];

/** Píxeles de scroll a partir de los cuales la barra deja de ser transparente. */
const UMBRAL_SOLIDA = 16;
/** Píxeles de scroll a partir de los cuales se oculta al bajar. */
const UMBRAL_OCULTAR = 120;

export default function Navbar() {
  const { pathname, hash } = useLocation();
  const menosMovimiento = usePrefiereMenosMovimiento();

  const [solida, setSolida] = useState(false);
  const [oculta, setOculta] = useState(false);
  const [menuAbierto, setMenuAbierto] = useState(false);

  const raizRef = useRef<HTMLElement>(null);
  const botonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const fondoRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  // Transparente arriba / sólida al scrollear; se oculta al bajar y vuelve al subir.
  useEffect(() => {
    let ultimoY = window.scrollY;
    let pendiente = false;

    const actualizar = () => {
      const y = window.scrollY;
      setSolida(y > UMBRAL_SOLIDA);
      if (Math.abs(y - ultimoY) > 4) {
        setOculta(y > ultimoY && y > UMBRAL_OCULTAR);
        ultimoY = y;
      }
      pendiente = false;
    };

    const alScrollear = () => {
      if (!pendiente) {
        pendiente = true;
        requestAnimationFrame(actualizar);
      }
    };

    actualizar();
    window.addEventListener("scroll", alScrollear, { passive: true });
    return () => window.removeEventListener("scroll", alScrollear);
  }, []);

  // Timeline del menú móvil: panel que se desliza y links escalonados.
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.set(panelRef.current, { xPercent: 100, autoAlpha: 0 });
      gsap.set(fondoRef.current, { autoAlpha: 0 });

      timelineRef.current = gsap
        .timeline({ paused: true })
        .to(fondoRef.current, { autoAlpha: 1, duration: 0.3, ease: "power1.out" }, 0)
        .to(panelRef.current, { xPercent: 0, autoAlpha: 1, duration: 0.55, ease: "power3.out" }, 0)
        .from(
          ".navbar__panel-link",
          { y: 24, autoAlpha: 0, duration: 0.45, stagger: 0.07, ease: "power2.out" },
          0.15,
        );
    }, raizRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const tl = timelineRef.current;
    if (!tl) return;

    if (menosMovimiento) {
      tl.pause().progress(menuAbierto ? 1 : 0);
    } else if (menuAbierto) {
      tl.timeScale(1).play();
    } else {
      tl.timeScale(1.8).reverse();
    }

    document.body.style.overflow = menuAbierto ? "hidden" : "";
    if (menuAbierto) {
      panelRef.current?.querySelector<HTMLAnchorElement>("a")?.focus();
    }
  }, [menuAbierto, menosMovimiento]);

  // Cerrar con Escape.
  useEffect(() => {
    if (!menuAbierto) return;
    const alPresionar = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuAbierto(false);
        botonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", alPresionar);
    return () => document.removeEventListener("keydown", alPresionar);
  }, [menuAbierto]);

  useEffect(() => () => {
    document.body.style.overflow = "";
  }, []);

  const clases = [
    "navbar",
    solida || menuAbierto ? "navbar--solida" : "",
    oculta && !menuAbierto ? "navbar--oculta" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const cerrarMenu = () => setMenuAbierto(false);

  return (
    <header ref={raizRef} className={clases}>
      <nav className="navbar__barra contenedor" aria-label="Principal">
        <Link to="/" className="navbar__logo" onClick={cerrarMenu}>
          <span className="navbar__logo-marca">Rolcar</span>
          <span className="navbar__logo-sub">Usados</span>
        </Link>

        <ul className="navbar__links">
          {ENLACES.map((enlace) => (
            <li key={enlace.destino}>
              <Link
                to={enlace.destino}
                className="navbar__link"
                aria-current={enlace.activo(pathname, hash) ? "page" : undefined}
              >
                {enlace.etiqueta}
              </Link>
            </li>
          ))}
        </ul>

        <button
          ref={botonRef}
          type="button"
          className={`navbar__boton${menuAbierto ? " navbar__boton--abierto" : ""}`}
          aria-expanded={menuAbierto}
          aria-controls="menu-movil"
          onClick={() => setMenuAbierto((abierto) => !abierto)}
        >
          <span className="solo-lectores">{menuAbierto ? "Cerrar menú" : "Abrir menú"}</span>
          <span className="navbar__boton-linea" aria-hidden="true" />
          <span className="navbar__boton-linea" aria-hidden="true" />
        </button>
      </nav>

      <div ref={fondoRef} className="navbar__fondo" onClick={cerrarMenu} aria-hidden="true" />

      <div ref={panelRef} id="menu-movil" className="navbar__panel">
        <ul>
          {ENLACES.map((enlace) => (
            <li key={enlace.destino}>
              <Link
                to={enlace.destino}
                className="navbar__panel-link"
                aria-current={enlace.activo(pathname, hash) ? "page" : undefined}
                onClick={cerrarMenu}
              >
                {enlace.etiqueta}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}
