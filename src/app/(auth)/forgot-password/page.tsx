"use client";

import { useState } from "react";
import Link from "next/link";
import AuthShell from "@/components/auth/AuthShell";
import FormField from "@/components/auth/FormField";
import { authService } from "@/services/auth/authService";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EMAIL_MAX = 254;

function emailError(value: string): string | undefined {
  const email = value.trim();
  if (!email) return "El email es obligatorio.";
  if (email.length > EMAIL_MAX) return `El email no puede superar los ${EMAIL_MAX} caracteres.`;
  if (!EMAIL_RE.test(email)) return "Ingresá un email válido.";
}

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string>();
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const onEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value);
    setError(undefined);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const invalid = emailError(email);
    setError(invalid);
    if (invalid) return;

    setFormError("");
    setLoading(true);
    try {
      await authService.requestPasswordReset(email.trim());
      setSent(true);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Ocurrió un error inesperado.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Recuperar contraseña" subtitle="Te enviamos las instrucciones por email">
      {sent ? (
        // No confirma si la cuenta existe
        <div role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          Si hay una cuenta registrada con ese email, vas a recibir las instrucciones para restablecer tu contraseña. Revisá también la carpeta de spam.
        </div>
      ) : (
        <form onSubmit={onSubmit} noValidate className="space-y-4">
          {formError && (
            <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {formError}
            </div>
          )}
          <FormField label="Email" name="email" type="email" maxLength={EMAIL_MAX} autoComplete="email" value={email} onChange={onEmailChange} error={error} />
          <button type="submit" disabled={loading} className="w-full rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-60">
            {loading ? "Enviando..." : "Enviar instrucciones"}
          </button>
        </form>
      )}

      <p className="mt-6 text-center text-sm text-slate-500">
        <Link href="/login" className="font-semibold text-slate-900 hover:underline">
          Volver a iniciar sesión
        </Link>
      </p>
    </AuthShell>
  );
}
