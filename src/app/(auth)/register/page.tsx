"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AuthShell from "@/components/auth/AuthShell";
import FormField from "@/components/auth/FormField";
import FormSelect from "@/components/auth/FormSelect";
import GoogleButton from "@/components/auth/GoogleButton";
import PasswordInput from "@/components/auth/PasswordInput";
import { authService } from "@/services/auth/authService";
import { useToast } from "@/context/ToastContext";
import { useGoogleLogin } from "@/hooks/useGoogleLogin";
import type { RegisterPayload } from "@/types";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EMAIL_MAX = 254;
// El código de país se elige aparte; acá va solo código de área + número
const PHONE_RE = /^\d+(?:[ -]\d+)*$/;
const PHONE_MAX = 16; // con el código de país no supera los 20 caracteres
// Mismos países que acepta el backend (GET /users/phone-countries)
const COUNTRIES = [
  { code: "+54", iso: "AR", name: "Argentina", minDigits: 10, maxDigits: 11, example: "11 5555-1234" },
  { code: "+56", iso: "CL", name: "Chile", minDigits: 9, maxDigits: 9, example: "9 6123-4567" },
  { code: "+57", iso: "CO", name: "Colombia", minDigits: 10, maxDigits: 10, example: "300 123-4567" },
  { code: "+52", iso: "MX", name: "México", minDigits: 10, maxDigits: 10, example: "55 1234-5678" },
  { code: "+51", iso: "PE", name: "Perú", minDigits: 8, maxDigits: 9, example: "912 345-678" },
  { code: "+598", iso: "UY", name: "Uruguay", minDigits: 8, maxDigits: 9, example: "99 123-456" },
];
const findCountry = (code: string) => COUNTRIES.find((c) => c.code === code) ?? COUNTRIES[0];
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const NAME_RE = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ\s.'-]+$/;
const NAME_MIN = 2;
const NAME_MAX = 20;

// Las claves coinciden con RegisterPayload
type Form = RegisterPayload;

function validate(form: Form) {
  const errs: Partial<Form> = {};
  const nameErr = (v: string, label: string) => {
    const t = v.trim();
    if (!t) return `El ${label} es obligatorio.`;
    if (t.length < NAME_MIN || t.length > NAME_MAX) return `El ${label} debe tener entre ${NAME_MIN} y ${NAME_MAX} caracteres.`;
    if (!NAME_RE.test(t)) return `El ${label} solo puede contener letras.`;
  };
  const nErr = nameErr(form.name, "nombre");
  if (nErr) errs.name = nErr;
  const aErr = nameErr(form.lastName, "apellido");
  if (aErr) errs.lastName = aErr;

  const email = form.email.trim();
  if (!email) errs.email = "El email es obligatorio.";
  else if (!email.includes("@")) errs.email = "El email debe contener el carácter especial @.";
  else if (email.length > EMAIL_MAX) errs.email = `El email no puede superar los ${EMAIL_MAX} caracteres.`;
  else if (!EMAIL_RE.test(email)) errs.email = "Ingresá un email válido (ej. usuario@mail.com).";

  const tel = form.phone.trim();
  const country = findCountry(form.phoneCountryCode);
  const digits = tel.replace(/\D/g, "").length;
  const range = country.minDigits === country.maxDigits ? `${country.minDigits}` : `${country.minDigits} u ${country.maxDigits}`;
  if (!tel) errs.phone = "El teléfono es obligatorio.";
  else if (tel.startsWith("+")) errs.phone = "No incluyas el código de país: elegilo en la lista.";
  else if (!PHONE_RE.test(tel)) errs.phone = `Usá solo números, espacios o guiones (ej. ${country.example}).`;
  else if (digits < country.minDigits || digits > country.maxDigits)
    errs.phone = `Para ${country.name} ingresá ${range} dígitos, con código de área.`;

  if (!form.birthDate) errs.birthDate = "La fecha de nacimiento es obligatoria.";
  else {
    const [y, m, day] = form.birthDate.split("-").map(Number);
    const d = new Date(y, (m || 1) - 1, day || 1);
    const valid = DATE_RE.test(form.birthDate) && d.getFullYear() === y && d.getMonth() === m - 1 && d.getDate() === day;
    if (!valid) errs.birthDate = "Ingresá una fecha válida (AAAA-MM-DD).";
    else if (y < 1900) errs.birthDate = "El año no puede ser anterior a 1900.";
    else if (d > new Date()) errs.birthDate = "La fecha no puede ser futura.";
  }

  const pw = form.password;
  if (!pw) errs.password = "La contraseña es obligatoria.";
  else if (pw.length < 10 || pw.length > 20) errs.password = "La contraseña debe tener entre 10 y 20 caracteres.";
  else if (!/\d/.test(pw)) errs.password = "La contraseña debe incluir al menos un número.";
  else if (!/[^A-Za-z0-9\s]/.test(pw)) errs.password = "La contraseña debe incluir al menos un carácter especial (ej. ! @ # $ %).";
  else if (/\s/.test(pw)) errs.password = "La contraseña no puede contener espacios.";
  if (!form.confirmPassword) errs.confirmPassword = "Confirmá tu contraseña.";
  else if (form.confirmPassword !== form.password) errs.confirmPassword = "Las contraseñas no coinciden.";
  return errs;
}

export default function RegisterPage() {
  const router = useRouter();
  const { notify } = useToast();
  const [form, setForm] = useState<Form>({ name: "", lastName: "", email: "", phoneCountryCode: COUNTRIES[0].code, phone: "", birthDate: "", password: "", confirmPassword: "" });
  const [touched, setTouched] = useState<Partial<Record<keyof Form, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);
  const google = useGoogleLogin(setLoading, setFormError);

  // Se recalcula en cada tecla; solo se muestra en campos ya usados (o tras enviar)
  const errors = validate(form);
  const touch = (k: keyof Form) => setTouched((t) => ({ ...t, [k]: true }));

  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { value } = e.target;
    setForm((f) => ({ ...f, [k]: value }));
    // El input de fecha emite años parciales (0002, 0019...) mientras se escribe
    if (k !== "birthDate" || Number(value.split("-")[0]) >= 1000) touch(k);
  };

  const field = (k: keyof Form) => ({
    name: k,
    value: form[k],
    onChange: set(k),
    onBlur: () => touch(k),
    error: submitted || touched[k] ? errors[k] : undefined,
  });

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (Object.keys(errors).length) return;

    setFormError("");
    setLoading(true);
    try {
      await authService.register({
        name: form.name.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        phoneCountryCode: form.phoneCountryCode,
        phone: form.phone.trim(),
        birthDate: form.birthDate,
        password: form.password,
        confirmPassword: form.confirmPassword,
      });
      notify("¡Cuenta creada! Ya podés iniciar sesión.", "success");
      router.push("/login");
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Ocurrió un error inesperado.");
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Crear cuenta" subtitle="Empezá a aprender hoy">
      <form onSubmit={onSubmit} noValidate className="space-y-2.5">
        {formError && (
          <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {formError}
          </div>
        )}
        <div className="grid min-w-0 gap-3 sm:gap-4 md:grid-cols-2">
          <FormField label="Nombre" maxLength={NAME_MAX} autoComplete="given-name" {...field("name")} />
          <FormField label="Apellido" maxLength={NAME_MAX} autoComplete="family-name" {...field("lastName")} />
        </div>
        <FormField label="Email" type="email" maxLength={EMAIL_MAX} autoComplete="email" {...field("email")} />
        <div className="grid min-w-0 grid-cols-[7rem_minmax(0,1fr)] items-start gap-3 sm:gap-4">
          <FormSelect label="Código país" name="phoneCountryCode" autoComplete="tel-country-code" value={form.phoneCountryCode} onChange={set("phoneCountryCode")}>
            {COUNTRIES.map((c) => (
              <option key={c.code} value={c.code} title={c.name}>
                {c.code} {c.iso}
              </option>
            ))}
          </FormSelect>
          <FormField label="Teléfono" type="tel" maxLength={PHONE_MAX} inputMode="tel" autoComplete="tel-national" placeholder={findCountry(form.phoneCountryCode).example} {...field("phone")} />
        </div>
        <FormField label="Fecha de nacimiento" type="date" autoComplete="bday" min="1900-01-01" max={new Date().toISOString().slice(0, 10)} {...field("birthDate")} />
        <PasswordInput label="Contraseña" maxLength={20} autoComplete="new-password" {...field("password")} />
        <PasswordInput label="Confirmar contraseña" toggleLabel="Mostrar confirmación de contraseña" maxLength={20} autoComplete="new-password" {...field("confirmPassword")} />
        <button type="submit" disabled={loading} className="w-full rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-60">
          {loading ? "Creando cuenta..." : "Registrarme"}
        </button>
      </form>

      <div className="my-3 flex items-center gap-3 text-xs text-slate-400">
        <span className="h-px flex-1 bg-slate-200" /> o <span className="h-px flex-1 bg-slate-200" />
      </div>
      <GoogleButton disabled={loading} onCredential={google} onError={setFormError} />

      <p className="mt-3 text-center text-sm text-slate-500">
        ¿Ya tenés cuenta?{" "}
        <Link href="/login" className="font-semibold text-slate-900 hover:underline">
          Iniciá sesión
        </Link>
      </p>
    </AuthShell>
  );
}
