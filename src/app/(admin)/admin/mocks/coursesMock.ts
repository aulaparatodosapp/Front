
import type { Course } from "@/types";
import { courseContentMock } from "./courseContentMock";

export const coursesMock: Course[] = [
  {
    id: "1",
    modules: courseContentMock.filter(
      (module) => module.courseId === "1"
    ),
    nombre: "Introduction to Computer Science",
    categoryId: "1",
    nivel: "Básico",
    descripcion:
      "Learn the fundamentals of computer science and the basic use of a computer.",
    imagen: "/images/courses/informatica.jpg",
    isActive: true,
    
  },
  {
    id: "2",
    modules: courseContentMock.filter(
  (module) => module.courseId === "2"
),
    nombre: "Office Tools",
    categoryId: "1",
    nivel: "Básico",
    descripcion:
      "Learn essential tools for creating documents, spreadsheets, and presentations.",
    imagen: "/images/courses/ofimatica.jpg",
    isActive: true,  
  },
  {
    id: "3",
    modules: courseContentMock.filter(
  (module) => module.courseId === "3"
),
    nombre: "Internet and Digital Security",
    categoryId: "1",
    nivel: "Básico",
    descripcion:
      "Learn how to browse the internet and protect your personal information.",
    imagen: "/images/courses/seguridad-digital.jpg",
    isActive: true,
    },
  {
    id: "4",
    modules: courseContentMock.filter(
  (module) => module.courseId === "4"
),
    nombre: "Digital Tools",
    categoryId: "2",
    nivel: "Intermedio",
    descripcion:
      "Develop skills to use digital tools in your daily activities.",
    imagen: "/images/courses/herramientas-digitales.jpg",
    isActive: true,

  },
  {
    id: "5",
    modules: courseContentMock.filter(
  (module) => module.courseId === "5"
),
    nombre: "Digital Design",
    categoryId: "2",
    nivel: "Intermedio",
    descripcion:
      "Discover the principles of design and create your first visual projects.",
    imagen: "/images/courses/diseño-digital.jpg",
    isActive: true,
  },
  {
    id: "6",
    modules: courseContentMock.filter(
  (module) => module.courseId === "6"
),
    nombre: "Introduction to Programming",
    categoryId: "2",
    nivel: "Intermedio",
    descripcion:
      "Learn the fundamental concepts of programming and computational logic.",
    imagen: "/images/courses/programacion.jpg",
    isActive: true,
    },
  {
    id: "7",
    modules: courseContentMock.filter(
  (module) => module.courseId === "7"
),
    nombre: "Web Development",
    categoryId: "3",
    nivel: "Avanzado",
    descripcion:
      "Learn how to build websites using modern technologies.",
    imagen: "/images/courses/desarrollo-web.jpg",
    isActive: true,
    },
  {
    id: "8",
    modules: courseContentMock.filter(
  (module) => module.courseId === "8"
),
    nombre: "Data Analysis",
    categoryId: "3",
    nivel: "Avanzado",
    descripcion:
      "Learn how to organize, interpret, and visualize information to make decisions.",
    imagen: "/images/courses/analisis-de-datos.jpg",
    isActive: true,
      },
  {
    id: "9",
    modules: courseContentMock.filter(
  (module) => module.courseId === "9"
),
    nombre: "Digital Project Development",
    categoryId: "3",
    nivel: "Avanzado",
    descripcion:
      "Plan and develop digital projects by applying your knowledge.",
    imagen: "/images/courses/proyectos-digitales.jpg",
    isActive: true,
     },
];
