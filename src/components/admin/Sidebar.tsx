
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LogOut } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const Sidebar = () => {
  const pathname = usePathname();
  const { logout } = useAuth();

  return (
    <nav className="w-64 bg-slate-900 text-slate-200 flex flex-col gap-1 px-6 min-h-screen">
      <Link href="/" className="text-xl font-bold text-white mt-4">
        Aula para Todos
      </Link>

      <p className="text-sm text-slate-300">
        Panel administrativo
      </p>

      <hr className="border-slate-600 my-5" />

      <ul className="flex flex-col gap-3 mt-4">
        <li>
          <Link
            href="/"
            className="flex items-center gap-2 rounded-md px-3 py-2 transition-colors hover:bg-slate-600"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            Inicio
          </Link>
        </li>
        <li>
          <Link
            href="/admin/dashboard"
            className={`block px-3 py-2 rounded-md transition-colors ${
              pathname === "/admin/dashboard"
                ? "bg-slate-600"
                : "hover:bg-slate-600"
            }`}
          >
            Dashboard
          </Link>
        </li>

        <li>
          <Link
            href="/admin/students"
            className={`block px-3 py-2 rounded-md transition-colors ${
              pathname === "/admin/students"
                ? "bg-slate-600"
                : "hover:bg-slate-600"
            }`}
          >
            Alumnos
          </Link>
        </li>

        <li>
          <Link
            href="/admin/courses"
            className={`block px-3 py-2 rounded-md transition-colors ${
              pathname === "/admin/courses"
                ? "bg-slate-600"
                : "hover:bg-slate-600"
            }`}
          >
            Cursos
          </Link>
        </li>

        <li>
          <Link
            href="/admin/enrollments"
            className={`block px-3 py-2 rounded-md transition-colors ${
              pathname === "/admin/enrollments" ||
              pathname.startsWith("/admin/enrollments/")
                ? "bg-slate-600"
                : "hover:bg-slate-600"
            }`}
          >
            Inscripciones
          </Link>
        </li>

        <li>
          <Link
            href="/admin/donations"
            className={`block px-3 py-2 rounded-md transition-colors ${
              pathname === "/admin/donations"
                ? "bg-slate-600"
                : "hover:bg-slate-600"
            }`}
          >
            Donaciones
          </Link>
        </li>

        <li>
          <Link
            href="/admin/foro"
            className={`block px-3 py-2 rounded-md transition-colors ${
              pathname === "/admin/foro"
                ? "bg-slate-600"
                : "hover:bg-slate-600"
            }`}
          >
            Foro
          </Link>
        </li>
      </ul>

      <button
        type="button"
        onClick={logout}
        className="mt-auto mb-5 flex w-full items-center gap-3 rounded-md border border-white/15 bg-white/10 px-3 py-2 text-left text-sm font-medium text-rose-300 transition-colors hover:bg-rose-600 hover:text-white"
      >
        <LogOut className="h-4 w-4" aria-hidden="true" />
        Cerrar sesión
      </button>
    </nav>
  );
};

export default Sidebar;
