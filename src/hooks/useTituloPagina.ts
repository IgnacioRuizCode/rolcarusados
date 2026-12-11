import { useEffect } from "react";
import { MARCA, tituloPagina } from "../config/marca";

/** Pone "<pagina> | Rolcar S.A. División Usados" en la pestaña mientras la página está abierta. */
export function useTituloPagina(pagina: string) {
  useEffect(() => {
    document.title = tituloPagina(pagina);
    return () => {
      document.title = MARCA.tituloSitio;
    };
  }, [pagina]);
}
