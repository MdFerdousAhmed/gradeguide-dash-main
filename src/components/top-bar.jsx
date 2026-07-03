import { useEffect, useState } from "react";
import { Search, Bell, Sun, Moon } from "lucide-react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { TaskDialog } from "@/components/task-dialog";
import { useUserName, useTasks, taskStats } from "@/lib/tasks-store";
import { useTheme } from "@/lib/theme";

export function TopBar() {
  const { name } = useUserName();
  const { tasks } = useTasks();
  const { theme, toggle, mounted } = useTheme();
  const [clientReady, setClientReady] = useState(false);
  useEffect(() => setClientReady(true), []);

  const s = taskStats(tasks);
  const hasNotifs = clientReady && s.overdue.length > 0;

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background/85 px-4 backdrop-blur md:px-8">
      <SidebarTrigger className="md:hidden" />
      <div className="relative flex-1 max-w-xl">
        <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="search"
          placeholder="Search tasks, courses..."
          className="h-10 w-full rounded-full border border-transparent bg-muted pl-11 pr-14 text-sm placeholder:text-muted-foreground focus:border-input focus:bg-card focus:outline-none focus:ring-2 focus:ring-ring/20"
        />
        <kbd className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md bg-background px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground border border-border">⌘K</kbd>
      </div>
      <TaskDialog />
      <button
        onClick={toggle}
        className="grid h-10 w-10 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
        aria-label={mounted && theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        title={mounted && theme === "dark" ? "Light mode" : "Dark mode"}
      >
        {mounted && theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </button>
      <button className="relative grid h-10 w-10 place-items-center rounded-full text-muted-foreground hover:bg-muted" aria-label="Notifications">
        <Bell className="h-4 w-4" />
        {hasNotifs && <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-destructive" />}
      </button>
      <div className="flex items-center gap-2 rounded-full pl-1 pr-3 hover:bg-muted transition-colors cursor-default">
        <div className="grid h-8 w-8 place-items-center rounded-full bg-accent text-accent-foreground text-xs font-bold">
          {name.slice(0, 2).toUpperCase()}
        </div>
        <span className="text-sm font-semibold text-foreground">{name}</span>
      </div>
    </header>
  );
}
