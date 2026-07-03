import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { BookOpen, Plus, Trash2 } from "lucide-react";
import { TopBar } from "@/components/top-bar";
import { useCourses, useTasks } from "@/lib/tasks-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
export const Route = createFileRoute("/courses")({
    component: CoursesPage,
    head: () => ({
        meta: [
            { title: "Courses — StudyFlow" },
            { name: "description", content: "Manage the courses you're taking this term." },
        ],
    }),
});
const swatches = ["#6366f1", "#8b5cf6", "#ec4899", "#f59e0b", "#10b981", "#06b6d4", "#ef4444", "#3b82f6"];
function CoursesPage() {
    const { courses, addCourse, deleteCourse } = useCourses();
    const { tasks } = useTasks();
    const [name, setName] = useState("");
    const [color, setColor] = useState(swatches[0]);
    const submit = () => {
        if (!name.trim())
            return;
        addCourse({ name: name.trim(), color });
        setName("");
    };
    return (<div className="min-h-screen">
      <TopBar />
      <main className="mx-auto max-w-[1000px] px-4 py-8 md:px-8">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Courses</h1>
        <p className="mt-1 text-sm text-muted-foreground">Group your tasks by class.</p>

        <div className="mt-6 rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)]">
          <div className="flex flex-wrap items-end gap-3">
            <div className="flex-1 min-w-[200px]">
              <label className="mb-1.5 block text-xs font-semibold text-muted-foreground">Course name</label>
              <Input value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && submit()} placeholder="e.g. Organic Chemistry"/>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-muted-foreground">Color</label>
              <div className="flex gap-1.5">
                {swatches.map((s) => (<button key={s} onClick={() => setColor(s)} className={`h-8 w-8 rounded-full border-2 transition ${color === s ? "border-foreground scale-110" : "border-transparent"}`} style={{ backgroundColor: s }} aria-label={s}/>))}
              </div>
            </div>
            <Button onClick={submit} className="bg-primary text-primary-foreground hover:bg-primary/90">
              <Plus className="h-4 w-4"/> Add course
            </Button>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((c) => {
            const courseTasks = tasks.filter((t) => t.course === c.name);
            const done = courseTasks.filter((t) => t.completed).length;
            const pct = courseTasks.length ? Math.round((done / courseTasks.length) * 100) : 0;
            return (<div key={c.id} className="group rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)]">
                <div className="flex items-start justify-between">
                  <div className="grid h-11 w-11 place-items-center rounded-2xl text-white shadow-md" style={{ backgroundColor: c.color }}>
                    <BookOpen className="h-5 w-5"/>
                  </div>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <button className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive" aria-label="Delete course">
                        <Trash2 className="h-4 w-4"/>
                      </button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete this course?</AlertDialogTitle>
                        <AlertDialogDescription>
                          "{c.name}" will be removed. Tasks linked to it will keep their course label. This can't be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => deleteCourse(c.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
                <div className="mt-4 text-base font-bold text-foreground">{c.name}</div>
                <div className="mt-1 text-xs text-muted-foreground">{courseTasks.length} task{courseTasks.length === 1 ? "" : "s"}</div>
                <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: c.color }}/>
                </div>
                <div className="mt-2 flex justify-between text-xs">
                  <span className="text-muted-foreground">{done} of {courseTasks.length} done</span>
                  <span className="font-semibold text-foreground">{pct}%</span>
                </div>
              </div>);
        })}
          {courses.length === 0 && (<div className="col-span-full rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
              No courses yet — add one above to get started.
            </div>)}
        </div>
      </main>
    </div>);
}
