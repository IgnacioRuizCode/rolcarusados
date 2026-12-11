/**
 * Textos oficiales de Rolcar para la página Nosotros.
 * Se copian tal cual: no cambiar palabras ni agregar datos de la empresa
 * (años, cifras, premios) que el cliente no haya provisto.
 */
export const NOSOTROS = {
  titulo: {
    inicio: "Rolcar Usados.",
    resaltado: "Confianza que se renueva.",
  },

  parrafo:
    "En Rolcar Usados seleccionamos cada vehículo bajo estrictos estándares de calidad, priorizando seguridad, transparencia y excelencia en el servicio. Contamos con trayectoria en el mercado automotor y un equipo especializado que acompaña a cada cliente en todo el proceso de compra, brindando asesoramiento claro y profesional.",

  compromiso:
    "Nuestro compromiso es que cada persona que nos elige encuentre no solo un vehículo, sino la tranquilidad de realizar una operación segura y respaldada.",

  vision: {
    titulo: "Nuestra visión",
    texto:
      "Ser referentes en el mercado de vehículos usados de la región, distinguiéndonos por la calidad de nuestras unidades, la transparencia en cada operación y la atención personalizada. Trabajamos día a día para construir relaciones a largo plazo con nuestros clientes, basadas en la confianza, el profesionalismo y el cumplimiento de cada compromiso asumido.",
  },

  /** "Lo que nos define": cada frase sale textual de los párrafos de arriba. */
  valores: [
    {
      titulo: "Calidad",
      frase: "Seleccionamos cada vehículo bajo estrictos estándares de calidad.",
    },
    {
      titulo: "Seguridad",
      frase: "La tranquilidad de realizar una operación segura y respaldada.",
    },
    {
      titulo: "Transparencia",
      frase: "La transparencia en cada operación.",
    },
    {
      titulo: "Atención personalizada",
      frase: "Un equipo especializado que acompaña a cada cliente en todo el proceso de compra.",
    },
  ],
} as const;
