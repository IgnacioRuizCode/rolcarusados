import { Link } from "react-router-dom";
import { MARCA } from "../config/marca";
import "./Logo.css";

interface Props {
  onClick?: () => void;
}

/** Estrella de Mercedes-Benz + separador + "Rolcar S.A. / División Usados". Todo es un link al inicio. */
export default function Logo({ onClick }: Props) {
  const { logoMercedes } = MARCA;

  return (
    // Sin aria-label: el nombre accesible sale del contenido ("Mercedes-Benz Rolcar S.A. División Usados").
    <Link to="/" className="logo" onClick={onClick}>
      <img
        className="logo__estrella"
        src={logoMercedes.src}
        alt={logoMercedes.alt}
        width={logoMercedes.ancho}
        height={logoMercedes.alto}
        decoding="async"
      />
      <span className="logo__separador" aria-hidden="true" />
      <span className="logo__nombre">
        <span className="logo__razon-social">{MARCA.razonSocial}</span>
        <span className="logo__division">{MARCA.division}</span>
      </span>
    </Link>
  );
}
