import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { TopBar } from "@/components/top-bar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useUserName } from "@/lib/tasks-store";
export const Route = createFileRoute("/settings")({
    component: SettingsPage,
    head: () => ({
        meta: [
            { title: "Settings — StudyFlow" },
            { name: "description", content: "Manage your StudyFlow profile and data." },
        ],
    }),
});
function SettingsPage() {
    const { name, setName } = useUserName();
    const [draft, setDraft] = useState(name);
    const [msg, setMsg] = useState("");
    const save = () => {
        setName(draft.trim() || "Student");
        setMsg("Saved");
        setTimeout(() => setMsg(""), 1500);
    };
    const clearData = () => {
        if (!confirm("This will delete every task and course. Continue?"))
            return;
        localStorage.removeItem("studyflow.tasks.v1");
        localStorage.removeItem("studyflow.courses.v1");
        location.reload();
    };
    return (<div className="min-h-screen">
      <TopBar />
      <main className="mx-auto max-w-[720px] px-4 py-8 md:px-8">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">Personalize your workspace.</p>

        <section className="mt-6 rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-card)]">
          <h2 className="text-sm font-bold text-foreground">Profile</h2>
          <p className="mt-1 text-xs text-muted-foreground">Your name shows on the dashboard greeting.</p>
          <div className="mt-4 flex items-end gap-3">
            <div className="flex-1">
              <label className="mb-1.5 block text-xs font-semibold text-muted-foreground">Display name</label>
              <Input value={draft} onChange={(e) => setDraft(e.target.value)}/>
            </div>
            <Button onClick={save} className="bg-primary text-primary-foreground hover:bg-primary/90">Save</Button>
          </div>
          {msg && <div className="mt-2 text-xs font-semibold text-success">{msg}</div>}
        </section>

        <section className="mt-6 rounded-2xl border border-destructive/30 bg-destructive/5 p-6">
          <h2 className="text-sm font-bold text-destructive">Danger zone</h2>
          <p className="mt-1 text-xs text-muted-foreground">Wipe all locally-stored tasks and courses.</p>
          <Button onClick={clearData} variant="destructive" className="mt-4">Clear all data</Button>
        </section>

        <p className="mt-8 text-center text-xs text-muted-foreground">
          StudyFlow · Free · Your data stays on your device.
        </p>
      </main>
    </div>);
}
