import { useId, useState, type CSSProperties } from "react";
import type { Vehiculo } from "../types/vehiculo";
import {
  AVISO_VALORES_EJEMPLO,
  CONFIG_FINANCIACION,
  TEXTO_LEGAL_SIMULACION,
  type PlanFinanciacion,
} from "../config/financiacion";
import { calcularCuota, rangoAnticipo } from "../utils/financiacion";
import { mensajeConsultaFinanciacion } from "../utils/mensajes";
import { formatearNumero } from "../utils/formato";
import BotonesContacto from "./BotonesContacto";
import "./SimuladorFinanciacion.css";

interface Props {
  vehiculo: Vehiculo;
  /** Link a la publicación, para el mensaje de consulta. */
  urlPublicacion: string;
}

const { planes, anticipoMinimoPct, anticipoMaximoPct, anticipoInicialPct } = CONFIG_FINANCIACION;

const limitar = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

/** Plazo del nuevo plan más cercano al elegido, para no perder la elección al cambiar de plan. */
function plazoMasCercano(plan: PlanFinanciacion, actual: number): number {
  return plan.plazos.reduce((mejor, p) => (Math.abs(p - actual) < Math.abs(mejor - actual) ? p : mejor));
}

const leerMonto = (texto: string): number | undefined => {
  const digitos = texto.replace(/\D/g, "");
  return digitos ? Number(digitos) : undefined;
};

export default function SimuladorFinanciacion({ vehiculo, urlPublicacion }: Props) {
  const { precio, moneda } = vehiculo;
  const id = useId();
  const { minimo, maximo } = rangoAnticipo(precio);

  const [planId, setPlanId] = useState(planes[0].id);
  const plan = planes.find((p) => p.id === planId) ?? planes[0];
  const [plazo, setPlazo] = useState(() => plazoMasCercano(planes[0], 24));
  const [anticipo, setAnticipo] = useState(() => (precio * anticipoInicialPct) / 100);
  /** Texto del campo mientras se escribe; `null` = mostrar el anticipo formateado. */
  const [borrador, setBorrador] = useState<string | null>(null);

  if (!Number.isFinite(precio) || precio <= 0 || planes.length === 0) return null;

  const tna = plan.tna[moneda];
  const resultado = calcularCuota(precio, anticipo, plazo, tna, {
    anticipoMinimoPct,
    anticipoMaximoPct,
    plazos: plan.plazos,
  });

  const valorBorrador = borrador === null ? undefined : leerMonto(borrador);
  const borradorFueraDeRango =
    borrador !== null && (valorBorrador === undefined || valorBorrador < minimo || valorBorrador > maximo);

  const cambiarPlan = (nuevo: PlanFinanciacion) => {
    setPlanId(nuevo.id);
    setPlazo((actual) => plazoMasCercano(nuevo, actual));
  };

  const escribirAnticipo = (texto: string) => {
    setBorrador(texto);
    const n = leerMonto(texto);
    // Recalcula en vivo mientras el número esté dentro del rango.
    if (n !== undefined && n >= minimo && n <= maximo) setAnticipo(n);
  };

  const confirmarAnticipo = () => {
    if (borrador === null) return;
    const n = leerMonto(borrador);
    if (n !== undefined) setAnticipo(limitar(n, minimo, maximo));
    setBorrador(null);
  };

  const dinero = (n: number) => `${moneda} ${formatearNumero(n)}`;
  const porcentaje = Math.round((anticipo / precio) * 100);
  const tnaTexto = `${tna.toLocaleString("es-AR")} %`;

  const consulta = resultado.valido
    ? mensajeConsultaFinanciacion(vehiculo, urlPublicacion, {
        plan: plan.nombre,
        tna,
        anticipo,
        anticipoPct: porcentaje,
        plazoMeses: plazo,
        cuota: resultado.cuota,
      })
    : undefined;

  return (
    <section className="simulador" aria-labelledby={`${id}-titulo`}>
      <header className="simulador__cabecera">
        <h2 id={`${id}-titulo`}>Simulá tu financiación</h2>
        <p className="simulador__aviso">{AVISO_VALORES_EJEMPLO}</p>
      </header>

      <form className="simulador__form" onSubmit={(e) => e.preventDefault()}>
        <fieldset className="simulador__grupo">
          <legend>Plan</legend>
          <div className="simulador__planes">
            {planes.map((p) => (
              <label key={p.id} className="simulador__plan">
                <input
                  type="radio"
                  name={`${id}-plan`}
                  value={p.id}
                  checked={p.id === plan.id}
                  onChange={() => cambiarPlan(p)}
                />
                <span className="simulador__plan-caja">
                  <span className="simulador__plan-nombre">{p.nombre}</span>
                  <span className="simulador__plan-tasa">TNA {p.tna[moneda].toLocaleString("es-AR")} %</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="simulador__grupo">
          <legend>Plazo</legend>
          <div className="simulador__plazos">
            {plan.plazos.map((p) => (
              <label key={p} className="simulador__plazo">
                <input
                  type="radio"
                  name={`${id}-plazo`}
                  value={p}
                  checked={p === plazo}
                  onChange={() => setPlazo(p)}
                />
                <span>
                  {p}
                  <span className="simulador__plazo-unidad"> meses</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="simulador__grupo">
          <div className="simulador__anticipo-cabecera">
            <label htmlFor={`${id}-anticipo`}>Anticipo</label>
            <span className="simulador__porcentaje" aria-hidden="true">
              {porcentaje} % del precio
            </span>
          </div>

          <div className={`simulador__monto${borradorFueraDeRango ? " simulador__monto--error" : ""}`}>
            <span className="simulador__monto-moneda" aria-hidden="true">
              {moneda}
            </span>
            <input
              id={`${id}-anticipo`}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={borrador ?? formatearNumero(anticipo)}
              onChange={(e) => escribirAnticipo(e.target.value)}
              onBlur={confirmarAnticipo}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  confirmarAnticipo();
                }
              }}
              aria-invalid={borradorFueraDeRango || undefined}
              aria-describedby={`${id}-rango`}
            />
          </div>

          <input
            type="range"
            className="simulador__deslizador"
            min={minimo}
            max={maximo}
            step={precio / 100}
            value={limitar(anticipo, minimo, maximo)}
            onChange={(e) => {
              setAnticipo(Number(e.target.value));
              setBorrador(null);
            }}
            aria-label="Anticipo"
            aria-valuetext={`${dinero(anticipo)}, ${porcentaje} % del precio`}
            style={{ "--progreso": `${((anticipo - minimo) / (maximo - minimo || 1)) * 100}%` } as CSSProperties}
          />

          <p id={`${id}-rango`} className={`simulador__rango${borradorFueraDeRango ? " simulador__rango--error" : ""}`}>
            Entre {dinero(minimo)} ({anticipoMinimoPct} %) y {dinero(maximo)} ({anticipoMaximoPct} %)
          </p>
        </div>
      </form>

      <div className="simulador__resultado" aria-live="polite" aria-atomic="true">
        {resultado.valido ? (
          <>
            <p className="simulador__cuota-etiqueta">
              {plazo} cuotas fijas de
            </p>
            <p className="simulador__cuota">
              <span className="simulador__cuota-moneda">{moneda}</span>
              <span className="simulador__cuota-monto">{formatearNumero(resultado.cuota)}</span>
              <span className="simulador__cuota-sufijo">/ mes</span>
            </p>
            <dl className="simulador__detalle">
              <div>
                <dt>Capital financiado</dt>
                <dd>{dinero(resultado.capital)}</dd>
              </div>
              <div>
                {/* El total incluye el anticipo (ver calcularCuota): se aclara para que cierre la cuenta. */}
                <dt>
                  Total a pagar
                  <span className="simulador__aclaracion">(anticipo + cuotas)</span>
                </dt>
                <dd>{dinero(resultado.totalAPagar)}</dd>
              </div>
              <div>
                <dt>Total de intereses</dt>
                <dd>{dinero(resultado.totalIntereses)}</dd>
              </div>
              <div>
                <dt>Tasa</dt>
                <dd>TNA {tnaTexto}</dd>
              </div>
            </dl>
          </>
        ) : (
          <p className="simulador__invalido">Revisá el anticipo y el plazo para ver la cuota.</p>
        )}
      </div>

      {consulta && (
        <BotonesContacto
          mensaje={consulta}
          textoWhatsApp="Consultar financiación por WhatsApp"
          textoMail="Consultar financiación por mail"
          contexto={`con el plan ${plan.nombre} a ${plazo} meses`}
        />
      )}

      <p className="simulador__legal">{TEXTO_LEGAL_SIMULACION}</p>
    </section>
  );
}
