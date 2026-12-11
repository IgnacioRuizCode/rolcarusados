import type { HorarioSemanal } from "./horario";

export interface Sucursal {
  id: string;
  nombre: string;
  localidad: string;
  provincia: string;
  direccion: string;
  /** Como se muestra: "0381 410-6650". El link tel: se arma con linkTelefono(). */
  telefono: string;
  /** Coordenadas del pin del negocio en Google Maps. */
  lat: number;
  lng: number;
  /** Ficha del negocio en Google Maps. */
  urlMapa: string;
  horario: HorarioSemanal;
  /**
   * Opcional: WhatsApp propio de la sucursal. Si no está, se usa
   * VITE_WHATSAPP_NUMBER (nunca escribir el número general acá).
   */
  whatsapp?: string;
}
