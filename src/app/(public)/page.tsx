
import Image from "next/image";
import Link from "next/link";
import { mockCourses } from "@/data/mockData";
import type { CourseCategory, CourseLevel } from "@/types";

// CURSOS
const cursos = mockCourses;

// CATEGORÍAS
const categorias: {
  nombre: CourseCategory;
  descripcion: string;
  imagen: string;
}[] = [
  {
    nombre: "Informática",
    descripcion:
      "Domina los fundamentos de la informática y la seguridad digital.",
    imagen: "/images/courses/informatica.jpg",
  },
  {
    nombre: "Ofimática y productividad",
    descripcion:
      "Mejora tu productividad con herramientas de oficina y recursos digitales.",
    imagen: "/images/courses/ofimatica.jpg",
  },
  {
    nombre: "Diseño",
    descripcion:
      "Desarrolla tu creatividad y crea proyectos visuales.",
    imagen: "/images/courses/diseño-digital.jpg",
  },
  {
    nombre: "Programación",
    descripcion:
      "Aprende a programar y desarrollar sitios web.",
    imagen: "/images/courses/programación.jpg",
  },
  {
    nombre: "Análisis de datos",
    descripcion:
      "Organiza, interpreta y visualiza información.",
    imagen: "/images/courses/análisis-de-datos.jpg",
  },
  {
    nombre: "Tecnología",
    descripcion:
      "Desarrolla soluciones y proyectos digitales.",
    imagen: "/images/courses/proyectos-digitales.jpg",
  },
];

// COLORES DE LOS NIVELES
const coloresNivel: Record<
  CourseLevel,
  { backgroundColor: string; color: string }
> = {
  Básico: {
    backgroundColor: "#dcfce7",
    color: "#166534",
  },
  Intermedio: {
    backgroundColor: "#dbeafe",
    color: "#1e40af",
  },
  Avanzado: {
    backgroundColor: "#f3e8ff",
    color: "#6b21a8",
  },
};

// COLORES DE LAS CATEGORÍAS
const coloresCategoria: Record<
  CourseCategory,
  { backgroundColor: string; color: string }
> = {
  Informática: {
    backgroundColor: "#e0f2fe",
    color: "#075985",
  },
  "Ofimática y productividad": {
    backgroundColor: "#fef3c7",
    color: "#92400e",
  },
  Diseño: {
    backgroundColor: "#fce7f3",
    color: "#9d174d",
  },
  Programación: {
    backgroundColor: "#e0e7ff",
    color: "#3730a3",
  },
  "Análisis de datos": {
    backgroundColor: "#ccfbf1",
    color: "#115e59",
  },
  Tecnología: {
    backgroundColor: "#ffedd5",
    color: "#9a3412",
  },
};

// ESTILO GENERAL DE LAS ETIQUETAS
const estiloEtiqueta = {
  display: "inline-flex",
  alignItems: "center",
  width: "fit-content",
  borderRadius: "9999px",
  padding: "4px 12px",
  fontSize: "12px",
  fontWeight: 600,
  lineHeight: "18px",
};

export default function HomePage() {
  return (
    <div className="w-full bg-white">

      {/* BIENVENIDA */}

      <section className="w-full bg-slate-100">
        <div className="home-hero mx-auto max-w-7xl px-6 py-16">

          {/* TEXTO */}

          <div className="home-hero-text">
            <span className="inline-block rounded-full bg-slate-200 px-4 py-2 text-sm font-semibold text-slate-700">
              Educación para todos
            </span>

            <h1 className="mt-6 text-4xl font-extrabold leading-tight text-slate-900 md:text-5xl">
              Aprende hoy,
              <span className="block text-slate-600">
                construye tu futuro.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
              Descubre nuevas oportunidades de aprendizaje con nuestros
              nueve cursos organizados en seis categorías y tres niveles:
              básico, intermedio y avanzado.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/cursos"
                className="rounded-lg bg-slate-900 px-7 py-3 font-semibold text-white transition hover:bg-slate-700"
              >
                Explorar cursos
              </Link>

              <Link
                href="/#nosotros"
                className="rounded-lg border border-slate-300 bg-white px-7 py-3 font-semibold text-slate-900 transition hover:bg-slate-50"
              >
                Conoce nuestra misión
              </Link>
            </div>
          </div>

          {/* IMAGEN DEL HERO */}

          <div className="home-hero-image overflow-hidden rounded-2xl shadow-md">
            <Image
              src="/images/home/hero-educacion.jpg"
              alt="Estudiantes aprendiendo juntos"
              width={600}
              height={400}
              priority
              className="block h-80 w-full object-cover"
            />
          </div>

        </div>
      </section>

      {/* NIVELES DE APRENDIZAJE */}

      <section className="mx-auto max-w-7xl px-6 py-12">
        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(min(100%, 250px), 1fr))",
            gap: "20px",
          }}
        >

          {/* NIVEL BÁSICO */}

          <div
            className="rounded-xl p-6 text-center"
            style={{
              backgroundColor: "#f0fdf4",
              border: "1px solid #bbf7d0",
            }}
          >
            <h2 className="font-bold text-slate-900">
              {cursos.filter(
                (curso) => curso.nivel === "Básico"
              ).length}{" "}
              cursos de nivel básico
            </h2>

            <p className="mt-2 text-sm text-slate-600">
              Comienza desde cero
            </p>
          </div>

          {/* NIVEL INTERMEDIO */}

          <div
            className="rounded-xl p-6 text-center"
            style={{
              backgroundColor: "#eff6ff",
              border: "1px solid #bfdbfe",
            }}
          >
            <h2 className="font-bold text-slate-900">
              {cursos.filter(
                (curso) => curso.nivel === "Intermedio"
              ).length}{" "}
              cursos de nivel intermedio
            </h2>

            <p className="mt-2 text-sm text-slate-600">
              Amplía tus conocimientos
            </p>
          </div>

          {/* NIVEL AVANZADO */}

          <div
            className="rounded-xl p-6 text-center"
            style={{
              backgroundColor: "#faf5ff",
              border: "1px solid #e9d5ff",
            }}
          >
            <h2 className="font-bold text-slate-900">
              {cursos.filter(
                (curso) => curso.nivel === "Avanzado"
              ).length}{" "}
              cursos de nivel avanzado
            </h2>

            <p className="mt-2 text-sm text-slate-600">
              Perfecciona tus habilidades
            </p>
          </div>

        </div>
      </section>

      {/* CATEGORÍAS DE APRENDIZAJE */}

      <section
        id="categorias"
        className="border-t border-slate-200 bg-slate-50 py-16"
      >
        <div className="mx-auto max-w-7xl px-6">

          <div className="mb-10 text-center">
            <h2 className="text-3xl font-bold text-slate-900 md:text-4xl">
              Explora nuestras categorías
            </h2>

            <p className="mx-auto mt-4 max-w-2xl text-slate-600">
              Encuentra el área de aprendizaje que mejor se adapte
              a tus intereses y objetivos.
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit, minmax(min(100%, 300px), 1fr))",
              gap: "24px",
            }}
          >
            {categorias.map((categoria) => {
              const cantidadCursos = cursos.filter(
                (curso) => curso.categoria === categoria.nombre
              ).length;

              return (
                <Link
                  key={categoria.nombre}
                  href={`/cursos?categoria=${encodeURIComponent(
                    categoria.nombre
                  )}`}
                  className="group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >

                  {/* IMAGEN DE LA CATEGORÍA */}

                  <div className="h-40 w-full overflow-hidden">
                    <Image
                      src={categoria.imagen}
                      alt={categoria.nombre}
                      width={600}
                      height={350}
                      className="block h-40 w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  </div>

                  {/* INFORMACIÓN DE LA CATEGORÍA */}

                  <div className="flex flex-1 flex-col p-6">

                    <span
                      style={{
                        ...estiloEtiqueta,
                        ...coloresCategoria[categoria.nombre],
                        marginBottom: "12px",
                      }}
                    >
                      {cantidadCursos}{" "}
                      {cantidadCursos === 1 ? "curso" : "cursos"}
                    </span>

                    <h3 className="mb-3 text-xl font-bold text-slate-900">
                      {categoria.nombre}
                    </h3>

                    <p className="mb-5 text-sm leading-6 text-slate-600">
                      {categoria.descripcion}
                    </p>

                    <span className="mt-auto font-semibold text-slate-900">
                      Explorar categoría →
                    </span>

                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* CURSOS ORGANIZADOS POR CATEGORÍA */}

      <section className="border-t border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-6">

          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold text-slate-900 md:text-4xl">
              Descubre nuestros cursos
            </h2>

            <p className="mx-auto mt-4 max-w-2xl text-slate-600">
              Encuentra el curso ideal para desarrollar tus habilidades
              digitales, según tus intereses y nivel de conocimiento.
            </p>
          </div>

          {categorias.map((categoria) => {
            const cursosCategoria = cursos.filter(
              (curso) => curso.categoria === categoria.nombre
            );

            return (
              <div
                key={categoria.nombre}
                className="mb-12"
              >

                {/* ENCABEZADO DE LA CATEGORÍA */}

                <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">

                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="text-2xl font-bold text-slate-900">
                      {categoria.nombre}
                    </h3>

                    <span
                      style={{
                        ...estiloEtiqueta,
                        ...coloresCategoria[categoria.nombre],
                      }}
                    >
                      {cursosCategoria.length}{" "}
                      {cursosCategoria.length === 1
                        ? "curso"
                        : "cursos"}
                    </span>
                  </div>

                  <Link
                    href={`/cursos?categoria=${encodeURIComponent(
                      categoria.nombre
                    )}`}
                    className="text-sm font-semibold text-slate-600 transition hover:text-slate-900"
                  >
                    Ver categoría →
                  </Link>

                </div>

                {/* TARJETAS DE LOS CURSOS */}

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns:
                      "repeat(auto-fill, minmax(min(100%, 300px), 1fr))",
                    gap: "24px",
                  }}
                >
                  {cursosCategoria.map((curso) => (
                    <article
                      key={curso.id}
                      className="flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                    >

                      {/* IMAGEN DEL CURSO */}

                      <div className="h-44 w-full overflow-hidden">
                        <Image
                          src={curso.imagen}
                          alt={curso.nombre}
                          width={600}
                          height={350}
                          className="block h-44 w-full object-cover"
                        />
                      </div>

                      {/* INFORMACIÓN DEL CURSO */}

                      <div className="flex min-h-64 flex-1 flex-col p-6">

                        {/* ETIQUETAS DE NIVEL Y CATEGORÍA */}

                        <div
                          style={{
                            display: "flex",
                            flexWrap: "wrap",
                            alignItems: "center",
                            gap: "8px",
                            marginBottom: "12px",
                          }}
                        >

                          {/* NIVEL */}

                          <span
                            style={{
                              ...estiloEtiqueta,
                              ...coloresNivel[curso.nivel],
                            }}
                          >
                            {curso.nivel}
                          </span>

                          {/* CATEGORÍA */}

                          <span
                            style={{
                              ...estiloEtiqueta,
                              ...coloresCategoria[curso.categoria],
                            }}
                          >
                            {curso.categoria}
                          </span>

                        </div>

                        <h4 className="mb-3 text-xl font-bold text-slate-900">
                          {curso.nombre}
                        </h4>

                        <p className="mb-5 line-clamp-3 text-sm leading-6 text-slate-600">
                          {curso.descripcion}
                        </p>

                        <Link
                          href={`/cursos/${curso.id}`}
                          className="mt-auto block rounded-lg bg-slate-900 px-5 py-3 text-center font-semibold text-white transition hover:bg-slate-700"
                        >
                          Ver curso
                        </Link>

                      </div>
                    </article>
                  ))}
                </div>
              </div>
            );
          })}

          <div className="mt-12 text-center">
            <Link
              href="/cursos"
              className="inline-block rounded-lg border border-slate-300 px-8 py-3 font-semibold text-slate-900 transition hover:bg-slate-100"
            >
              Ver catálogo de cursos
            </Link>
          </div>

        </div>
      </section>

      {/* SOBRE NOSOTROS */}

      <section id="nosotros" className="bg-slate-50 py-20">
        <div
          className="mx-auto max-w-7xl px-6"
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(min(100%, 380px), 1fr))",
            gap: "40px",
            alignItems: "center",
          }}
        >

          {/* IMAGEN */}

          <div className="overflow-hidden rounded-2xl shadow-md">
            <Image
              src="/images/home/sobre-nosotros.jpg"
              alt="Docente ayudando a estudiantes"
              width={600}
              height={400}
              className="block h-80 w-full object-cover"
            />
          </div>

          {/* TEXTO */}

          <div>
            <span className="font-semibold text-slate-600">
              Nuestra organización
            </span>

            <h2 className="mt-4 text-3xl font-bold text-slate-900 md:text-4xl">
              Educación que transforma vidas
            </h2>

            <p className="mt-6 leading-8 text-slate-600">
              En Aula para Todos creemos que la educación debe estar al alcance
              de todas las personas. Nuestro objetivo es ofrecer oportunidades
              de aprendizaje que permitan desarrollar habilidades digitales.
            </p>

            <p className="mt-4 leading-8 text-slate-600">
              Queremos acompañarte en cada etapa de tu formación, desde tus
              primeros conocimientos hasta el desarrollo de proyectos digitales.
            </p>

            <Link
              href="/cursos"
              className="mt-8 inline-block rounded-lg bg-slate-900 px-7 py-3 font-semibold text-white transition hover:bg-slate-700"
            >
              Conoce nuestros cursos
            </Link>
          </div>

        </div>
      </section>

      {/* COMUNIDAD */}

      <section className="bg-white py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 lg:grid-cols-2">

          {/* TEXTO */}

          <div className="min-w-0">
            <span className="font-semibold text-slate-600">
              Aprendemos juntos
            </span>

            <h2 className="mt-4 text-3xl font-bold text-slate-900 md:text-4xl">
              Una comunidad que crece contigo
            </h2>

            <p className="mt-6 leading-8 text-slate-600">
              El aprendizaje es una oportunidad para compartir conocimientos,
              descubrir nuevas habilidades y construir un mejor futuro.
            </p>

            <p className="mt-4 leading-8 text-slate-600">
              Nuestra comunidad busca impulsar el acceso a la educación digital
              y fomentar el crecimiento personal y profesional.
            </p>

            <Link
              href="/cursos"
              className="mt-8 inline-block rounded-lg border border-slate-300 px-7 py-3 font-semibold text-slate-900 transition hover:bg-slate-100"
            >
              Empieza a aprender
            </Link>
          </div>

          {/* IMAGEN */}

          <div className="w-full overflow-hidden rounded-2xl shadow-md">
            <Image
              src="/images/home/comunidad.jpg"
              alt="Comunidad de estudiantes"
              width={600}
              height={400}
              className="block h-72 w-full object-cover sm:h-96"
            />
          </div>

        </div>
      </section>

      {/* DONACIONES */}

      <section className="bg-slate-900 py-20 text-white">
        <div className="mx-auto max-w-4xl px-6 text-center">

          <h2 className="text-3xl font-bold md:text-4xl">
            Ayúdanos a transformar vidas
          </h2>

          <p className="mx-auto mt-6 max-w-2xl leading-8 text-slate-300">
            Tu apoyo puede ayudar a que más personas tengan acceso a
            oportunidades de educación y desarrollen habilidades para su futuro.
          </p>

          <Link
            href="/donaciones"
            className="mt-8 inline-block rounded-lg bg-white px-8 py-3 font-semibold text-slate-900 transition hover:bg-slate-200"
          >
            Quiero donar
          </Link>

        </div>
      </section>

    </div>
  );
}