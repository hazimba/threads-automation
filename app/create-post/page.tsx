"use client";

import { useState } from "react";
import { Sparkles, Save, CalendarDays, Send, AtSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";

const topics = [
  "Web Development",
  "SEO",
  "AI & Automation",
  "Technology",
  "Freelancing",
  "Business",
  "Others",
];
const MAX_CHARACTERS = 500;

export default function CreatePostPage() {
  const [topic, setTopic] = useState("");
  const [customTopic, setCustomTopic] = useState("");
  const [language, setLanguage] = useState("ms");
  const [instructions, setInstructions] = useState("");
  const [content, setContent] = useState("");
  const [schedule, setSchedule] = useState("now");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const count = Array.from(content).length;
  const validTopic = !!topic && (topic !== "Others" || !!customTopic.trim());
  const validContent = !!content.trim() && count <= MAX_CHARACTERS;
  const [notice, setNotice] = useState("");

  return (
    <main className="min-h-screen bg-muted/30 px-4 py-6 sm:py-10">
      <div className="mx-auto w-full max-w-3xl space-y-6">
        <header className="space-y-2">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <AtSign className="size-4" /> Threads / Create post
          </div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Create a post
          </h1>
          <p className="text-sm text-muted-foreground">
            Write, generate and schedule your Threads content.
          </p>
        </header>
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Content preferences</CardTitle>
            <CardDescription>
              Choose what you want to write about.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="min-w-0 space-y-2">
                <Label htmlFor="topic">Topic</Label>
                <Select value={topic} onValueChange={() => setTopic}>
                  <SelectTrigger id="topic" className="w-full">
                    <SelectValue placeholder="Select a topic" />
                  </SelectTrigger>
                  <SelectContent>
                    {topics.map((item) => (
                      <SelectItem key={item} value={item}>
                        {item}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="min-w-0 space-y-2">
                <Label htmlFor="language">Language</Label>
                <Select value={language} onValueChange={() => setLanguage}>
                  <SelectTrigger id="language" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ms">Bahasa Melayu</SelectItem>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="mixed">Malay + English</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            {topic === "Others" && (
              <div className="space-y-2">
                <Label htmlFor="custom-topic">Custom topic</Label>
                <Input
                  id="custom-topic"
                  value={customTopic}
                  onChange={(e) => setCustomTopic(e.target.value)}
                  placeholder="Enter your topic"
                />
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="instructions">
                Additional instructions{" "}
                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
              </Label>
              <Textarea
                id="instructions"
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="e.g. Use casual Malay and focus on business owners."
                className="min-h-20 resize-y"
              />
            </div>
            <Button
              type="button"
              variant="outline"
              className="w-full"
              disabled={!validTopic}
              onClick={() =>
                setNotice("UI only: content generation is not connected yet.")
              }
            >
              <Sparkles className="size-4" /> Auto generate content
            </Button>
            <Separator />
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="content">Post content</Label>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setContent("")}
                >
                  Clear
                </Button>
              </div>
              <Textarea
                id="content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write something worth sharing..."
                className="min-h-48 resize-y"
                aria-invalid={count > MAX_CHARACTERS}
              />
              <div className="flex justify-between gap-2 text-xs text-muted-foreground">
                <span>
                  {count > MAX_CHARACTERS
                    ? "Character limit exceeded"
                    : "Threads text post"}
                </span>
                <span
                  className={count > MAX_CHARACTERS ? "text-destructive" : ""}
                >
                  {count} / {MAX_CHARACTERS}
                </span>
              </div>
            </div>
            <Separator />
            <div className="space-y-4">
              <h2 className="text-sm font-semibold">Publishing schedule</h2>
              <RadioGroup
                value={schedule}
                onValueChange={setSchedule}
                className="grid gap-3 sm:grid-cols-2"
              >
                <Label
                  htmlFor="now"
                  className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 ${
                    schedule === "now" ? "border-primary bg-muted/50" : ""
                  }`}
                >
                  <RadioGroupItem id="now" value="now" className="mt-0.5" />
                  <span className="space-y-1">
                    <span className="block font-medium">Publish now</span>
                    <span className="block text-xs font-normal text-muted-foreground">
                      Post immediately.
                    </span>
                  </span>
                </Label>
                <Label
                  htmlFor="later"
                  className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 ${
                    schedule === "later" ? "border-primary bg-muted/50" : ""
                  }`}
                >
                  <RadioGroupItem id="later" value="later" className="mt-0.5" />
                  <span className="space-y-1">
                    <span className="block font-medium">
                      Schedule for later
                    </span>
                    <span className="block text-xs font-normal text-muted-foreground">
                      Choose a date and time.
                    </span>
                  </span>
                </Label>
              </RadioGroup>
              {schedule === "later" && (
                <>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="min-w-0 space-y-2">
                      <Label htmlFor="date">Date</Label>
                      <Input
                        id="date"
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="w-full min-w-0"
                      />
                    </div>
                    <div className="min-w-0 space-y-2">
                      <Label htmlFor="time">Time</Label>
                      <Input
                        id="time"
                        type="time"
                        value={time}
                        onChange={(e) => setTime(e.target.value)}
                        className="w-full min-w-0"
                      />
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Asia/Kuala_Lumpur (GMT+8)
                  </p>
                </>
              )}
            </div>
            <Separator />
            <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                disabled={!content.trim()}
                onClick={() =>
                  setNotice("UI only: draft saving is not connected yet.")
                }
              >
                <Save className="size-4" /> Save as draft
              </Button>
              <Button
                type="button"
                disabled={
                  !validTopic ||
                  !validContent ||
                  (schedule === "later" && (!date || !time))
                }
                onClick={() =>
                  setNotice(
                    "UI only: saving and publishing are not connected yet."
                  )
                }
              >
                {schedule === "later" ? (
                  <CalendarDays className="size-4" />
                ) : (
                  <Send className="size-4" />
                )}
                {schedule === "later" ? "Save & schedule" : "Save & publish"}
              </Button>
            </div>
            {notice && (
              <p role="status" className="text-sm text-muted-foreground">
                {notice}
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
