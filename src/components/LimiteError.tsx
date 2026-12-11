import { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
  /** Lo que se muestra si algo adentro falla. */
  respaldo: ReactNode;
  children: ReactNode;
}

interface Estado {
  fallo: boolean;
}

/**
 * Si un componente de adentro falla (por ejemplo, el mapa no carga), muestra
 * `respaldo` en su lugar y el resto de la página sigue funcionando.
 */
export default class LimiteError extends Component<Props, Estado> {
  state: Estado = { fallo: false };

  static getDerivedStateFromError(): Estado {
    return { fallo: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (import.meta.env.DEV) console.error("Falló una sección de la página:", error, info.componentStack);
  }

  render() {
    return this.state.fallo ? this.props.respaldo : this.props.children;
  }
}
