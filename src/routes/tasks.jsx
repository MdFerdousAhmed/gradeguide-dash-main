import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { TopBar } from "@/components/top-bar";
import { TaskRow } from "@/components/task-row";
import { useTasks } from "@/lib/tasks-store";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
export const Route = createFileRoute("/tasks")({
    component: TasksPage,
    head: () => ({
        meta: [
            { title: "All tasks — StudyFlow" },
            { name: "description", content: "All your assignments, exams, and study tasks in one place." },
        ],
    }),
});
function TasksPage() {
    const { tasks, hydrated } = useTasks();
    const [filter, setFilter] = useState("all");
    const [priority, setPriority] = useState("any");
    const filtered = useMemo(() => {
        const now = new Date();
        const startToday = new Date(now);
        startToday.setHours(0, 0, 0, 0);
        const endToday = new Date(startToday);
        endToday.setDate(endToday.getDate() + 1);
        const endWeek = new Date(startToday);
        endWeek.setDate(endWeek.getDate() + 7);
        return tasks
            .filter((t) => {
            const d = new Date(t.dueDate);
            if (filter === "today")
                return !t.completed && d >= startToday && d < endToday;
            if (filter === "week")
                return !t.completed && d >= startToday && d < endWeek;
            if (filter === "overdue")
                return !t.completed && d < startToday;
            if (filter === "done")
                return t.completed;
            return true;
        })
            .filter((t) => priority === "any" || t.priority === priority)
            .sort((a, b) => Number(a.completed) - Number(b.completed) || +new Date(a.dueDate) - +new Date(b.dueDate));
    }, [tasks, filter, priority]);
    return (<div className="min-h-screen">
      <TopBar />
      <main className="mx-auto max-w-[1000px] px-4 py-8 md:px-8">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">All tasks</h1>
        <p className="mt-1 text-sm text-muted-foreground">Filter, focus, and knock them out.</p>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <Tabs value={filter} onValueChange={(v) => setFilter(v)}>
            <TabsList>
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="today">Today</TabsTrigger>
              <TabsTrigger value="week">This week</TabsTrigger>
              <TabsTrigger value="overdue">Overdue</TabsTrigger>
              <TabsTrigger value="done">Done</TabsTrigger>
            </TabsList>
          </Tabs>
          <div className="flex items-center gap-1 rounded-lg border border-border bg-card p-1 text-xs font-semibold">
            {["any", "high", "medium", "low"].map((p) => (<button key={p} onClick={() => setPriority(p)} className={`rounded-md px-2.5 py-1 capitalize transition ${priority === p ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>
                {p}
              </button>))}
          </div>
        </div>

        <section className="mt-4 rounded-2xl border border-border bg-card p-2 shadow-[var(--shadow-card)]">
          {!hydrated ? (<div className="p-10 text-center text-sm text-muted-foreground">Loading...</div>) : filtered.length === 0 ? (<div className="p-10 text-center text-sm text-muted-foreground">Nothing here.</div>) : (filtered.map((t) => <TaskRow key={t.id} task={t}/>))}
        </section>
      </main>
    </div>);
}
