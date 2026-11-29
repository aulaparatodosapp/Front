"use client";

import { useState } from "react";
import FormField from "@/components/auth/FormField";
import { DONATION_CURRENCY, DONATION_SUGGESTED_AMOUNTS, formatMoney } from "@/config/donations";

// Dígitos con hasta 2 decimales; sin separadores de miles para que "1.000" no se lea como 1
const AMOUNT_RE = /^\d+(?:[.,]\d{1,2})?$/;

const parseAmount = (value: string) => Number(value.trim().replace(",", "."));

function validate(value: string) {
  const v = value.trim();
  if (!v) return "El importe es obligatorio.";
  if (v.startsWith("-")) return "El importe debe ser mayor a 0.";
  if (!AMOUNT_RE.test(v)) return "Ingresá solo números, sin separador de miles y con hasta 2 decimales.";
  const n = parseAmount(v);
  if (!Number.isFinite(n)) return "Ingresá un importe válido.";
  if (n <= 0) return "El importe debe ser mayor a 0.";
}

interface Props {
  initialAmount?: string;
  loading: boolean;
  onDonate: (amount: number) => void;
}

export default function DonationForm({ initialAmount = "", loading, onDonate }: Props) {
  const [amount, setAmount] = useState(initialAmount);
  const [touched, setTouched] = useState(false);
  const error = validate(amount);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!error) onDonate(parseAmount(amount));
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
          error={touched ? error : undefined}
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="cursor-pointer rounded-lg bg-slate-900 px-5 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Procesando..." : "Donar"}
      </button>
    </form>
  );
}
