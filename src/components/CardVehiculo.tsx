import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import type { Vehiculo } from "../types/vehiculo";
import { formatearKm, formatearNumero } from "../utils/formato";
import "./CardVehiculo.css";

interface Props {
  vehiculo: Vehiculo;
}

export default function CardVehiculo({ vehiculo }: Props) {
  const { id, marca, modelo, version, anio, km, provincia, precio, moneda, estado, imagenes } =
    vehiculo;
  const { pathname, search } = useLocation();
  const vendido = estado === "vendido";
  const titulo = `${marca} ${modelo}`;
  // Se usa tal cual venga: ruta local (/img/...) o URL completa (https://...).
  const foto = imagenes[0];
  // Guarda qué foto falló; si cambia la foto, se vuelve a intentar.
  const [fotoFallida, setFotoFallida] = useState<string | null>(null);
  const mostrarFoto = Boolean(foto) && foto !== fotoFallida;

  return (
    <article className={`card${vendido ? " card--vendido" : ""}`}>
      <Link
        to={`/vehiculo/${id}`}
        // El detalle usa esto para volver al listado con los mismos filtros.
        state={{ volverA: `${pathname}${search}` }}
        className="card__enlace"
      >
        <div className="card__foto">
          {mostrarFoto ? (
            <>
              {/* Fondo: la misma foto difuminada para rellenar el espacio que deja "contain". */}
              <img
                className="card__foto-fondo"
                src={foto}
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setFotoFallida(foto)}
              />
              <img
                className="card__foto-principal"
                src={foto}
                alt={`${titulo} ${anio}`}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setFotoFallida(foto)}
                width={800}
                height={600}
              />
            </>
          ) : (
            <div className="card__sin-foto" role="img" aria-label={`${titulo}: foto no disponible`}>
              <span aria-hidden="true">Foto próximamente</span>
            </div>
          )}
          {vendido && <span className="card__etiqueta">Vendido</span>}
        </div>

        <div className="card__cuerpo">
          <p className="card__marca">{marca}</p>
          <h3 className="card__modelo">{modelo}</h3>
          <p className="card__version">{version ?? " "}</p>

          <dl className="card__datos">
            <div>
              <dt>Año</dt>
              <dd>{anio}</dd>
            </div>
            <div>
              <dt>Kilómetros</dt>
              <dd>{formatearKm(km)}</dd>
            </div>
            <div>
              <dt>Provincia</dt>
              <dd>{provincia}</dd>
            </div>
          </dl>

          <p className="card__precio">
            <span className="solo-lectores">{vendido ? "Precio de venta: " : "Precio: "}</span>
            <span className="card__moneda">{moneda}</span>
            <span className="card__monto">{formatearNumero(precio)}</span>
          </p>
        </div>
      </Link>
    </article>
  );
}
