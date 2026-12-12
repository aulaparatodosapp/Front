
const IMAGEN_PREDETERMINADA =
  "/images/home/hero-educacion.jpg";

const imagenesCursos: Record<string, string> = {
  "informatica general": "informatica.jpg",
  "introduccion a la informatica": "informatica.jpg",
  "herramientas de oficina": "ofimatica.jpg",
  "internet y seguridad digital": "seguridad-digital.jpg",
  "herramientas digitales": "herramientas-digitales.jpg",
  "diseno digital": "diseño-digital.jpg",
  "programacion": "programación.jpg",
  "introduccion a la programacion": "programación.jpg",
  "desarrollo web": "desarrollo-web.jpg",
  "analisis de datos": "análisis-de-datos.jpg",
  "desarrollo de proyectos digitales": "proyectos-digitales.jpg",
};

function normalizarTexto(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function obtenerImagenCurso(
  nombre: string,
  imagen?: string | null
): string {
  const imagenActual = imagen?.trim();

  // Respetar la imagen configurada por el administrador.
  if (
    imagenActual &&
    imagenActual !== IMAGEN_PREDETERMINADA
  ) {
    return imagenActual;
  }

  // Buscar una imagen local según el nombre del curso.
  const archivo = imagenesCursos[normalizarTexto(nombre)];

  return archivo
    ? `/images/courses/${archivo}`
    : IMAGEN_PREDETERMINADA;
}
