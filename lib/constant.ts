import { Post, Status } from "./types";

export const statuses: Status[] = [
  "draft",
  "approved",
  "scheduled",
  "publishing",
  "published",
  "failed",
];

export const posts: Post[] = [
  {
    id: "1",
    topic: "SEO",
    content:
      "Kalau orang search nama bisnes korang dekat Google, website korang keluar tak?",
    prompt: null,
    generated_content: null,
    status: "published",
    scheduled_at: null,
    published_at: "2026-12-10T10:00:00+08:00",
    threads_post_id: "demo-1",
    created_at: "2026-12-10T09:00:00+08:00",
    updated_at: "2026-12-10T10:00:00+08:00",
  },
  {
    id: "2",
    topic: "AI & Automation",
    content:
      "Baru setup n8n untuk automate kerja yang aku selalu buat manual. Banyak juga masa boleh jimat rupanya.",
    prompt: null,
    generated_content: null,
    status: "scheduled",
    scheduled_at: "2026-12-12T09:00:00+08:00",
    published_at: null,
    threads_post_id: null,
    created_at: "2026-12-10T11:00:00+08:00",
    updated_at: "2026-12-10T11:00:00+08:00",
  },
  {
    id: "3",
    topic: "Web Development",
    content:
      "Kadang-kadang website dah cantik dekat desktop, tapi bila buka dekat phone terus berterabur.",
    prompt: null,
    generated_content: null,
    status: "draft",
    scheduled_at: null,
    published_at: null,
    threads_post_id: null,
    created_at: "2026-12-10T12:00:00+08:00",
    updated_at: "2026-12-10T12:00:00+08:00",
  },
];
