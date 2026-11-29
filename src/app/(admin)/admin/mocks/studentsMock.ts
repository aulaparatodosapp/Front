
export interface Student {
  id: number;
  name: string;
  email: string;
  benefit: "Premium" | "Estándar";
  enrollments: string[];
  fechaRegistro: string;
}

export const studentsMock: Student[] = [
  {
    id: 1,
    name: "Juan Pérez",
    email: "juan.perez@email.com",
    benefit: "Premium",
    enrollments: ["Web Development", "Introduction to Programming"],
    fechaRegistro: "2026-11-10"
  },
  {
    id: 2,
    name: "Ana López",
    email: "ana.lopez@email.com",
    benefit: "Estándar",
    enrollments: ["Introduction to Computer Science"],
    fechaRegistro: "2026-11-20"
  },
  {
    id: 3,
    name: "Carlos Gómez",
    email: "carlos.gomez@email.com",
    benefit: "Premium",
    enrollments: ["Web Development"],
    fechaRegistro: "2026-11-15"
  },
  {
    id: 4,
    name: "María Torres",
    email: "maria.torres@email.com",
    benefit: "Estándar",
    enrollments: ["Office Tools", "Introduction to Programming"],
    fechaRegistro: "2026-11-21"
  },
];
