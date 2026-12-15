"use client";

import { useCallback } from "react";
import Link from "next/link";
import { useLoad } from "@/hooks/useLoad";
import { enrollmentService } from "@/services/enrollment/enrollmentService";
import { CARD, ForumGate, LoadError, PRIMARY } from "@/components/forum/ForumShared";

function MyForums({ token }: { token: string }) {
  const load = useCallback(
    () => enrollmentService.getMyEnrollments(token, { status: "approved", page: 1, limit: 50 }),
    [token]
  );
  const { data, error, loading, reload } = useLoad(load);

  if (error) return <LoadError message={error} onRetry={reload} />;
  if (loading || !data) return <p className="text-sm text-slate-500">Cargando tus foros...</p>;

  if (data.data.length === 0) {
    return (
      <p className={`${CARD} text-center text-sm text-slate-500`}>
        Todavía no tenés cursos aprobados. El foro de cada curso se habilita cuando aprueban tu inscripción.
      </p>
    );
  }

  return (
    <ul className="grid gap-3 md:grid-cols-2">
      {data.data.map((enrollment) => (
        <li key={enrollment.id} className={`${CARD} flex flex-wrap items-center justify-between gap-3`}>
          <h3 className="min-w-0 break-words font-bold text-slate-900">{enrollment.course.titulo}</h3>
          <Link href={`/cursos/${enrollment.courseId}/foro`} className={PRIMARY}>
            Entrar al foro
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function StudentForumsPage() {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Foro</h2>
        <p className="mt-1 text-sm text-slate-500">Preguntá y respondé dudas en los foros de tus cursos.</p>
      </div>
      <ForumGate>{(token) => <MyForums token={token} />}</ForumGate>
    </section>
  );
}
