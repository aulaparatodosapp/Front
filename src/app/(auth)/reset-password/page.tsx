"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import AuthShell from "@/components/auth/AuthShell";
import PasswordInput from "@/components/auth/PasswordInput";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { confirmPasswordError, NEW_PASSWORD_MAX, newPasswordError } from "@/lib/passwordRules";
import { authService } from "@/services/auth/authService";

function ResetPasswordForm() {
  const token = useSearchParams().get("token")?.trim();
  const router = useRouter();
  const { user, logout } = useAuth();
  const { notify } = useToast();
  const [form, setForm] = useState({ password: "", confirmPassword: "" });
  const [touched, setTouched] = useState({ password: false, confirmPassword: false });
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  const errors = {
    password: newPasswordError(form.password),
    confirmPassword: confirmPasswordError(form.password, form.confirmPassword),
  };

  const field = (k: keyof typeof form) => ({
    name: k,
    value: form[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      const { value } = e.target;
      setForm((f) => ({ ...f, [k]: value }));
      setTouched((t) => ({ ...t, [k]: true }));
    },
    onBlur: () => setTouched((t) => ({ ...t, [k]: true })),
    error: touched[k] ? errors[k] : undefined,
  });

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ password: true, confirmPassword: true });
    if (!token || errors.password || errors.confirmPassword) return;

    setFormError("");
    setLoading(true);
    try {
      await authService.confirmPasswordReset({ token, ...form });
      notify("¡Contraseña actualizada! Ya podés iniciar sesión.", "success");
      // Con una sesión abierta hay que cerrarla; logout ya redirige a /login
      if (user) logout();
      else router.push("/login");
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Ocurrió un error inesperado.");
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
        El enlace está incompleto. Abrilo desde el email o pedí uno nuevo.
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      {formError && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {formError}
        </div>
      )}
      <PasswordInput label="Nueva contraseña" maxLength={NEW_PASSWORD_MAX} autoComplete="new-password" {...field("password")} />
      <PasswordInput label="Confirmar contraseña" toggleLabel="Mostrar confirmación de contraseña" maxLength={NEW_PASSWORD_MAX} autoComplete="new-password" {...field("confirmPassword")} />
      <button type="submit" disabled={loading} className="w-full rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-60">
        {loading ? "Guardando..." : "Restablecer contraseña"}
      </button>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <AuthShell title="Restablecer contraseña" subtitle="Elegí una contraseña nueva">
      {/* useSearchParams requiere un límite de Suspense para el prerender */}
      <Suspense fallback={<p className="text-center text-sm text-slate-500">Cargando...</p>}>
        <ResetPasswordForm />
      </Suspense>

      <p className="mt-6 text-center text-sm text-slate-500">
        <Link href="/forgot-password" className="font-semibold text-slate-900 hover:underline">
          Pedir un enlace nuevo
        </Link>
      </p>
    </AuthShell>
  );
}
