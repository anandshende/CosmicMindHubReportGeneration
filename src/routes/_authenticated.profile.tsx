import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { LogOut, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({
    meta: [
      { title: "Your profile | Cosmic Mind Hub" },
      { name: "description", content: "Manage your profile and sign out." },
      { property: "og:title", content: "Your profile | Cosmic Mind Hub" },
      { property: "og:description", content: "Profile and account settings." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const { user, updateProfile, logout } = useStore();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: user?.name ?? "",
    gender: user?.gender ?? "",
    dob: user?.dob ?? "",
    tob: user?.tob ?? "",
    pob: user?.pob ?? "",
  });

  const set = (key: keyof typeof form) => (value: string) =>
    setForm((f) => ({ ...f, [key]: value }));

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile(form);
    toast.success("Profile updated");
  };

  const signOut = () => {
    logout();
    navigate({ to: "/", replace: true });
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="font-display text-4xl font-bold">Profile</h1>
        <div className="gold-rule mt-3" />
        <p className="mt-4 text-sm text-muted-foreground">
          Saved here once — we never ask for your birth details again when you order a
          report.
        </p>
      </div>

      <form onSubmit={save} className="glass space-y-5 rounded-2xl p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="pname">Your name</Label>
            <Input
              id="pname"
              value={form.name}
              onChange={(e) => set("name")(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Mobile number</Label>
            <Input value={`+91 ${user?.phone ?? ""}`} readOnly className="opacity-70" />
          </div>
          <div className="space-y-2">
            <Label>Gender</Label>
            <Select value={form.gender} onValueChange={set("gender")}>
              <SelectTrigger>
                <SelectValue placeholder="Select" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Female">Female</SelectItem>
                <SelectItem value="Male">Male</SelectItem>
                <SelectItem value="Other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="pdob">Date of birth</Label>
            <Input
              id="pdob"
              type="date"
              value={form.dob}
              onChange={(e) => set("dob")(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="ptob">Time of birth</Label>
            <Input
              id="ptob"
              type="time"
              value={form.tob}
              onChange={(e) => set("tob")(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="ppob">Place of birth</Label>
            <Input
              id="ppob"
              placeholder="City, country"
              value={form.pob}
              onChange={(e) => set("pob")(e.target.value)}
            />
          </div>
        </div>
        <Button type="submit" className="w-full rounded-full font-semibold sm:w-auto">
          Save
        </Button>
      </form>


      <div className="glass flex items-start gap-3 rounded-2xl p-5 text-sm text-muted-foreground">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
        <p className="min-w-0">
          Your charts, session notes and reports stay confidential. Reports are delivered
          only to your dashboard and your registered WhatsApp number.
        </p>
      </div>

      <Button
        variant="outline"
        onClick={signOut}
        className="w-full rounded-full border-border bg-transparent font-semibold sm:w-auto"
      >
        <LogOut className="mr-1 h-4 w-4" /> Log out
      </Button>
    </div>
  );
}
