"use client";

import AlertMessage from "@/components/AlertMessage";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { AUTH_MOCK } from "@/config/api";
import { studentAdminService } from "@/services/admin/studentAdminService";
import type { PaginatedStudentsResponse } from "@/types/admin/student";

const CARD = "rounded-xl border border-blue-100 bg-white p-6 shadow-sm";
const PAGE_BUTTON = "rounded-lg border border-slate-200 px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40";

export default function StudentList() {
  const { token, isLoading: authLoading } = useAuth();
  const [text, setText] = useState("");
  const [query, setQuery] = useState({ page: 1, search: "", retry: 0 });
  const [result, setResult] = useState<{
    query: typeof query;
    response?: PaginatedStudentsResponse;
    error?: string;
  } | null>(null);

  useEffect(() => {
    if (authLoading || AUTH_MOCK || !token) return;

    let active = true;

    studentAdminService
      .list(token, { page: query.page, search: query.search })
      .then((response) => {
        if (active) setResult({ query, response });
      })
      .catch((error: unknown) => {
        if (active) {
          setResult({
            query,
            error: error instanceof Error ? error.message : "No se pudieron cargar los alumnos.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [authLoading, token, query]);

  if (AUTH_MOCK) {
    return <p className={`${CARD} text-sm text-slate-500`}>El listado real requiere conectar el Frontend con la API.</p>;
  }

  if (!authLoading && !token) {
    return <p className={`${CARD} text-sm text-red-600`}>Iniciá sesión para consultar los alumnos.</p>;
  }

  const current = result?.query === query ? result : null;
  const response = current?.response;

  return (
    <div className={`${CARD} space-y-4`}>
      <form
        role="search"
        className="flex flex-wrap gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          setQuery({ page: 1, search: text.trim(), retry: query.retry + 1 });
        }}
      >
        <input
          type="search"
          value={text}
          onChange={(event) => setText(event.target.value)}
          maxLength={100}
          placeholder="Buscar por nombre o correo"
          aria-label="Buscar alumnos"
          className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm"
        />
        <button type="submit" className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700">
          Buscar
        </button>
      </form>

      {!current ? (
        <p role="status" className="text-sm text-slate-500">Cargando alumnos...</p>
      ) : current.error || !response ? (
        <div className="space-y-2 text-sm text-slate-600">
          <AlertMessage title={current.error} />
          <p>{current.error}</p>
          <button type="button" className="font-semibold underline" onClick={() => setQuery({ ...query, retry: query.retry + 1 })}>
            Reintentar
          </button>
        </div>
      ) : response.data.length === 0 ? (
        <p className="text-sm text-slate-500">
          {query.search ? "Ningún alumno coincide con la búsqueda." : "Todavía no hay alumnos registrados."}
        </p>
      ) : (
        <>
          <p className="text-sm text-slate-500">Alumnos encontrados: {response.meta.total}</p>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-slate-500">
                <tr className="border-b border-slate-200">
                  <th className="px-4 py-3 font-medium">Alumno</th>
                  <th className="px-4 py-3 font-medium">Correo</th>
                  <th className="px-4 py-3 font-medium">Teléfono</th>
                  <th className="px-4 py-3 font-medium">Premium</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {response.data.map((student) => (
                  <tr key={student.id}>
                    <td className="px-4 py-3 font-medium text-slate-800">
                      {[student.name, student.lastName].filter(Boolean).join(" ")}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{student.email}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {student.phone ? [student.phoneCountryCode, student.phone].filter(Boolean).join(" ") : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          student.hasPremiumAccess ? "bg-amber-100 text-amber-800" : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {student.hasPremiumAccess ? "Premium" : "No"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {response && response.meta.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-500">
            Página {query.page} de {response.meta.totalPages}
          </p>
          <div className="flex gap-2">
            <button type="button" className={PAGE_BUTTON} disabled={query.page === 1} onClick={() => setQuery({ ...query, page: query.page - 1 })}>
              Anterior
            </button>
            <button type="button" className={PAGE_BUTTON} disabled={query.page >= response.meta.totalPages} onClick={() => setQuery({ ...query, page: query.page + 1 })}>
              Siguiente
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
