import { createFileRoute } from "@tanstack/react-router";
import { Clock, Calendar as CalIcon, AlertCircle, CheckCircle2, Flame, TrendingUp, Plus } from "lucide-react";
import { format } from "date-fns";
import { useState } from "react";
import { TopBar } from "@/components/top-bar";
import { TaskRow } from "@/components/task-row";
import { useTasks, useUserName, taskStats } from "@/lib/tasks-store";
export const Route = createFileRoute("/")({
    component: Dashboard,
});
function Dashboard() {
    const { tasks, addTask, hydrated } = useTasks();
    const { name } = useUserName();
    const s = taskStats(tasks);
    const [quick, setQuick] = useState("");
    const priorityRank = { high: 0, medium: 1, low: 2 };
    const top3 = [...s.today, ...s.overdue]
        .sort((a, b) => priorityRank[a.priority] - priorityRank[b.priority] || +new Date(a.dueDate) - +new Date(b.dueDate))
        .slice(0, 3);
    const doneToday = top3.filter((t) => t.completed).length;
    // Week chart
    const now = new Date();
    const weekDays = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(s.startOfWeek);
        d.setDate(s.startOfWeek.getDate() + i);
        const done = tasks.filter((t) => t.completed && t.completedAt && sameDay(new Date(t.completedAt), d)).length;
        return { date: d, done };
    });
    const maxDone = Math.max(1, ...weekDays.map((d) => d.done));
    const todayIdx = ((now.getDay() + 6) % 7);
    const weeklyTotal = s.completedWeek.length;
    const weeklyGoal = Math.max(weeklyTotal + s.week.length, 1);
    const weeklyPct = Math.round((weeklyTotal / weeklyGoal) * 100);
    const addQuick = () => {
        if (!quick.trim())
            return;
        const d = new Date();
        d.setHours(23, 59, 0, 0);
        addTask({ title: quick.trim(), priority: "medium", dueDate: d.toISOString() });
        setQuick("");
    };
    if (!hydrated)
        return <div className="flex min-h-screen items-center justify-center text-muted-foreground">Loading...</div>;
    return (<div className="min-h-screen">
      <TopBar />
      <main className="mx-auto max-w-[1200px] px-4 py-8 md:px-8">
        {/* Greeting */}
        <div className="mb-6 flex flex-wrap items-center gap-3 text-xs">
          <span className="font-bold uppercase tracking-widest text-muted-foreground">
            {format(new Date(), "EEE, MMM d")}
          </span>
          {s.overdue.length > 0 && (<span className="inline-flex items-center gap-1 rounded-full bg-destructive/10 px-2.5 py-1 text-xs font-semibold text-destructive">
              <Flame className="h-3 w-3"/> {s.overdue.length} overdue
            </span>)}
        </div>
        <h1 className="text-4xl font-bold tracking-tight text-foreground">
          Good {greetingTime()}, {name} <span className="inline-block">👋</span>
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {s.today.length === 0
            ? "Nothing due today — nice work."
            : `${s.today.length} task${s.today.length === 1 ? "" : "s"} due today — let's get to it.`}
        </p>

        {/* Stat cards */}
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
          <StatCard icon={<Clock className="h-4 w-4"/>} tone="primary" label="Due Today" value={s.today.length}/>
          <StatCard icon={<CalIcon className="h-4 w-4"/>} tone="indigo" label="Due This Week" value={s.week.length}/>
          <StatCard icon={<AlertCircle className="h-4 w-4"/>} tone="destructive" label="Overdue" value={s.overdue.length} pulse={s.overdue.length > 0}/>
          <StatCard icon={<CheckCircle2 className="h-4 w-4"/>} tone="success" label="Completed" sublabel="This week" value={s.completedWeek.length}/>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
          {/* Main column */}
          <div className="space-y-4">
            {/* Quick add */}
            <div className="flex items-center gap-3 rounded-2xl border border-dashed border-border bg-card/40 px-4 py-3">
              <div className="grid h-8 w-8 place-items-center rounded-full border border-dashed border-border text-muted-foreground">
                <Plus className="h-4 w-4"/>
              </div>
              <input value={quick} onChange={(e) => setQuick(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addQuick()} placeholder="Quick add task…" className="flex-1 bg-transparent text-sm placeholder:text-muted-foreground focus:outline-none"/>
              {quick && (<button onClick={addQuick} className="rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90">
                  Add
                </button>)}
            </div>

            {/* Today's top 3 */}
            <section className="rounded-2xl border border-border bg-card shadow-[var(--shadow-card)]">
              <header className="flex items-center gap-3 border-b border-border px-5 py-4">
                <div className="grid h-8 w-8 place-items-center rounded-full bg-warning/15 text-warning-foreground">
                  <Flame className="h-4 w-4"/>
                </div>
                <div className="flex-1">
                  <h2 className="text-sm font-bold text-foreground">Today's Top 3</h2>
                  <p className="text-xs text-muted-foreground">Focus tasks ranked by priority</p>
                </div>
                <span className="rounded-md bg-muted px-2 py-1 text-xs font-semibold text-muted-foreground">
                  {doneToday}/{top3.length}
                </span>
              </header>
              <div className="p-2">
                {top3.length === 0 ? (<div className="px-4 py-10 text-center text-sm text-muted-foreground">
                    You're all caught up. Add a task to get started.
                  </div>) : (top3.map((t, i) => <TaskRow key={t.id} task={t} index={i + 1}/>))}
              </div>
            </section>

            {/* Upcoming */}
            {s.week.length > 0 && (<section className="rounded-2xl border border-border bg-card shadow-[var(--shadow-card)]">
                <header className="flex items-center justify-between border-b border-border px-5 py-4">
                  <div>
                    <h2 className="text-sm font-bold text-foreground">Upcoming this week</h2>
                    <p className="text-xs text-muted-foreground">Coming up in the next 7 days</p>
                  </div>
                </header>
                <div className="p-2">
                  {s.week
                .filter((t) => !sameDay(new Date(t.dueDate), new Date()))
                .sort((a, b) => +new Date(a.dueDate) - +new Date(b.dueDate))
                .slice(0, 5)
                .map((t) => <TaskRow key={t.id} task={t}/>)}
                </div>
              </section>)}
          </div>

          {/* Right column */}
          <aside className="space-y-4">
            <div className="rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)]">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-sm font-bold text-foreground">This Week</h3>
                  <p className="text-xs text-muted-foreground">Progress overview</p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-accent-foreground">
                  <TrendingUp className="h-3 w-3"/> {weeklyPct}%
                </span>
              </div>

              <div className="mt-5 flex h-24 items-end justify-between gap-1.5">
                {weekDays.map((d, i) => {
            const h = 12 + (d.done / maxDone) * 84;
            const isToday = i === todayIdx;
            return (<div key={i} className="flex flex-1 flex-col items-center gap-1.5">
                      <div className={`w-full rounded-md ${isToday ? "bg-primary" : "bg-primary/25"}`} style={{ height: `${h}%` }} title={`${d.done} completed`}/>
                    </div>);
        })}
              </div>
              <div className="mt-1.5 flex justify-between text-[10px] font-semibold text-muted-foreground">
                {["M", "T", "W", "T", "F", "S", "S"].map((l, i) => (<span key={i} className={`flex-1 text-center ${i === todayIdx ? "text-primary" : ""}`}>{l}</span>))}
              </div>

              <div className="mt-5 flex items-center gap-3 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
                  <span className="h-2 w-2 rounded-full bg-primary"/> {weeklyTotal} done
                </span>
                <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                  <span className="h-2 w-2 rounded-full bg-muted-foreground/30"/> {s.week.length} left
                </span>
                <div className="ml-auto h-1.5 flex-1 max-w-[80px] overflow-hidden rounded-full bg-muted">
                  <div className="h-full bg-primary" style={{ width: `${weeklyPct}%` }}/>
                </div>
              </div>
            </div>

            <StreakCard tasks={tasks}/>
          </aside>
        </div>
      </main>
    </div>);
}
function StatCard({ icon, label, value, sublabel, tone, pulse, }) {
    const toneMap = {
        primary: "bg-primary/10 text-primary",
        indigo: "bg-accent text-accent-foreground",
        destructive: "bg-destructive/10 text-destructive",
        success: "bg-success/10 text-success",
    };
    return (<div className="relative rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)]">
      {pulse && (<span className="absolute right-4 top-4 flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-destructive opacity-60"/>
          <span className="relative inline-flex h-2 w-2 rounded-full bg-destructive"/>
        </span>)}
      <div className={`grid h-9 w-9 place-items-center rounded-full ${toneMap[tone]}`}>{icon}</div>
      <div className="mt-6 text-3xl font-bold tracking-tight text-foreground">{value}</div>
      <div className="mt-1 text-sm font-medium text-foreground">{label}</div>
      {sublabel && <div className="text-xs text-muted-foreground">{sublabel}</div>}
    </div>);
}
function StreakCard({ tasks }) {
    const streak = computeStreak(tasks);
    return (<div className="rounded-2xl border border-border bg-gradient-to-br from-warning/20 to-warning/5 p-5">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-warning-foreground/80">
        <Flame className="h-3.5 w-3.5"/> Study Streak
      </div>
      <div className="mt-3 text-4xl font-bold text-foreground">{streak} <span className="text-base font-semibold text-muted-foreground">days</span></div>
      <p className="mt-1 text-xs text-muted-foreground">
        {streak === 0 ? "Complete a task today to start a streak." : "Keep it going — complete a task today."}
      </p>
    </div>);
}
function computeStreak(tasks) {
    const dates = new Set(tasks.filter((t) => t.completed && t.completedAt).map((t) => {
        const d = new Date(t.completedAt);
        return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    }));
    let streak = 0;
    const cur = new Date();
    const key = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    if (!dates.has(key(cur))) {
        // Allow yesterday to still count today as pending
        cur.setDate(cur.getDate() - 1);
        if (!dates.has(key(cur)))
            return 0;
    }
    while (dates.has(key(cur))) {
        streak++;
        cur.setDate(cur.getDate() - 1);
    }
    return streak;
}
function sameDay(a, b) {
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}
function greetingTime() {
    const h = new Date().getHours();
    if (h < 12)
        return "morning";
    if (h < 18)
        return "afternoon";
    return "evening";
}
