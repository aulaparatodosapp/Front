"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import SessionNavbar from "@/components/auth/SessionNavbar";
import Footer from "@/components/layout/Footer";
import { loginDestination, nextFromUrl } from "@/lib/loginRedirect";

/** Si ya hay sesión, /login y /register redirigen a `?next=` o al inicio del rol */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Mismo cálculo que useFinishLogin: este efecto también corre al iniciar sesión
    if (!isLoading && user) router.replace(loginDestination(user.role, nextFromUrl()));
  }, [isLoading, user, router]);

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
