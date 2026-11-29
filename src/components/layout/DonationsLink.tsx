"use client";

import Link from "next/link";
import { useDonationsHref } from "@/hooks/useDonationsHref";

/** Enlace a donaciones para usar desde componentes de servidor. */
export default function DonationsLink({ className, children }: { className?: string; children: React.ReactNode }) {
  const href = useDonationsHref();
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}
