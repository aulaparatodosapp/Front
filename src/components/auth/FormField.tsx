interface Props extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  /** Control que se muestra dentro del input, a la derecha */
  suffix?: React.ReactNode;
}

export default function FormField({ label, error, suffix, id, className, ...rest }: Props) {
  const fieldId = id ?? rest.name;
  const input = (
    <input
      id={fieldId}
      aria-invalid={!!error}
      aria-describedby={error ? `${fieldId}-error` : undefined}
      className={`block w-full min-w-0 max-w-full rounded-xl border bg-white px-3 py-1.5 text-sm text-slate-900 outline-none focus:border-slate-600 ${
        error ? "border-red-400" : "border-slate-300"
      } ${suffix ? "pr-10" : ""} ${className ?? ""}`}
      {...rest}
    />
  );
  return (
    <div className="min-w-0">
      <label htmlFor={fieldId} className="mb-0.5 block text-sm font-medium text-slate-700">
        {label}
      </label>
      {suffix ? (
        <div className="relative">
          {input}
          {suffix}
        </div>
      ) : (
        input
      )}
      {error && (
        <p id={`${fieldId}-error`} className="mt-0.5 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
