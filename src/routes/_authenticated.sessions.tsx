import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { CalendarClock, Clock, Plus, Video, Phone } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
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
import { OFFERINGS, getOffering } from "@/lib/catalog";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/_authenticated/sessions")({
  head: () => ({
    meta: [
      { title: "Sessions with Amit | Cosmic Mind Hub" },
      { name: "description", content: "Request and track your one-on-one sessions." },
      { property: "og:title", content: "Sessions with Amit | Cosmic Mind Hub" },
      { property: "og:description", content: "Request a session and track approval." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: SessionsPage,
});

const SESSION_TYPES = OFFERINGS.filter((o) => o.kind === "session");

function SessionsPage() {
  const { sessions, requestSession } = useStore();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    slug: SESSION_TYPES[0]!.slug,
    topic: "",
    notes: "",
    date: "",
    slot1: "",
    slot2: "",
    mode: "video" as "video" | "call",
  });

  const set = (key: keyof typeof form) => (value: string) =>
    setForm((f) => ({ ...f, [key]: value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.topic || !form.date || !form.slot1) {
      toast.error("Topic, date and a preferred time are required");
      return;
    }
    requestSession({
      slug: form.slug,
      title: getOffering(form.slug)!.title,
      topic: form.topic,
      notes: form.notes,
      date: form.date,
      slot1: form.slot1,
      slot2: form.slot2,
      mode: form.mode,
    });
    setOpen(false);
    toast.success("Request sent to Amit for approval");
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <div className="min-w-0">
          <h1 className="font-display text-4xl font-bold">Sessions</h1>
          <div className="gold-rule mt-3" />
        </div>
        <Button
          size="sm"
          onClick={() => setOpen((v) => !v)}
          className="rounded-full font-semibold"
        >
          <Plus className="mr-1 h-4 w-4" /> Request
        </Button>
      </div>

      {open && (
        <form onSubmit={submit} className="glass space-y-4 rounded-2xl p-5">
          <div className="space-y-2">
            <Label>Session type</Label>
            <Select value={form.slug} onValueChange={set("slug")}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SESSION_TYPES.map((s) => (
                  <SelectItem key={s.slug} value={s.slug}>
                    {s.title} · {s.duration}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="topic">What do you want to work on?</Label>
            <Input id="topic" value={form.topic} onChange={(e) => set("topic")(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="notes">Background Amit should know</Label>
            <Textarea
              id="notes"
              rows={3}
              value={form.notes}
              onChange={(e) => set("notes")(e.target.value)}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="date">Preferred date</Label>
              <Input
                id="date"
                type="date"
                value={form.date}
                onChange={(e) => set("date")(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="slot1">First choice time</Label>
              <Input
                id="slot1"
                type="time"
                value={form.slot1}
                onChange={(e) => set("slot1")(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="slot2">Second choice time</Label>
              <Input
                id="slot2"
                type="time"
                value={form.slot2}
                onChange={(e) => set("slot2")(e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Mode</Label>
            <Select value={form.mode} onValueChange={set("mode")}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="video">Video call</SelectItem>
                <SelectItem value="call">Phone call</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button type="submit" className="w-full rounded-full font-semibold sm:w-auto">
            Send request to Amit
          </Button>
        </form>
      )}

      {sessions.length === 0 ? (
        <div className="glass rounded-2xl p-8 text-center">
          <CalendarClock className="mx-auto h-8 w-8 text-gold" />
          <p className="mt-4 font-display text-xl font-bold">No sessions yet</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Request a time and Amit will confirm it.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {sessions.map((s) => (
            <article key={s.id} className="glass rounded-2xl p-5">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                <div className="min-w-0">
                  <h2 className="truncate font-display text-xl font-bold">{s.title}</h2>
                  <p className="truncate text-sm text-gold">{s.topic}</p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-3 py-1 text-[11px] ${
                    s.status === "approved"
                      ? "bg-success/20 text-success"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {s.status === "approved" ? "Confirmed" : "Awaiting approval"}
                </span>
              </div>
              <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <CalendarClock className="h-4 w-4 text-gold" /> {s.date}
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-gold" /> {s.slot1}
                  {s.slot2 && ` or ${s.slot2}`}
                </span>
                <span className="flex items-center gap-1.5">
                  {s.mode === "video" ? (
                    <Video className="h-4 w-4 text-gold" />
                  ) : (
                    <Phone className="h-4 w-4 text-gold" />
                  )}
                  {s.mode === "video" ? "Video" : "Phone"}
                </span>
              </div>
              {s.notes && (
                <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">{s.notes}</p>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
