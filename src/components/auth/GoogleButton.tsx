"use client";

import { useEffect, useRef, useState } from "react";
import Script from "next/script";
import { AUTH_MOCK, GOOGLE_CLIENT_ID } from "@/config/api";

/** Parte de Google Identity Services que usa el front. */
interface GoogleIdentity {
  accounts: {
    id: {
      initialize(options: { client_id: string; callback: (response: { credential?: string }) => void }): void;
      renderButton(parent: HTMLElement, options: Record<string, string | number>): void;
    };
  };
}

declare global {
  interface Window {
    google?: GoogleIdentity;
  }
}

interface Props {
  /** Recibe el ID token que se envía a `POST /auth/google` */
  onCredential: (idToken: string) => void;
  onError: (message: string) => void;
  disabled?: boolean;
}

/**
 * Con el backend real muestra el botón oficial de Google (la única forma de obtener el ID token).
 * En modo mock, o sin ID de cliente configurado, muestra un botón propio.
 */
export default function GoogleButton({ onCredential, onError, disabled }: Props) {
  const container = useRef<HTMLDivElement>(null);
  const callback = useRef(onCredential);
  const [ready, setReady] = useState(false);
  const useGoogle = !AUTH_MOCK && GOOGLE_CLIENT_ID !== "";

  // Google guarda el callback al inicializar: se lee siempre la versión actual
  useEffect(() => {
    callback.current = onCredential;
  }, [onCredential]);

  useEffect(() => {
    const parent = container.current;
    const google = window.google;
    if (!ready || !parent || !google) return;
    google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: ({ credential }) => {
        if (credential) callback.current(credential);
      },
    });
    google.accounts.id.renderButton(parent, {
      type: "standard",
      theme: "outline",
      size: "large",
      text: "continue_with",
      locale: "es",
      // Google admite como máximo 400 px
      width: Math.min(parent.offsetWidth, 400),
    });
  }, [ready]);

  if (useGoogle) {
    return (
      <>
        <Script
          src="https://accounts.google.com/gsi/client"
          onReady={() => setReady(true)}
          onError={() => onError("No pudimos cargar el ingreso con Google.")}
        />
        <div ref={container} aria-disabled={disabled} className={`flex min-h-10 w-full justify-center ${disabled ? "pointer-events-none opacity-60" : ""}`} />
      </>
    );
  }

  return (
    <button
      type="button"
      onClick={() => (AUTH_MOCK ? onCredential("mock") : onError("El ingreso con Google todavía no está configurado."))}
      disabled={disabled}
      className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
    >
      <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
        <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.9 2.4 30.4 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.2C12.4 13.6 17.7 9.5 24 9.5z" />
        <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z" />
        <path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.2C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.9-6.2z" />
        <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.9l-7.9 6.2C6.5 42.6 14.6 48 24 48z" />
      </svg>
      Continuar con Google
    </button>
  );
}
