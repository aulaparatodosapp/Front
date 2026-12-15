"use client";

import { useParams } from "next/navigation";
import { ForumGate } from "@/components/forum/ForumShared";
import ThreadView from "@/components/forum/ThreadView";

export default function ForumThreadPage() {
  const { id, threadId } = useParams<{ id: string; threadId: string }>();

  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-8">
      <ForumGate>
        {(token, isAdmin) => <ThreadView key={threadId} courseId={id} threadId={threadId} token={token} isAdmin={isAdmin} />}
      </ForumGate>
    </section>
  );
}
