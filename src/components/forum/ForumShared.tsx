"use client";

import AlertMessage from "@/components/AlertMessage";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { AUTH_MOCK } from "@/config/api";
import { loginPath } from "@/lib/loginRedirect";
import type { ForumThreadSummary } from "@/types/forum";

export const CARD = "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm";
export const PRIMARY =
  "rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50";
export const SECONDARY =
  "rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40";
export const FIELD = "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm";

export const formatDate = (value: string) =>
  new Date(value).toLocaleDateString("es-AR", { day: "2-digit", month: "2-digit", year: "numeric" });

/** El foro requiere sesión y la API real; el permiso por curso lo decide el backend. */
export function ForumGate({ children }: { children: (token: string, isAdmin: boolean) => React.ReactNode }) {
  const { user, token, isLoading } = useAuth();
  const pathname = usePathname();

  if (isLoading) return <p className="text-center text-sm text-slate-500">Cargando...</p>;

  if (AUTH_MOCK) {
    return <p className={`${CARD} text-center text-sm text-slate-500`}>El foro requiere conectar el Frontend con la API.</p>;
  }

  if (!user || !token) {
    return (
      <p className={`${CARD} text-center text-sm text-slate-600`}>
        <Link href={loginPath(pathname)} className="font-semibold underline">
          Iniciá sesión
        </Link>{" "}
        para entrar al foro.
      </p>
    );
  }

  return <>{children(token, user.role === "admin")}</>;
}

export function ThreadBadges({ thread }: { thread: ForumThreadSummary }) {
  const badge = "rounded-full px-2.5 py-0.5 text-xs font-semibold";

  return (
    <span className="flex flex-wrap gap-1.5">
      {thread.pinned && <span className={`${badge} bg-indigo-100 text-indigo-800`}>Fijado</span>}
      <span className={`${badge} ${thread.resolved ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}`}>
        {thread.resolved ? "Resuelto" : "Abierto"}
      </span>
      {thread.closed && <span className={`${badge} bg-slate-200 text-slate-600`}>Cerrado</span>}
      {thread.hidden && <span className={`${badge} bg-red-100 text-red-800`}>Oculto</span>}
    </span>
  );
}

export function Pagination({ page, totalPages, onChange }: { page: number; totalPages: number; onChange: (page: number) => void }) {
  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-between">
      <p className="text-sm text-slate-500">
        Página {page} de {totalPages}
      </p>
      <div className="flex gap-2">
        <button type="button" className={SECONDARY} disabled={page <= 1} onClick={() => onChange(page - 1)}>
          Anterior
        </button>
        <button type="button" className={SECONDARY} disabled={page >= totalPages} onClick={() => onChange(page + 1)}>
          Siguiente
        </button>
      </div>
    </div>
  );
}

export function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-5 text-center text-sm text-slate-600">
      <AlertMessage title={message} />
      <p>{message}</p>
      <button type="button" onClick={onRetry} className="font-semibold underline">
        Reintentar
      </button>
    </div>
  );
}
