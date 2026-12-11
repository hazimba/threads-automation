"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

type Status =
  | "draft"
  | "approved"
  | "scheduled"
  | "publishing"
  | "published"
  | "failed";

type Post = {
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

const posts: Post[] = [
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

const statuses: Status[] = [
  "draft",
  "approved",
  "scheduled",
  "publishing",
  "published",
  "failed",
];
const topics = [...new Set(posts.map((post) => post.topic))];

function formatDate(date: string | null) {
  if (!date) return "-";

  return new Date(date).toLocaleString("en-MY", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kuala_Lumpur",
  });
}

function PostLibraryPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [topic, setTopic] = useState("all");
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);

  const filteredPosts = posts.filter((post) => {
    const matchesSearch = `${post.content} ${post.topic}`
      .toLowerCase()
      .includes(search.trim().toLowerCase());
    const matchesStatus = status === "all" || post.status === status;
    const matchesTopic = topic === "all" || post.topic === topic;

    return matchesSearch && matchesStatus && matchesTopic;
  });

  return (
    <main className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 md:py-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Post library</h1>
          <p className="text-sm text-muted-foreground">
            {filteredPosts.length} posts · Sample data
          </p>
        </div>
        <Button>
          <Link href="/create-post" className="flex items-center gap-2">
            <Plus className="size-4" /> Create post
          </Link>
        </Button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            aria-label="Search posts"
            placeholder="Search posts..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={status} onValueChange={() => setStatus}>
          <SelectTrigger aria-label="Status" className="w-full sm:w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {statuses.map((item) => (
              <SelectItem key={item} value={item} className="capitalize">
                {item}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={topic} onValueChange={() => setTopic}>
          <SelectTrigger aria-label="Topic" className="w-full sm:w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All topics</SelectItem>
            {topics.map((item) => (
              <SelectItem key={item} value={item}>
                {item}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {filteredPosts.length === 0 ? (
        <p className="rounded-md border py-12 text-center text-sm text-muted-foreground">
          No posts found.
        </p>
      ) : (
        <>
          <div className="hidden overflow-x-auto rounded-md border lg:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Content</TableHead>
                  <TableHead>Topic</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Scheduled at</TableHead>
                  <TableHead>Published at</TableHead>
                  <TableHead>Created at</TableHead>
                  <TableHead>Updated at</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPosts.map((post) => (
                  <TableRow key={post.id}>
                    <TableCell className="min-w-48 max-w-72 whitespace-normal">
                      <p className="line-clamp-3">{post.content}</p>
                    </TableCell>
                    <TableCell>{post.topic}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="capitalize">
                        {post.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{formatDate(post.scheduled_at)}</TableCell>
                    <TableCell>{formatDate(post.published_at)}</TableCell>
                    <TableCell>{formatDate(post.created_at)}</TableCell>
                    <TableCell>{formatDate(post.updated_at)}</TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedPost(post)}
                      >
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:hidden">
            {filteredPosts.map((post) => (
              <div key={post.id} className="space-y-3 rounded-md border p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium">{post.topic}</span>
                  <Badge variant="outline" className="capitalize">
                    {post.status}
                  </Badge>
                </div>
                <p className="whitespace-pre-wrap break-words text-sm">
                  {post.content}
                </p>
                <div className="space-y-1 border-t pt-3 text-xs text-muted-foreground">
                  <p>Scheduled: {formatDate(post.scheduled_at)}</p>
                  <p>Published: {formatDate(post.published_at)}</p>
                  <p>Created: {formatDate(post.created_at)}</p>
                  <p>Updated: {formatDate(post.updated_at)}</p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={() => setSelectedPost(post)}
                >
                  View post
                </Button>
              </div>
            ))}
          </div>
        </>
      )}

      <Dialog
        open={!!selectedPost}
        onOpenChange={(open) => !open && setSelectedPost(null)}
      >
        <DialogContent className="max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Post details</DialogTitle>
            <DialogDescription>{selectedPost?.topic}</DialogDescription>
          </DialogHeader>
          {selectedPost && (
            <div className="space-y-4 text-sm">
              <Badge variant="outline" className="capitalize">
                {selectedPost.status}
              </Badge>
              <p className="whitespace-pre-wrap break-words">
                {selectedPost.content}
              </p>
              <div className="space-y-2 border-t pt-4 break-words">
                <p>ID: {selectedPost.id}</p>
                <p>Prompt: {selectedPost.prompt || "-"}</p>
                <p>
                  Generated content: {selectedPost.generated_content || "-"}
                </p>
                <p>Threads ID: {selectedPost.threads_post_id || "-"}</p>
                <p>Scheduled: {formatDate(selectedPost.scheduled_at)}</p>
                <p>Published: {formatDate(selectedPost.published_at)}</p>
                <p>Created: {formatDate(selectedPost.created_at)}</p>
                <p>Updated: {formatDate(selectedPost.updated_at)}</p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </main>
  );
}

export default PostLibraryPage;
