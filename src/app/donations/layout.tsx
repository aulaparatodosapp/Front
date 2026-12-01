import SessionNavbar from "@/components/auth/SessionNavbar";
import Footer from "@/components/layout/Footer";

/** Pantallas de retorno de Stripe Checkout */
export default function DonationsReturnLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <SessionNavbar />
      <main className="mx-auto w-full max-w-lg flex-1 space-y-4 px-4 py-10">{children}</main>
      <Footer />
    </div>
  );
}
