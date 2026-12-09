"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import FormField from "@/components/auth/FormField";

type Props = Omit<React.ComponentProps<typeof FormField>, "type" | "suffix"> & {
  /** Nombre fijo del botón; el estado lo anuncia aria-pressed */
  toggleLabel?: string;
};

export default function PasswordInput({ className, disabled, toggleLabel = "Mostrar contraseña", ...rest }: Props) {
  const [isVisible, setIsVisible] = useState(false);
  const Icon = isVisible ? EyeOff : Eye;

  return (
    <FormField
      // Con la contraseña visible, evita que el navegador la corrija o la capitalice
      autoCapitalize="none"
      autoCorrect="off"
      spellCheck={false}
      {...rest}
      type={isVisible ? "text" : "password"}
      disabled={disabled}
      // Oculta el ojo nativo de Edge para que no aparezcan dos
      className={`[&::-ms-reveal]:hidden ${className ?? ""}`}
      suffix={
        <button
          type="button"
          disabled={disabled}
          onClick={() => setIsVisible((v) => !v)}
          // El input conserva el foco: no se dispara su onBlur al tocar el ojo
          onMouseDown={(e) => e.preventDefault()}
          aria-label={toggleLabel}
          aria-pressed={isVisible}
          className="absolute inset-y-0 right-0 flex w-10 items-center justify-center rounded-r-xl text-slate-400 hover:text-slate-700 focus-visible:text-slate-700 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-slate-600 disabled:pointer-events-none disabled:opacity-60"
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
        </button>
      }
    />
  );
}
