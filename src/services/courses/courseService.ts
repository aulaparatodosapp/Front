import { AUTH_MOCK } from "@/config/api";
import { apiRequest, BAD_RESPONSE } from "@/services/http";
import { coursesMock } from "@/app/(admin)/admin/mocks/coursesMock";
import { categoriesMock } from "@/app/(admin)/admin/mocks/categoriesMock";
import type {
  Course,
  CourseClass,
  CourseLevel,
  CourseModule,
} from "@/types";
import type {
  ApiCourseLevel,
  Category,
  CoursePayload,
  LessonPayload,
  ModulePayload,
} from "@/types/catalog";

type Json = Record<string, unknown>;

const object = (value: unknown): Json =>
  typeof value === "object" && value !== null
    ? (value as Json)
    : {};

const text = (value: unknown) =>
  typeof value === "string" ? value : "";

const nullable = (value: unknown) =>
  typeof value === "string" ? value : null;

const stringArray = (value: unknown): string[] =>
  Array.isArray(value)
    ? value
        .filter((item): item is string => typeof item === "string")
        .map((item) => item.trim())
        .filter((item) => item.length > 0)
    : [];

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const FALLBACK_IMAGE = "/images/home/hero-educacion.jpg";

const ADMIN_NOT_FOUND = "ADMIN_CONTENT_NOT_FOUND";

const levels: Record<ApiCourseLevel, CourseLevel> = {
  basico: "Básico",
  intermedio: "Intermedio",
  avanzado: "Avanzado",
};

export const courseLevelCode: Record<CourseLevel, ApiCourseLevel> = {
  Básico: "basico",
  Intermedio: "intermedio",
  Avanzado: "avanzado",
};

function requireId(value: unknown): string {
  if (typeof value !== "string" || !UUID.test(value)) {
    throw new Error(
      "El identificador debe ser un UUID del backend."
    );
  }

  return value;
}

export function categoryFromApi(value: unknown): Category {
  const data = object(value);

  if (!text(data.nombre)) {
    throw new Error(BAD_RESPONSE);
  }

  return {
    id: requireId(data.id),
    nombre: text(data.nombre),
    descripcion: nullable(data.descripcion),
  };
}

export function courseFromApi(value: unknown): Course {
  const data = object(value),
    category = object(data.category),
    level = text(data.nivel) as ApiCourseLevel;

  if (
    !Object.hasOwn(levels, level) ||
    !text(data.titulo) ||
    typeof data.activo !== "boolean" ||
    !Number.isInteger(data.duracionHoras) ||
    Number(data.duracionHoras) < 1 ||
    !Number.isInteger(data.cuposDisponibles) ||
    Number(data.cuposDisponibles) < 0 ||
    !["virtual", "presencial", "hibrida"].includes(
      text(data.modalidad)
    )
  ) {
    throw new Error(BAD_RESPONSE);
  }

  return {
    id: requireId(data.id),
    nombre: text(data.titulo),
    descripcion: text(data.descripcion),
    descripcionDetallada: nullable(data.descripcionDetallada),
    objetivos: stringArray(data.objetivos),
    requisitos: stringArray(data.requisitos),
    imagen: text(data.imagenUrl) || FALLBACK_IMAGE,
    nivel: levels[level],
    categoryId: requireId(category.id ?? data.categoryId),
    categoryName: text(category.nombre) || undefined,
    isActive: data.activo,
    duracionHoras: Number(data.duracionHoras),
    modalidad: data.modalidad as Course["modalidad"],
    cuposDisponibles: Number(data.cuposDisponibles),
    availableSlots: Number(data.cuposDisponibles),
    modules: [],
  };
}

export function moduleFromApi(
  value: unknown,
  courseId: string
): CourseModule {
  const data = object(value);

  if (!text(data.titulo) || !Number.isInteger(data.orden)) {
    throw new Error(BAD_RESPONSE);
  }

  return {
    id: requireId(data.id),
    courseId: text(data.cursoId) || courseId,
    title: text(data.titulo),
    orden: Number(data.orden),
    classes: [],
  };
}

export function lessonFromApi(value: unknown): CourseClass {
  const data = object(value);

  if (
    !text(data.titulo) ||
    !Number.isInteger(data.orden) ||
    typeof data.esPremium !== "boolean"
  ) {
    throw new Error(BAD_RESPONSE);
  }

  return {
    id: requireId(data.id),
    title: text(data.titulo),
    description: nullable(data.descripcion),
    orden: Number(data.orden),
    esPremium: data.esPremium,

    ...(typeof data.bloqueada === "boolean"
      ? { bloqueada: data.bloqueada }
      : {}),

    ...(Object.hasOwn(data, "videoUrl")
      ? { videoUrl: nullable(data.videoUrl) }
      : {}),

    ...(Object.hasOwn(data, "contenido")
      ? { content: nullable(data.contenido) }
      : {}),

    contentAvailable:
      Object.hasOwn(data, "videoUrl") ||
      Object.hasOwn(data, "contenido"),
  };
}

/**
 * Construcción explícita: los nombres del modelo visual
 * nunca se envían como DTO.
 */
export function coursePayload(
  value: CoursePayload
): CoursePayload {
  return {
    titulo: value.titulo.trim(),
    descripcion: value.descripcion.trim(),

    ...(value.descripcionDetallada !== undefined
      ? {
          descripcionDetallada:
            value.descripcionDetallada?.trim() || null,
        }
      : {}),

    ...(value.objetivos !== undefined
      ? { objetivos: stringArray(value.objetivos) }
      : {}),

    ...(value.requisitos !== undefined
      ? { requisitos: stringArray(value.requisitos) }
      : {}),

    nivel: value.nivel,
    categoryId: requireId(value.categoryId),
    duracionHoras: value.duracionHoras,
    modalidad: value.modalidad,
    cuposDisponibles: value.cuposDisponibles,
  };
}

export function modulePayload(
  value: ModulePayload
): ModulePayload {
  return {
    titulo: value.titulo.trim(),
    orden: value.orden,
  };
}

export function lessonPayload(
  value: LessonPayload
): LessonPayload {
  return {
    titulo: value.titulo.trim(),
    orden: value.orden,
    esPremium: value.esPremium,

    ...(value.descripcion !== undefined
      ? { descripcion: value.descripcion?.trim() || null }
      : {}),

    ...(value.contenido !== undefined
      ? { contenido: value.contenido?.trim() || null }
      : {}),

    ...(value.videoUrl !== undefined
      ? { videoUrl: value.videoUrl?.trim() || null }
      : {}),
  };
}

const demoCourses = structuredClone(coursesMock);

const demoCategories: Category[] = categoriesMock.map(
  (category) => ({
    id: category.id,
    nombre: category.name,
    descripcion: null,
  })
);

const clone = <T,>(value: T): T => structuredClone(value);

function demoCourse(id: string) {
  const course = demoCourses.find(
    (value) => value.id === id
  );

  if (!course) {
    throw new Error("Curso no encontrado.");
  }

  return course;
}

async function listCourses(
  admin: boolean,
  token?: string
): Promise<Course[]> {
  if (AUTH_MOCK) {
    return clone(
      demoCourses.filter(
        (course) => admin || course.isActive === true
      )
    );
  }

  const courses: Course[] = [];

  let totalPages = 1;

  for (let page = 1; page <= totalPages; page++) {
    const body = object(
      await apiRequest(
        (admin ? "/admin/courses" : "/courses") +
          "?page=" +
          page +
          "&limit=50",
        { token }
      )
    );

    if (!Array.isArray(body.data)) {
      throw new Error(BAD_RESPONSE);
    }

    courses.push(...body.data.map(courseFromApi));

    const count = Number(body.totalPages);

    if (!Number.isInteger(count) || count < 0) {
      throw new Error(BAD_RESPONSE);
    }

    totalPages = count;
  }

  return courses;
}

async function contentList(
  publicPath: string,
  adminPath: string,
  token?: string
): Promise<unknown[]> {
  let result: unknown;

  if (token) {
    try {
      result = await apiRequest(adminPath, {
        token,
        messages: {
          404: ADMIN_NOT_FOUND,
        },
      });
    } catch (error) {
      if (
        !(error instanceof Error) ||
        error.message !== ADMIN_NOT_FOUND
      ) {
        throw error;
      }

      result = await apiRequest(publicPath, {
        token,
        messages: {
          404: "No se pudo consultar el contenido. Si el curso está deshabilitado, habilitalo desde el listado para administrar sus módulos con esta versión del servidor.",
        },
      });
    }
  } else {
    result = await apiRequest(publicPath);
  }

  if (!Array.isArray(result)) {
    throw new Error(BAD_RESPONSE);
  }

  return result;
}

export const courseService = {
  listPublic: () => listCourses(false),

  listAdmin: (token: string) => listCourses(true, token),

  async categories(): Promise<Category[]> {
    if (AUTH_MOCK) {
      return clone(demoCategories);
    }

    const data = await apiRequest("/categories");

    if (!Array.isArray(data)) {
      throw new Error(BAD_RESPONSE);
    }

    return data.map(categoryFromApi);
  },

  async save(
    id: string | undefined,
    payload: CoursePayload,
    token: string,
    mockImageUrl?: string | null
  ): Promise<Course> {
    if (AUTH_MOCK) {
      const current = id ? demoCourse(id) : undefined;

      const saved: Course = {
        ...current,

        id: id || crypto.randomUUID(),

        nombre: payload.titulo.trim(),

        descripcion: payload.descripcion.trim(),

        descripcionDetallada:
          payload.descripcionDetallada === undefined
            ? current?.descripcionDetallada ?? null
            : payload.descripcionDetallada?.trim() || null,

        objetivos:
          payload.objetivos === undefined
            ? current?.objetivos ?? []
            : stringArray(payload.objetivos),

        requisitos:
          payload.requisitos === undefined
            ? current?.requisitos ?? []
            : stringArray(payload.requisitos),

        imagen: mockImageUrl || current?.imagen || FALLBACK_IMAGE,

        nivel: levels[payload.nivel],

        categoryId: payload.categoryId,

        categoryName: demoCategories.find(
          (category) => category.id === payload.categoryId
        )?.nombre,

        duracionHoras: payload.duracionHoras,

        modalidad: payload.modalidad,

        cuposDisponibles: payload.cuposDisponibles,

        availableSlots: payload.cuposDisponibles,

        isActive: current?.isActive ?? false,

        modules: current?.modules ?? [],
      };

      if (current) {
        Object.assign(current, saved);
      } else {
        demoCourses.push(saved);
      }

      return clone(saved);
    }

    return courseFromApi(
      await apiRequest(
        id
          ? "/courses/" + encodeURIComponent(requireId(id))
          : "/courses",
        {
          method: id ? "PATCH" : "POST",
          token,
          body: coursePayload(payload),
        }
      )
    );
  },

  async uploadImage(
    id: string,
    file: File,
    token: string
  ): Promise<Course> {
    const body = new FormData();
    body.append("file", file);

    return courseFromApi(
      await apiRequest(
        "/admin/courses/" + encodeURIComponent(requireId(id)) + "/image",
        { method: "POST", token, body, timeoutMs: 60_000 }
      )
    );
  },

  async deleteImage(id: string, token: string): Promise<Course> {
    return courseFromApi(
      await apiRequest(
        "/admin/courses/" + encodeURIComponent(requireId(id)) + "/image",
        { method: "DELETE", token }
      )
    );
  },

  async setActive(
    id: string,
    activo: boolean,
    token: string
  ): Promise<Course> {
    if (AUTH_MOCK) {
      const course = demoCourse(id);

      course.isActive = activo;

      return clone(course);
    }

    return courseFromApi(
      await apiRequest(
        "/courses/" +
          encodeURIComponent(requireId(id)) +
          "/status",
        {
          method: "PATCH",
          token,
          body: { activo },
        }
      )
    );
  },

  async content(
    courseId: string,
    token?: string
  ): Promise<CourseModule[]> {
    if (AUTH_MOCK) {
      return clone(demoCourse(courseId).modules ?? []);
    }

    const id = encodeURIComponent(requireId(courseId));

    const modules = await contentList(
      "/courses/" + id + "/modules",
      "/admin/courses/" + id + "/modules",
      token
    );

    return Promise.all(
      modules.map(async (value) => {
        const courseModule = moduleFromApi(value, courseId);

        const moduleId = encodeURIComponent(courseModule.id);

        const lessons = await contentList(
          "/modules/" + moduleId + "/lessons",
          "/admin/modules/" + moduleId + "/lessons",
          token
        );

        return {
          ...courseModule,
          classes: lessons
            .map(lessonFromApi)
            .sort((a, b) => a.orden - b.orden),
        };
      })
    ).then((values) =>
      values.sort((a, b) => a.orden - b.orden)
    );
  },

  /** Módulos de un curso sin sus clases (consulta pública). */
  async publicModules(courseId: string): Promise<CourseModule[]> {
    if (AUTH_MOCK) {
      return clone(demoCourse(courseId).modules ?? []);
    }

    const data = await apiRequest(
      "/courses/" + encodeURIComponent(requireId(courseId)) + "/modules"
    );

    if (!Array.isArray(data)) {
      throw new Error(BAD_RESPONSE);
    }

    return data
      .map((value) => moduleFromApi(value, courseId))
      .sort((a, b) => a.orden - b.orden);
  },

  /** Clases de un módulo tal como las ve el alumno (requiere módulo autorizado). */
  async studentLessons(
    moduleId: string,
    token: string
  ): Promise<CourseClass[]> {
    const data = await apiRequest(
      "/modules/" + encodeURIComponent(requireId(moduleId)) + "/lessons",
      {
        token,
        messages: {
          403: "Todavía no tenés acceso a este módulo.",
          404: "Este módulo no está disponible.",
        },
      }
    );

    if (!Array.isArray(data)) {
      throw new Error(BAD_RESPONSE);
    }

    return data
      .map(lessonFromApi)
      .sort((a, b) => a.orden - b.orden);
  },

  /** Detalle de una clase. Un 403 puede ser por módulo o por premium (ver `ApiError.detail`). */
  async studentLesson(
    lessonId: string,
    token: string
  ): Promise<CourseClass> {
    return lessonFromApi(
      await apiRequest(
        "/lessons/" + encodeURIComponent(requireId(lessonId)),
        {
          token,
          messages: {
            403: "Todavía no tenés acceso al módulo de esta clase.",
            404: "Esta clase no está disponible.",
          },
        }
      )
    );
  },

  async saveModule(
    courseId: string,
    id: string | undefined,
    payload: ModulePayload,
    token: string
  ): Promise<CourseModule> {
    if (AUTH_MOCK) {
      const course = demoCourse(courseId);

      const modules = (course.modules ??= []);

      const current = id
        ? modules.find(
            (courseModule) => courseModule.id === id
          )
        : undefined;

      const saved = {
        id: id || crypto.randomUUID(),
        courseId,
        title: payload.titulo.trim(),
        orden: payload.orden,
        classes: current?.classes ?? [],
      };

      if (current) {
        Object.assign(current, saved);
      } else {
        modules.push(saved);
      }

      return clone(saved);
    }

    return moduleFromApi(
      await apiRequest(
        id
          ? "/modules/" + encodeURIComponent(requireId(id))
          : "/courses/" +
              encodeURIComponent(requireId(courseId)) +
              "/modules",
        {
          method: id ? "PATCH" : "POST",
          token,
          body: modulePayload(payload),
        }
      ),
      courseId
    );
  },

  async saveLesson(
    courseId: string,
    moduleId: string,
    id: string | undefined,
    payload: LessonPayload,
    token: string
  ): Promise<CourseClass> {
    if (AUTH_MOCK) {
      const courseModule = demoCourse(courseId).modules?.find(
        (value) => value.id === moduleId
      );

      if (!courseModule) {
        throw new Error("Módulo no encontrado.");
      }

      const current = id
        ? courseModule.classes.find(
            (lesson) => lesson.id === id
          )
        : undefined;

      const saved: CourseClass = {
        ...current,

        id: id || crypto.randomUUID(),

        title: payload.titulo.trim(),

        description:
          payload.descripcion ?? current?.description ?? null,

        videoUrl:
          payload.videoUrl === undefined
            ? current?.videoUrl
            : payload.videoUrl,

        content:
          payload.contenido === undefined
            ? current?.content
            : payload.contenido,

        esPremium: payload.esPremium,

        orden: payload.orden,

        contentAvailable: true,
      };

      if (current) {
        Object.assign(current, saved);
      } else {
        courseModule.classes.push(saved);
      }

      return clone(saved);
    }

    return lessonFromApi(
      await apiRequest(
        id
          ? "/lessons/" + encodeURIComponent(requireId(id))
          : "/modules/" +
              encodeURIComponent(requireId(moduleId)) +
              "/lessons",
        {
          method: id ? "PATCH" : "POST",
          token,
          body: lessonPayload(payload),
        }
      )
    );
  },
};
