"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { courseService } from "@/services/courses/courseService";
import type { Course } from "@/types";
import type { Category, CoursePayload } from "@/types/catalog";

interface CourseContextValue {
  courses: Course[];
  categories: Category[];
  loading: boolean;
  error: string;
  saveCourse: (id: string | undefined, payload: CoursePayload, mockImageUrl?: string | null) => Promise<Course>;
  uploadCourseImage: (id: string, file: File) => Promise<Course>;
  deleteCourseImage: (id: string) => Promise<Course>;
  toggleCourse: (course: Course) => Promise<void>;
}
const CourseContext = createContext<CourseContextValue | null>(null);
export function CourseProvider({ children }: { children: React.ReactNode }) {
  const { user, token, isLoading } = useAuth();
  const owner = user?.role === "admin" && token ? token : "public";
  const [data, setData] = useState<{ owner: string; courses: Course[]; categories: Category[]; error: string } | null>(
    null,
  );
  useEffect(() => {
    if (isLoading) return;
    let cancelled = false;
    void Promise.allSettled([
      owner === "public" ? courseService.listPublic() : courseService.listAdmin(owner),
      courseService.categories(),
    ]).then(([coursesResult, categoriesResult]) => {
      if (cancelled) return;

      const courses = coursesResult.status === "fulfilled" ? coursesResult.value : [];
      const categories = categoriesResult.status === "fulfilled" ? categoriesResult.value : [];
      const errorResult =
        coursesResult.status === "rejected" ? coursesResult : categoriesResult.status === "rejected" ? categoriesResult : null;
      const error = errorResult
        ? errorResult.reason instanceof Error
          ? errorResult.reason.message
          : coursesResult.status === "rejected"
            ? "No se pudieron cargar los cursos."
            : "No se pudieron cargar las categorías."
        : "";

      setData({ owner, courses, categories, error });
    });
    return () => {
      cancelled = true;
    };
  }, [owner, isLoading]);
  const current = data?.owner === owner ? data : null;
  const update = (saved: Course) =>
    setData((previous) =>
      previous?.owner === owner
        ? {
            ...previous,
            courses: previous.courses.some((course) => course.id === saved.id)
              ? previous.courses.map((course) => (course.id === saved.id ? saved : course))
              : [...previous.courses, saved],
          }
        : previous,
    );
  const requireAdmin = () => {
    if (!token || user?.role !== "admin") throw new Error("Necesitás una sesión de administrador.");
    return token;
  };
  return (
    <CourseContext.Provider
      value={{
        courses: current?.courses ?? [],
        categories: current?.categories ?? [],
        loading: isLoading || !current,
        error: current?.error ?? "",
        saveCourse: async (id, payload, mockImageUrl) => {
          const saved = await courseService.save(id, payload, requireAdmin(), mockImageUrl);
          update(saved);
          return saved;
        },
        uploadCourseImage: async (id, file) => {
          const saved = await courseService.uploadImage(id, file, requireAdmin());
          update(saved);
          return saved;
        },
        deleteCourseImage: async (id) => {
          const saved = await courseService.deleteImage(id, requireAdmin());
          update(saved);
          return saved;
        },
        toggleCourse: async (course) =>
          update(await courseService.setActive(course.id, !course.isActive, requireAdmin())),
      }}
    >
      {children}
    </CourseContext.Provider>
  );
}
export function useCourses() {
  const context = useContext(CourseContext);
  if (!context) throw new Error("useCourses debe utilizarse dentro de CourseProvider");
  return context;
}
