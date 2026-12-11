import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { RUTA_SUCURSALES } from "../config/rutas";
import { getSucursales, sucursalDeProvincia } from "../services/sucursalesService";
import type { Sucursal } from "../types/sucursal";

/**
 * "Consultalo en la sucursal de <localidad>", si hay una sucursal en la
 * provincia del vehículo. Si no hay, no muestra nada.
 */
export default function SucursalDeProvincia({ provincia }: { provincia: string }) {
  const [sucursal, setSucursal] = useState<Sucursal | undefined>();

  useEffect(() => {
    let activo = true;
    getSucursales()
      .then((lista) => {
        if (activo) setSucursal(sucursalDeProvincia(lista, provincia));
      })
      .catch(() => undefined);
    return () => {
      activo = false;
    };
  }, [provincia]);

  if (!sucursal || !RUTA_SUCURSALES) return null;

  return (
    <p className="detalle__sucursal">
      Consultalo en la sucursal de{" "}
      <Link to={`${RUTA_SUCURSALES}?sucursal=${encodeURIComponent(sucursal.id)}`}>{sucursal.localidad}</Link>
    </p>
  );
}
