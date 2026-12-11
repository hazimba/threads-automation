export type Status =
  | "draft"
  | "approved"
  | "scheduled"
  | "publishing"
  | "published"
  | "failed";

export type Post = {
  id: string;
  topic: string;
  content: string;
  prompt: string | null;
  generated_content: string | null;
  status: Status;
  scheduled_at: string | null;
  published_at: string | null;
  threads_post_id: string | null;
  created_at: string;
  updated_at: string;
};
