import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { AUTH_MOCK } from "@/config/api";
import {
  courseService,
  lessonFromApi,
} from "@/services/courses/courseService";
import { enrollmentService } from "@/services/enrollment/enrollmentService";
import { apiRequest, ApiError, BAD_RESPONSE } from "@/services/http";
import type { CourseClass, CourseModule } from "@/types";
import type { ApiEnrollmentStatus } from "@/types/enrollment";

export interface OutlineModule extends CourseModule {
  access: "open" | "locked" | "error";
  titlesAvailable: boolean;
}

export interface CourseOutline {
  modules: OutlineModule[];
  enrollment?: ApiEnrollmentStatus | null;
  error: string;
}

async function getPublicLessons(
  moduleId: string
): Promise<CourseClass[]> {
  const response = await apiRequest(
    `/modules/${encodeURIComponent(moduleId)}/lessons/preview`
  );

  if (!Array.isArray(response)) {
    throw new Error(BAD_RESPONSE);
  }

  return response
    .map((item) => {
      const lesson = lessonFromApi(item);

      return {
        id: lesson.id,
        title: lesson.title,
        orden: lesson.orden,
        esPremium: lesson.esPremium,
        contentAvailable: false,
      };
    })
    .sort((a, b) => a.orden - b.orden);
}

export function useCourseOutline(courseId: string) {
  const { user, token, isLoading } = useAuth();

  const role = user?.role;
  const userId = user?.id;

  const [version, setVersion] = useState(0);

  const request = useMemo(
    () => ({
      courseId,
      userId,
      token,
      role,
      isLoading,
      version,
    }),
    [courseId, userId, token, role, isLoading, version]
  );

  const [result, setResult] = useState<
    (CourseOutline & { request: typeof request }) | null
  >(null);

  useEffect(() => {
    const { courseId, token, role, isLoading } = request;

    if (isLoading) return;

    let cancelled = false;

    async function enrollmentStatus() {
      if (AUTH_MOCK || !token || role !== "student") {
        return undefined;
      }

      try {
        const { data } =
          await enrollmentService.getMyEnrollments(token, {
            courseId,
            page: 1,
            limit: 1,
          });

        return (
          data.find((item) => item.courseId === courseId)?.status ??
          null
        );
      } catch {
        return undefined;
      }
    }

    async function lessonsOf(
      courseModule: CourseModule,
      enrollment: ApiEnrollmentStatus | null | undefined
    ): Promise<OutlineModule> {
      if (AUTH_MOCK) {
        return {
          ...courseModule,
          access: "open",
          titlesAvailable: true,
        };
      }

      let access: "locked" | "error" = "locked";

      const canCheckAccess =
        token &&
        (
          role === "admin" ||
          enrollment === "approved" ||
          enrollment === undefined
        );

      if (canCheckAccess && token) {
        try {
          const classes = await courseService.studentLessons(
            courseModule.id,
            token
          );

          return {
            ...courseModule,
            classes,
            access: "open",
            titlesAvailable: true,
          };
        } catch (error) {
          const denied =
            error instanceof ApiError &&
            (error.status === 401 || error.status === 403);

          access = denied ? "locked" : "error";
        }
      }

      try {
        const classes = await getPublicLessons(courseModule.id);

        return {
          ...courseModule,
          classes,
          access,
          titlesAvailable: true,
        };
      } catch {
        return {
          ...courseModule,
          classes: [],
          access,
          titlesAvailable: false,
        };
      }
    }

    async function load() {
      try {
        const [publicModules, enrollment] = await Promise.all([
          courseService.publicModules(courseId),
          enrollmentStatus(),
        ]);

        if (cancelled) return;

        const modules = await Promise.all(
          publicModules.map((module) =>
            lessonsOf(module, enrollment)
          )
        );

        if (!cancelled) {
          setResult({
            request,
            modules,
            enrollment,
            error: "",
          });
        }
      } catch (error) {
        if (!cancelled) {
          setResult({
            request,
            modules: [],
            error:
              error instanceof Error
                ? error.message
                : "No se pudo cargar el contenido.",
          });
        }
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, [request]);

  const reload = useCallback(
    () => setVersion((value) => value + 1),
    []
  );

  return {
    outline: result?.request === request ? result : null,
    reload,
  };
}