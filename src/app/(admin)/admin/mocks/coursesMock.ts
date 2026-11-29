
import { mockCourses } from "@/data/mockData";
import type { CourseLevel } from "@/types";
import type { Course } from "@/components/admin/CourseModal";
import { categoriesMock } from "./categoriesMock";

const levelMap: Record<CourseLevel, string> = {
  Básico: "Basic",
  Intermedio: "Intermediate",
  Avanzado: "Advanced",
};

export const coursesMock: Course[] = mockCourses.map((course) => {
  const category = categoriesMock.find(
    (category) => category.name === course.categoria
  );

  if (!category) {
    throw new Error(
      `No existe la categoría ${course.categoria}`
    );
  }

  return {
    id: course.id,
    name: course.nombre,
    description: course.descripcion,
    categoryId: category.id,
    level: levelMap[course.nivel],
    image: course.imagen,
    isActive: true,
  };
});