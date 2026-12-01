"use client";

import { useState } from "react";
import FormField from "@/components/auth/FormField";
import { DONATION_CURRENCY, DONATION_MAX_AMOUNT, DONATION_MIN_AMOUNT, DONATION_SUGGESTED_AMOUNTS, formatMoney } from "@/config/donations";
import type { CreateDonationPayload } from "@/types";

// Dígitos con hasta 2 decimales; sin separadores de miles para que "1.000" no se lea como 1
const AMOUNT_RE = /^\d+(?:[.,]\d{1,2})?$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Límites de `CreateDonationDto`
const NAME_MAX = 150;
const EMAIL_MAX = 254;
const MESSAGE_MAX = 500;

const parseAmount = (value: string) => Number(value.trim().replace(",", "."));

function validateAmount(value: string) {
  const v = value.trim();
  if (!v) return "El importe es obligatorio.";
  if (v.startsWith("-")) return `El importe mínimo es ${formatMoney(DONATION_MIN_AMOUNT)}.`;
  if (!AMOUNT_RE.test(v)) return "Ingresá solo números, sin separador de miles y con hasta 2 decimales.";
  const n = parseAmount(v);
  if (n < DONATION_MIN_AMOUNT) return `El importe mínimo es ${formatMoney(DONATION_MIN_AMOUNT)}.`;
  if (n > DONATION_MAX_AMOUNT) return `El importe máximo es ${formatMoney(DONATION_MAX_AMOUNT)}.`;
}

const validateEmail = (value: string) => (value.trim() && !EMAIL_RE.test(value.trim()) ? "Ingresá un email válido." : undefined);

interface Props {
  /** Datos del usuario para autocompletar; se pueden editar o borrar */
  defaultName: string;
  defaultEmail: string;
  loading: boolean;
  onDonate: (data: CreateDonationPayload) => void;
}

export default function DonationForm({ defaultName, defaultEmail, loading, onDonate }: Props) {
  const [amount, setAmount] = useState("");
  const [donorName, setDonorName] = useState(defaultName.slice(0, NAME_MAX));
  const [donorEmail, setDonorEmail] = useState(defaultEmail);
  const [message, setMessage] = useState("");
  const [touched, setTouched] = useState(false);
  const amountError = validateAmount(amount);
  const emailError = validateEmail(donorEmail);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!amountError && !emailError) onDonate({ amount: parseAmount(amount), currency: DONATION_CURRENCY, donorName, donorEmail, message });
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div>
        <h2 className="text-lg font-bold">Apoyá a Aula Para Todos</h2>
        <p className="mt-1 text-sm leading-6 text-slate-600">Tu donación ayuda a sostener este proyecto educativo.</p>
      </div>
      <div role="group" aria-label="Importes sugeridos" className="flex flex-wrap gap-2">
        {DONATION_SUGGESTED_AMOUNTS.map((value) => {
          const selected = parseAmount(amount) === value;
          return (
            <button
              key={value}
              type="button"
              aria-pressed={selected}
              onClick={() => setAmount(String(value))}
              className={`cursor-pointer rounded-lg border px-3 py-2 text-sm font-semibold transition ${
                selected ? "border-slate-900 bg-slate-900 text-white" : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
              }`}
            >
              {formatMoney(value)}
            </button>
          );
        })}
      </div>
      <div className="max-w-xs">
        <FormField
          label={`Importe (${DONATION_CURRENCY})`}
          name="amount"
          type="text"
          inputMode="decimal"
          autoComplete="off"
          maxLength={12}
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          onBlur={() => amount && setTouched(true)}
          error={touched ? amountError : undefined}
        />
      </div>
      <div className="grid min-w-0 gap-4 md:grid-cols-2">
        <FormField label="Nombre (opcional)" name="donorName" autoComplete="name" maxLength={NAME_MAX} value={donorName} onChange={(e) => setDonorName(e.target.value)} />
        <FormField
          label="Email (opcional)"
          name="donorEmail"
          type="email"
          autoComplete="email"
          maxLength={EMAIL_MAX}
          value={donorEmail}
          onChange={(e) => setDonorEmail(e.target.value)}
          error={touched ? emailError : undefined}
        />
      </div>
      <div>
        <label htmlFor="message" className="mb-0.5 block text-sm font-medium text-slate-700">
          Mensaje (opcional)
        </label>
        <textarea
          id="message"
          name="message"
          rows={3}
          maxLength={MESSAGE_MAX}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="block w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 outline-none focus:border-slate-600"
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="cursor-pointer rounded-lg bg-slate-900 px-5 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Redirigiendo al pago..." : "Donar"}
      </button>
    </form>
  );
}
