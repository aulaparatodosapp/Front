"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import SessionNavbar from "@/components/auth/SessionNavbar";
import Footer from "@/components/layout/Footer";
import { loginDestination, nextFromUrl } from "@/lib/loginRedirect";

/**
 * Si ya hay sesión, estas pantallas redirigen a `?next=` o al inicio del rol.
 * Excepción: /reset-password, porque el enlace del email debe funcionar igual.
 */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const keepsSession = usePathname() === "/reset-password";

  useEffect(() => {
    // Mismo cálculo que useFinishLogin: este efecto también corre al iniciar sesión
    if (!isLoading && user && !keepsSession) router.replace(loginDestination(user.role, nextFromUrl()));
  }, [isLoading, user, router, keepsSession]);

  return (
    <div className="flex min-h-screen flex-col">
      <SessionNavbar />
      <div className="flex flex-1 flex-col">
        {isLoading ? (
          <div className="flex flex-1 items-center justify-center bg-slate-50 text-slate-500">Cargando...</div>
        ) : (
          children
        )}
      </div>
      <Footer />
    </div>
  );
}
