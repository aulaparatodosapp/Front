import { apiRequest, BAD_RESPONSE } from "@/services/http";
import type { CourseForumPage, ForumPage, ForumQuery, ForumThread } from "@/types/forum";

const messages = {
  403: "El foro es solo para alumnos con la inscripción aprobada en este curso.",
  404: "No encontramos esa publicación.",
};

function toQuery(query: ForumQuery) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value) params.set(key, String(value));
  }
  const text = params.toString();
  return text ? `?${text}` : "";
}

function parsePage<T extends ForumPage>(response: unknown): T {
  const page = response as T | null;
  if (!page || !Array.isArray(page.data) || typeof page.meta?.totalPages !== "number") {
    throw new Error(BAD_RESPONSE);
  }
  return page;
}

function parseThread(response: unknown): ForumThread {
  const thread = response as ForumThread | null;
  if (!thread || typeof thread.id !== "string" || !Array.isArray(thread.replies)) {
    throw new Error(BAD_RESPONSE);
  }
  return thread;
}

/** Acciones de moderación; el backend solo las acepta de un administrador. */
function moderate(token: string, path: string, value?: boolean) {
  return apiRequest(`/admin/forum/${path}`, {
    method: value === undefined ? "DELETE" : "PATCH",
    body: value === undefined ? undefined : { value },
    token,
    messages,
  });
}

export const forumService = {
  async listCourse(courseId: string, query: ForumQuery, token: string) {
    const path = `/courses/${encodeURIComponent(courseId)}/forum/threads${toQuery(query)}`;
    return parsePage<CourseForumPage>(await apiRequest(path, { token, messages }));
  },

  async listAll(query: ForumQuery, token: string) {
    return parsePage<ForumPage>(await apiRequest(`/admin/forum/threads${toQuery(query)}`, { token }));
  },

  async getThread(threadId: string, token: string) {
    return parseThread(await apiRequest(`/forum/threads/${encodeURIComponent(threadId)}`, { token, messages }));
  },

  async createThread(courseId: string, body: { title: string; body: string; lessonId?: string }, token: string) {
    const path = `/courses/${encodeURIComponent(courseId)}/forum/threads`;
    return parseThread(await apiRequest(path, { method: "POST", body, token, messages }));
  },

  async reply(threadId: string, body: string, token: string) {
    const path = `/forum/threads/${encodeURIComponent(threadId)}/replies`;
    return parseThread(await apiRequest(path, { method: "POST", body: { body }, token, messages }));
  },

  pin: (id: string, value: boolean, token: string) => moderate(token, `threads/${id}/pin`, value),
  close: (id: string, value: boolean, token: string) => moderate(token, `threads/${id}/close`, value),
  hide: (id: string, value: boolean, token: string) => moderate(token, `threads/${id}/hide`, value),
  remove: (id: string, token: string) => moderate(token, `threads/${id}`),
  official: (id: string, value: boolean, token: string) => moderate(token, `replies/${id}/official`, value),
  hideReply: (id: string, value: boolean, token: string) => moderate(token, `replies/${id}/hide`, value),
  removeReply: (id: string, token: string) => moderate(token, `replies/${id}`),
};
