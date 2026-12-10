"use client";

import { useState } from "react";
import Link from "next/link";
import AuthShell from "@/components/auth/AuthShell";
import FormField from "@/components/auth/FormField";
import GoogleButton from "@/components/auth/GoogleButton";
import PasswordInput from "@/components/auth/PasswordInput";
import { AUTH_MOCK } from "@/config/api";
import { authService } from "@/services/auth/authService";
import { useFinishLogin } from "@/hooks/useFinishLogin";
import { useGoogleLogin } from "@/hooks/useGoogleLogin";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EMAIL_MAX = 254;
// El backend exige 8; las cuentas mock usan contraseñas más cortas
const PASSWORD_MIN = AUTH_MOCK ? 6 : 8;
const PASSWORD_MAX = 64;

export default function LoginPage() {
  const finish = useFinishLogin();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  const google = useGoogleLogin(setLoading, setFormError);

  const run = async () => {
    setFormError("");
    setLoading(true);
    try {
      finish(await authService.login(email.trim(), password));
    } catch (e) {
      setFormError(e instanceof Error ? e.message : "Ocurrió un error inesperado.");
      setLoading(false);
    }
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: typeof errors = {};
    if (!email.trim()) errs.email = "El email es obligatorio.";
    else if (email.length > EMAIL_MAX) errs.email = `El email no puede superar los ${EMAIL_MAX} caracteres.`;
    else if (!EMAIL_RE.test(email)) errs.email = "Ingresá un email válido.";
    if (!password) errs.password = "La contraseña es obligatoria.";
    else if (password.length < PASSWORD_MIN) errs.password = `La contraseña debe tener al menos ${PASSWORD_MIN} caracteres.`;
    else if (password.length > PASSWORD_MAX) errs.password = `La contraseña no puede superar los ${PASSWORD_MAX} caracteres.`;
    setErrors(errs);
    if (Object.keys(errs).length) return;
    run();
  };

  return (
    <AuthShell title="Iniciar sesión" subtitle="Accedé a tu aula virtual">
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        {formError && (
          <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {formError}
          </div>
        )}
        <FormField label="Email" name="email" type="email" maxLength={EMAIL_MAX} autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />
        <PasswordInput label="Contraseña" name="password" maxLength={PASSWORD_MAX} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} error={errors.password} />
        <p className="-mt-2.5 text-right text-sm">
          <Link href="/forgot-password" className="font-semibold text-slate-900 hover:underline">
            ¿Olvidaste tu contraseña?
          </Link>
        </p>
        <button type="submit" disabled={loading} className="w-full rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-60">
          {loading ? "Ingresando..." : "Iniciar sesión"}
        </button>
      </form>

      <div className="my-4 flex items-center gap-3 text-xs text-slate-400">
        <span className="h-px flex-1 bg-slate-200" /> o <span className="h-px flex-1 bg-slate-200" />
      </div>
      <GoogleButton disabled={loading} onCredential={google} onError={setFormError} />

      <p className="mt-6 text-center text-sm text-slate-500">
        ¿No tenés cuenta?{" "}
        <Link href="/register" className="font-semibold text-slate-900 hover:underline">
          Registrate
        </Link>
      </p>
    </AuthShell>
  );
}
