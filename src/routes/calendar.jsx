import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { addMonths, endOfMonth, format, isSameDay, isSameMonth, startOfMonth, startOfWeek, addDays, subMonths } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { TopBar } from "@/components/top-bar";
import { TaskRow } from "@/components/task-row";
import { useTasks } from "@/lib/tasks-store";
export const Route = createFileRoute("/calendar")({
    component: CalendarPage,
    head: () => ({
        meta: [
            { title: "Calendar — StudyFlow" },
            { name: "description", content: "Month view of your assignments and exams." },
        ],
    }),
});
const priorityDot = {
    high: "bg-priority-high",
    medium: "bg-priority-medium",
    low: "bg-priority-low",
};
function CalendarPage() {
    const { tasks } = useTasks();
    const [cursor, setCursor] = useState(() => startOfMonth(new Date()));
    const [selected, setSelected] = useState(new Date());
    const cells = useMemo(() => {
        const start = startOfWeek(startOfMonth(cursor), { weekStartsOn: 1 });
        const end = startOfWeek(addDays(endOfMonth(cursor), 7), { weekStartsOn: 1 });
        const arr = [];
        let d = start;
        while (d < end && arr.length < 42) {
            arr.push(d);
            d = addDays(d, 1);
        }
        return arr;
    }, [cursor]);
    const tasksByDay = useMemo(() => {
        const map = new Map();
        for (const t of tasks) {
            const d = new Date(t.dueDate);
            const key = format(d, "yyyy-MM-dd");
            if (!map.has(key))
                map.set(key, []);
            map.get(key).push(t);
        }
        return map;
    }, [tasks]);
    const selectedTasks = tasksByDay.get(format(selected, "yyyy-MM-dd")) ?? [];
    return (<div className="min-h-screen">
      <TopBar />
      <main className="mx-auto max-w-[1200px] px-4 py-8 md:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Calendar</h1>
            <p className="mt-1 text-sm text-muted-foreground">See your deadlines at a glance.</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setCursor(subMonths(cursor, 1))} className="grid h-9 w-9 place-items-center rounded-lg border border-border bg-card hover:bg-muted" aria-label="Previous month">
              <ChevronLeft className="h-4 w-4"/>
            </button>
            <div className="min-w-[180px] text-center text-sm font-bold">{format(cursor, "MMMM yyyy")}</div>
            <button onClick={() => setCursor(addMonths(cursor, 1))} className="grid h-9 w-9 place-items-center rounded-lg border border-border bg-card hover:bg-muted" aria-label="Next month">
              <ChevronRight className="h-4 w-4"/>
            </button>
            <button onClick={() => { setCursor(startOfMonth(new Date())); setSelected(new Date()); }} className="ml-2 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-semibold hover:bg-muted">
              Today
            </button>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
          <div className="rounded-2xl border border-border bg-card p-3 shadow-[var(--shadow-card)]">
            <div className="grid grid-cols-7 border-b border-border pb-2 text-center text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => <div key={d}>{d}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-1 pt-2">
              {cells.map((d) => {
            const key = format(d, "yyyy-MM-dd");
            const day = tasksByDay.get(key) ?? [];
            const isCur = isSameMonth(d, cursor);
            const isSel = isSameDay(d, selected);
            const isToday = isSameDay(d, new Date());
            return (<button key={key} onClick={() => setSelected(d)} className={`group relative min-h-[80px] rounded-lg border p-2 text-left transition ${isSel ? "border-primary bg-primary/5" : "border-transparent hover:border-border hover:bg-muted/40"} ${!isCur ? "opacity-40" : ""}`}>
                    <div className={`text-xs font-semibold ${isToday ? "grid h-6 w-6 place-items-center rounded-full bg-primary text-primary-foreground" : "text-foreground"}`}>
                      {format(d, "d")}
                    </div>
                    <div className="mt-1 space-y-0.5">
                      {day.slice(0, 2).map((t) => (<div key={t.id} className={`flex items-center gap-1 truncate text-[10px] font-medium ${t.completed ? "text-muted-foreground line-through" : "text-foreground"}`}>
                          <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${priorityDot[t.priority]}`}/>
                          <span className="truncate">{t.title}</span>
                        </div>))}
                      {day.length > 2 && (<div className="text-[10px] font-semibold text-muted-foreground">+{day.length - 2} more</div>)}
                    </div>
                  </button>);
        })}
            </div>
          </div>

          <aside className="rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-card)]">
            <div className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{format(selected, "EEEE")}</div>
            <div className="mt-1 text-2xl font-bold text-foreground">{format(selected, "MMMM d")}</div>
            <div className="mt-4 space-y-1">
              {selectedTasks.length === 0 ? (<p className="rounded-lg bg-muted/40 p-4 text-sm text-muted-foreground">No tasks on this day.</p>) : (selectedTasks.map((t) => <TaskRow key={t.id} task={t} compact/>))}
            </div>
          </aside>
        </div>
      </main>
    </div>);
}
