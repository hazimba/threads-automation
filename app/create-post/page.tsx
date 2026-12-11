"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { custom, z } from "zod";
import {
  Sparkles,
  Save,
  CalendarDays,
  Send,
  ArrowDown,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Separator } from "@/components/ui/separator";
import { supabase } from "@/lib/supabase/createBrowserClient";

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

const formSchema = z
  .object({
    topic: z.string().min(1, "Select a topic"),
    customTopic: z.string(),
    language: z.enum(["ms", "en", "mixed"]),
    prompt: z.string(),
    generated_content: z.string(),
    content: z
      .string()
      .trim()
      .min(1, "Enter your post content")
      .refine(
        (value) => Array.from(value).length <= MAX_CHARACTERS,
        "Content must not exceed 500 characters"
      ),
    schedule: z.enum(["now", "later"]),
    date: z.string(),
    time: z.string(),
  })
  .refine((value) => value.topic !== "Others" || !!value.customTopic.trim(), {
    path: ["customTopic"],
    message: "Enter a custom topic",
  });

type FormValues = z.infer<typeof formSchema>;

function CreatePostPage() {
  const [notice, setNotice] = useState("");
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      topic: "",
      customTopic: "",
      language: "ms",
      prompt: "",
      generated_content: "",
      content: "",
      schedule: "now",
      date: "",
      time: "",
    },
  });
  const topic = useWatch({ control: form.control, name: "topic" });
  const schedule = useWatch({ control: form.control, name: "schedule" });
  const content = useWatch({ control: form.control, name: "content" });
  const count = Array.from(content).length;
  const saving = form.formState.isSubmitting;

  const [generating, setGenerating] = useState(false);

  const generatedContent = useWatch({
    control: form.control,
    name: "generated_content",
  });

  const generatedCount = Array.from(generatedContent || "").length;

  const savePost = async (values: FormValues, draft: boolean) => {
    setNotice("");
    let scheduledAt: string | null = null;
    if (!draft && values.schedule === "later") {
      if (!values.date || !values.time) {
        if (!values.date) form.setError("date", { message: "Select a date" });
        if (!values.time) form.setError("time", { message: "Select a time" });
        return;
      }
      const date = new Date(`${values.date}T${values.time}:00+08:00`);
      if (!Number.isFinite(date.getTime()) || date.getTime() <= Date.now()) {
        form.setError("date", { message: "Choose a future date and time" });
        return;
      }
      scheduledAt = date.toISOString();
    }

    const payload = {
      topic:
        values.topic === "Others" ? values.customTopic.trim() : values.topic,
      prompt: values.prompt.trim() || null,
      generated_content: values.generated_content || null,
      content: values.content,
      status: draft
        ? "draft"
        : values.schedule === "later"
        ? "scheduled"
        : "approved",
      scheduled_at: scheduledAt,
    };

    try {
      const { error } = await supabase
        .schema("threads")
        .from("social_posts")
        .insert([payload]);
      if (error) throw error;
      form.reset();
      setNotice(
        draft
          ? "Draft saved."
          : scheduledAt
          ? "Post scheduled."
          : "Post saved for publishing."
      );
    } catch (error) {
      console.error("Error inserting post:", error);
      form.setError("root", {
        message: "Unable to save post. Please try again.",
      });
    }
  };

  const autoGenerateContent = async () => {
    const values = form.getValues();

    const topic =
      values.topic === "Others" ? values.customTopic.trim() : values.topic;

    if (!topic) {
      form.setError(values.topic === "Others" ? "customTopic" : "topic", {
        message: "Please enter a topic",
      });
      return;
    }

    try {
      setGenerating(true);
      setNotice("");
      console.log(
        "Generating content for topic:",
        topic,
        "with language:",
        values.language,
        "and prompt:",
        values.prompt,
        "and customTopic:",
        values.customTopic
      );
      // return;
      const response = await fetch("/api/auto-generate-content", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          topic,
          language: values.language,
          prompt: values.prompt,
          customTopic: values.customTopic,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to generate content");
      }

      const generatedContent = data.generated_content;

      if (typeof generatedContent !== "string" || !generatedContent.trim()) {
        throw new Error("Invalid generated content");
      }

      form.setValue("generated_content", generatedContent.trim(), {
        shouldDirty: true,
        shouldValidate: true,
      });

      setNotice("Content generated. Review the AI suggestion below.");
    } catch (error) {
      console.error("Error generating content:", error);
      setNotice("Failed to generate content. Please try again.");
    } finally {
      setGenerating(false);
    }
  };

  const useGeneratedContent = () => {
    const generated = form.getValues("generated_content");

    if (!generated.trim()) return;

    form.setValue("content", generated, {
      shouldValidate: true,
      shouldDirty: true,
      shouldTouch: true,
    });

    setNotice("AI-generated content applied to your post.");
  };

  return (
    <main className="min-h-screen bg-muted/30 px-4 py-6 sm:py-10">
      <div className="mx-auto w-full max-w-3xl space-y-6">
        <header>
          <h1 className="text-2xl font-semibold sm:text-3xl">Create a post</h1>
          <p className="text-sm text-muted-foreground">
            Write, generate and schedule your Threads content.
          </p>
        </header>
        <Card>
          <CardHeader>
            <CardTitle>Content preferences</CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit((values) =>
                  savePost(values, false)
                )}
                className="space-y-5"
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="topic"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Topic</FormLabel>
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                        >
                          <FormControl>
                            <SelectTrigger className="w-full">
                              <SelectValue placeholder="Select a topic" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {topics.map((item) => (
                              <SelectItem key={item} value={item}>
                                {item}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="language"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Language</FormLabel>
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                        >
                          <FormControl>
                            <SelectTrigger className="w-full">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="ms">Bahasa Melayu</SelectItem>
                            {/* <SelectItem value="en">English</SelectItem> */}
                            <SelectItem value="mixed">
                              Malay + English
                            </SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                {topic === "Others" && (
                  <FormField
                    control={form.control}
                    name="customTopic"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Custom topic</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter your topic" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
                <FormField
                  control={form.control}
                  name="prompt"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Additional instructions (optional)</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="e.g. Use casual Malay and focus on business owners."
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  disabled={saving || generating || !topic}
                  onClick={autoGenerateContent}
                >
                  {generating ? (
                    <Loader2 className="animate-spin" />
                  ) : (
                    <Sparkles />
                  )}

                  {generating
                    ? "Generating content..."
                    : generatedContent
                    ? "Regenerate content"
                    : "Auto generate content"}
                </Button>

                <Separator />

                {generatedContent && (
                  <>
                    <FormField
                      control={form.control}
                      name="generated_content"
                      render={({ field }) => (
                        <FormItem>
                          <div className="flex items-center justify-between">
                            <FormLabel className="flex items-center gap-2">
                              <Sparkles className="size-4" />
                              AI-generated content
                            </FormLabel>

                            <span className="rounded-md bg-muted px-2 py-1 text-xs text-muted-foreground">
                              AI suggestion
                            </span>
                          </div>

                          <FormControl>
                            <Textarea
                              {...field}
                              readOnly
                              className="min-h-48 resize-y bg-muted/50"
                              placeholder="AI-generated content will appear here..."
                            />
                          </FormControl>

                          <p
                            className={`text-right text-xs ${
                              generatedCount > MAX_CHARACTERS
                                ? "text-destructive"
                                : "text-muted-foreground"
                            }`}
                          >
                            {generatedCount} / {MAX_CHARACTERS}
                          </p>

                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Button
                      type="button"
                      variant="outline"
                      className="w-full"
                      disabled={
                        generating ||
                        saving ||
                        generatedContent === content ||
                        generatedCount > MAX_CHARACTERS
                      }
                      onClick={useGeneratedContent}
                    >
                      <ArrowDown className="size-4" />

                      {generatedContent === content
                        ? "Generated content applied"
                        : "Use generated content"}
                    </Button>

                    <Separator />
                  </>
                )}

                <FormField
                  control={form.control}
                  name="content"
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex items-center justify-between">
                        <FormLabel>Post content</FormLabel>

                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            form.setValue("content", "", {
                              shouldValidate: true,
                              shouldDirty: true,
                            })
                          }
                        >
                          Clear
                        </Button>
                      </div>

                      <FormControl>
                        <Textarea
                          className="min-h-48 resize-y"
                          placeholder="Write something worth sharing..."
                          {...field}
                        />
                      </FormControl>

                      <p
                        className={`text-right text-xs ${
                          count > MAX_CHARACTERS
                            ? "text-destructive"
                            : "text-muted-foreground"
                        }`}
                      >
                        {count} / {MAX_CHARACTERS}
                      </p>

                      <p className="text-xs text-muted-foreground">
                        This is the final content that will be published to
                        Threads.
                      </p>

                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Separator />
                <Separator />
                <FormField
                  control={form.control}
                  name="schedule"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Publishing schedule</FormLabel>
                      <FormControl>
                        <RadioGroup
                          value={field.value}
                          onValueChange={field.onChange}
                          className="grid gap-3 sm:grid-cols-2"
                        >
                          <label className="flex cursor-pointer items-center gap-3 rounded-lg border p-4">
                            <RadioGroupItem value="now" /> Publish now
                          </label>
                          <label className="flex cursor-pointer items-center gap-3 rounded-lg border p-4">
                            <RadioGroupItem value="later" /> Schedule for later
                          </label>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                {schedule === "later" && (
                  <>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <FormField
                        control={form.control}
                        name="date"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Date</FormLabel>
                            <FormControl>
                              <Input type="date" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="time"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Time</FormLabel>
                            <FormControl>
                              <Input type="time" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Asia/Kuala_Lumpur (GMT+8)
                    </p>
                  </>
                )}
                <Separator />
                <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={saving}
                    onClick={form.handleSubmit((values) =>
                      savePost(values, true)
                    )}
                  >
                    <Save /> Save as draft
                  </Button>
                  <Button type="submit" disabled={saving}>
                    {schedule === "later" ? <CalendarDays /> : <Send />}
                    {saving
                      ? "Saving..."
                      : schedule === "later"
                      ? "Save & schedule"
                      : "Save & publish"}
                  </Button>
                </div>
                {form.formState.errors.root && (
                  <p role="alert" className="text-sm text-destructive">
                    {form.formState.errors.root.message}
                  </p>
                )}
                {notice && (
                  <p role="status" className="text-sm text-muted-foreground">
                    {notice}
                  </p>
                )}
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}

export default CreatePostPage;
