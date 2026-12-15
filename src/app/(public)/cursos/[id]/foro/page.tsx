"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import CourseForum from "@/components/forum/CourseForum";
import { ForumGate } from "@/components/forum/ForumShared";

export default function CourseForumPage() {
  const { id } = useParams<{ id: string }>();

  return (
    <section className="mx-auto w-full max-w-4xl px-4 py-8">
      <Suspense fallback={<p className="text-center text-sm text-slate-500">Cargando el foro...</p>}>
        <ForumGate>{(token, isAdmin) => <CourseForum key={id} courseId={id} token={token} isAdmin={isAdmin} />}</ForumGate>
      </Suspense>
    </section>
  );
}
