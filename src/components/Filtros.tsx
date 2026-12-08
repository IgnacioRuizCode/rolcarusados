import { useEffect, useId, useRef, type KeyboardEvent as KeyboardEventReact } from "react";
import type { Moneda, OpcionesFiltros, TipoVehiculo } from "../types/vehiculo";
import { RANGOS_KM, contarFiltrosActivos, type ValoresFiltros } from "../utils/filtrosUrl";
import { formatearNumero } from "../utils/formato";
import "./Filtros.css";

interface Props {
  valores: ValoresFiltros;
  opciones: OpcionesFiltros;
  cantidadResultados: number;
  /** En celular el panel se abre como diálogo; en escritorio siempre está visible. */
  abierto: boolean;
  esEscritorio: boolean;
  onCambiar: (cambios: Partial<ValoresFiltros>) => void;
  onLimpiar: () => void;
  onCerrar: () => void;
}

const SELECTOR_FOCO =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function Filtros({
  valores,
  opciones,
  cantidadResultados,
  abierto,
  esEscritorio,
  onCambiar,
  onLimpiar,
  onCerrar,
}: Props) {
  const id = useId();
  const panelRef = useRef<HTMLElement>(null);
  const esModal = abierto && !esEscritorio;
  const activos = contarFiltrosActivos(valores);

  // Diálogo en celular: bloquear el scroll de fondo, enfocar el panel y cerrar con Escape.
  useEffect(() => {
    if (!esModal) return;

    document.body.style.overflow = "hidden";
    panelRef.current?.querySelector<HTMLElement>(SELECTOR_FOCO)?.focus();

    const alPresionar = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCerrar();
    };
    document.addEventListener("keydown", alPresionar);

    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", alPresionar);
    };
  }, [esModal, onCerrar]);

  // Mantener el foco dentro del panel mientras está abierto como diálogo.
  const atraparFoco = (e: KeyboardEventReact<HTMLElement>) => {
    if (!esModal || e.key !== "Tab" || !panelRef.current) return;
    const enfocables = [...panelRef.current.querySelectorAll<HTMLElement>(SELECTOR_FOCO)];
    const primero = enfocables[0];
    const ultimo = enfocables[enfocables.length - 1];
    if (e.shiftKey && document.activeElement === primero) {
      e.preventDefault();
      ultimo?.focus();
    } else if (!e.shiftKey && document.activeElement === ultimo) {
      e.preventDefault();
      primero?.focus();
    }
  };

  const aniosDesde = opciones.anios
    .filter((a) => valores.hasta === undefined || a <= valores.hasta)
    .toSorted((a, b) => a - b);
  const aniosHasta = opciones.anios.filter((a) => valores.desde === undefined || a >= valores.desde);
  const leerAnio = (valor: string) => (valor ? Number(valor) : undefined);

  const textoResultados = `${cantidadResultados} ${cantidadResultados === 1 ? "resultado" : "resultados"}`;

  return (
    <>
      <div
        className={`filtros-fondo${esModal ? " filtros-fondo--visible" : ""}`}
        onClick={onCerrar}
        aria-hidden="true"
      />

      <aside
        ref={panelRef}
        id="panel-filtros"
        className={`filtros${abierto ? " filtros--abierto" : ""}`}
        role={esModal ? "dialog" : undefined}
        aria-modal={esModal || undefined}
        aria-labelledby={`${id}-titulo`}
        onKeyDown={atraparFoco}
      >
        <div className="filtros__cabecera">
          <h2 id={`${id}-titulo`} className="filtros__titulo">
            Filtros
          </h2>
          {activos > 0 && (
            <button type="button" className="filtros__limpiar-texto" onClick={onLimpiar}>
              Limpiar
            </button>
          )}
          <button type="button" className="filtros__cerrar" onClick={onCerrar}>
            <span className="solo-lectores">Cerrar filtros</span>
            <span aria-hidden="true">×</span>
          </button>
        </div>

        <form className="filtros__cuerpo" onSubmit={(e) => e.preventDefault()}>
          <div className="filtros__campo">
            <label htmlFor={`${id}-marca`}>Marca</label>
            <select
              id={`${id}-marca`}
              value={valores.marca}
              onChange={(e) => onCambiar({ marca: e.target.value })}
            >
              <option value="">Todas las marcas</option>
              {opciones.marcas.map((marca) => (
                <option key={marca} value={marca}>
                  {marca}
                </option>
              ))}
            </select>
          </div>

          <div className="filtros__campo">
            <label htmlFor={`${id}-tipo`}>Tipo</label>
            <select
              id={`${id}-tipo`}
              value={valores.tipo}
              onChange={(e) => onCambiar({ tipo: e.target.value as TipoVehiculo | "" })}
            >
              <option value="">Todos los tipos</option>
              {opciones.tipos.map((tipo) => (
                <option key={tipo} value={tipo}>
                  {tipo}
                </option>
              ))}
            </select>
          </div>

          <div className="filtros__campo">
            <label htmlFor={`${id}-provincia`}>Provincia</label>
            <select
              id={`${id}-provincia`}
              value={valores.provincia}
              onChange={(e) => onCambiar({ provincia: e.target.value })}
            >
              <option value="">Todas las provincias</option>
              {opciones.provincias.map((provincia) => (
                <option key={provincia} value={provincia}>
                  {provincia}
                </option>
              ))}
            </select>
          </div>

          <fieldset className="filtros__grupo">
            <legend>Año</legend>
            <div className="filtros__par">
              <div className="filtros__campo">
                <label htmlFor={`${id}-desde`}>Desde</label>
                <select
                  id={`${id}-desde`}
                  value={valores.desde ?? ""}
                  onChange={(e) => onCambiar({ desde: leerAnio(e.target.value) })}
                >
                  <option value="">Cualquiera</option>
                  {aniosDesde.map((anio) => (
                    <option key={anio} value={anio}>
                      {anio}
                    </option>
                  ))}
                </select>
              </div>
              <div className="filtros__campo">
                <label htmlFor={`${id}-hasta`}>Hasta</label>
                <select
                  id={`${id}-hasta`}
                  value={valores.hasta ?? ""}
                  onChange={(e) => onCambiar({ hasta: leerAnio(e.target.value) })}
                >
                  <option value="">Cualquiera</option>
                  {aniosHasta.map((anio) => (
                    <option key={anio} value={anio}>
                      {anio}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </fieldset>

          <div className="filtros__campo">
            <label htmlFor={`${id}-km`}>Kilómetros</label>
            <select
              id={`${id}-km`}
              value={valores.km}
              onChange={(e) => onCambiar({ km: e.target.value })}
            >
              <option value="">Cualquier kilometraje</option>
              {RANGOS_KM.map((rango) => (
                <option key={rango.id} value={rango.id}>
                  {rango.etiqueta}
                </option>
              ))}
            </select>
          </div>

          <fieldset className="filtros__grupo">
            <legend>Precio</legend>
            <div className="filtros__monedas" role="radiogroup" aria-label="Moneda">
              {(["", ...opciones.monedas] as const).map((moneda) => (
                <label key={moneda || "todas"} className="filtros__moneda">
                  <input
                    type="radio"
                    name={`${id}-moneda`}
                    value={moneda}
                    checked={valores.moneda === moneda}
                    onChange={() =>
                      // Al cambiar de moneda los montos dejan de tener sentido: se borran.
                      onCambiar({ moneda: moneda as Moneda | "", precioMin: undefined, precioMax: undefined })
                    }
                  />
                  <span>{moneda || "Todas"}</span>
                </label>
              ))}
            </div>

            <div className="filtros__par">
              <CampoPrecio
                id={`${id}-pmin`}
                etiqueta="Mínimo"
                moneda={valores.moneda}
                valor={valores.precioMin}
                onConfirmar={(precioMin) => onCambiar({ precioMin })}
              />
              <CampoPrecio
                id={`${id}-pmax`}
                etiqueta="Máximo"
                moneda={valores.moneda}
                valor={valores.precioMax}
                onConfirmar={(precioMax) => onCambiar({ precioMax })}
              />
            </div>
            {!valores.moneda && (
              <p className="filtros__ayuda">Elegí ARS o USD para filtrar por precio.</p>
            )}
          </fieldset>

          <label className="filtros__interruptor">
            <span>Ocultar vendidos</span>
            <input
              type="checkbox"
              role="switch"
              checked={valores.ocultarVendidos}
              onChange={(e) => onCambiar({ ocultarVendidos: e.target.checked })}
            />
            <span className="filtros__interruptor-pista" aria-hidden="true" />
          </label>
        </form>

        <div className="filtros__pie">
          <button
            type="button"
            className="filtros__boton filtros__boton--secundario"
            onClick={onLimpiar}
            disabled={activos === 0}
          >
            Limpiar
          </button>
          <button type="button" className="filtros__boton" onClick={onCerrar}>
            Ver {textoResultados}
          </button>
        </div>
      </aside>
    </>
  );
}

interface PropsCampoPrecio {
  id: string;
  etiqueta: string;
  moneda: Moneda | "";
  valor?: number;
  onConfirmar: (valor: number | undefined) => void;
}

/**
 * Campo de monto: se aplica al salir del campo o con Enter, no en cada tecla,
 * para no llenar el historial del navegador mientras se escribe.
 */
function CampoPrecio({ id, etiqueta, moneda, valor, onConfirmar }: PropsCampoPrecio) {
  const ref = useRef<HTMLInputElement>(null);
  const mostrar = (n?: number) => (n === undefined ? "" : formatearNumero(n));

  // Si el valor cambia desde afuera (atrás/adelante, limpiar), se refleja en el campo.
  useEffect(() => {
    const campo = ref.current;
    if (campo && document.activeElement !== campo) campo.value = mostrar(valor);
  }, [valor]);

  const confirmar = () => {
    const campo = ref.current;
    if (!campo) return;
    const digitos = campo.value.replace(/\D/g, "");
    const nuevo = digitos ? Number(digitos) : undefined;
    campo.value = mostrar(nuevo);
    if (nuevo !== valor) onConfirmar(nuevo);
  };

  return (
    <div className="filtros__campo">
      <label htmlFor={id}>
        {etiqueta}
        {moneda && <span className="solo-lectores"> en {moneda}</span>}
      </label>
      <div className="filtros__monto">
        {moneda && (
          <span className="filtros__monto-moneda" aria-hidden="true">
            {moneda}
          </span>
        )}
        <input
          ref={ref}
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          placeholder={moneda ? "Sin límite" : "—"}
          defaultValue={mostrar(valor)}
          disabled={!moneda}
          onBlur={confirmar}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              confirmar();
            }
          }}
        />
      </div>
    </div>
  );
}
