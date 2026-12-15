export interface ForumAuthor {
  id: string;
  name: string;
  isStaff: boolean;
}

export interface ForumThreadSummary {
  id: string;
  courseId: string;
  courseTitle?: string;
  lessonId: string | null;
  lessonTitle: string | null;
  title: string;
  author: ForumAuthor;
  pinned: boolean;
  closed: boolean;
  hidden: boolean;
  resolved: boolean;
  replyCount: number;
  createdAt: string;
  lastActivityAt: string;
}

export interface ForumReply {
  id: string;
  body: string;
  official: boolean;
  hidden: boolean;
  createdAt: string;
  author: ForumAuthor;
}

export interface ForumThread extends ForumThreadSummary {
  body: string;
  replies: ForumReply[];
}

export interface ForumPage {
  data: ForumThreadSummary[];
  meta: { total: number; page: number; limit: number; totalPages: number };
}

export interface CourseForumPage extends ForumPage {
  course: { id: string; title: string };
  lessons: { id: string; title: string }[];
}

export type ForumFilter = "" | "open" | "resolved" | "unanswered" | "hidden";

export interface ForumQuery {
  page?: number;
  search?: string;
  filter?: ForumFilter;
  lessonId?: string;
  courseId?: string;
}
