import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { LayoutDashboard, CheckSquare, Calendar, BookOpen, Settings, BookMarked, Clock } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarFooter,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useTasks, taskStats, useCourses } from "@/lib/tasks-store";
import { format } from "date-fns";

const items = [
  { title: "Dashboard", url: "/", icon: LayoutDashboard, badgeKey: null },
  { title: "Tasks", url: "/tasks", icon: CheckSquare, badgeKey: "tasks" },
  { title: "Calendar", url: "/calendar", icon: Calendar, badgeKey: null },
  { title: "Courses", url: "/courses", icon: BookOpen, badgeKey: "courses" },
];

export function AppSidebar() {
  const currentPath = useRouterState({ select: (r) => r.location.pathname });
  const { tasks } = useTasks();
  const { courses } = useCourses();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const stats = taskStats(tasks);
  const upcoming = tasks
    .filter((t) => !t.completed && new Date(t.dueDate) >= new Date(new Date().setHours(0, 0, 0, 0)))
    .sort((a, b) => +new Date(a.dueDate) - +new Date(b.dueDate))[0];

  const badgeFor = (k) => {
    if (!mounted) return null;
    if (k === "tasks") return stats.today.length + stats.overdue.length || null;
    if (k === "courses") return courses.length || null;
    return null;
  };

  return (
    <Sidebar>
      <SidebarHeader className="px-4 pt-5 pb-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sidebar-primary text-sidebar-primary-foreground shadow-lg">
            <BookMarked className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="text-base font-bold tracking-tight text-sidebar-foreground">StudyFlow</div>
            <div className="text-[10px] font-semibold uppercase tracking-widest text-sidebar-foreground/50">Task Manager</div>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2">
        <SidebarGroup>
          <SidebarGroupLabel className="px-3 text-[10px] font-semibold uppercase tracking-widest text-sidebar-foreground/40">
            Menu
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => {
                const active = currentPath === item.url;
                const badge = badgeFor(item.badgeKey);
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={active}
                      className="h-11 rounded-xl px-3 text-sm font-medium text-sidebar-foreground/80 data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-accent-foreground data-[active=true]:shadow-sm hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground"
                    >
                      <Link to={item.url}>
                        <item.icon className="h-[18px] w-[18px]" />
                        <span className="flex-1">{item.title}</span>
                        {badge != null && (
                          <span className="ml-auto rounded-md bg-sidebar-accent px-2 py-0.5 text-[11px] font-semibold text-sidebar-foreground/70">
                            {badge}
                          </span>
                        )}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-3">
        {mounted && upcoming && (
          <div className="mb-2 rounded-xl bg-gradient-to-br from-primary/90 to-primary p-3 text-primary-foreground shadow-lg">
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-primary-foreground/80">
              <Clock className="h-3 w-3" />
              Due Soon
            </div>
            <div className="mt-1.5 truncate text-sm font-semibold">{upcoming.title}</div>
            <div className="mt-0.5 text-[11px] text-primary-foreground/80">
              {isToday(upcoming.dueDate)
                ? format(new Date(upcoming.dueDate), "'Today' · h:mm a")
                : format(new Date(upcoming.dueDate), "MMM d · h:mm a")}
            </div>
          </div>
        )}
        <Link
          to="/settings"
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground"
          data-active={currentPath === "/settings"}
        >
          <Settings className="h-[18px] w-[18px]" />
          Settings
        </Link>
      </SidebarFooter>
    </Sidebar>
  );
}

function isToday(iso) {
  const d = new Date(iso);
  const n = new Date();
  return d.getFullYear() === n.getFullYear() && d.getMonth() === n.getMonth() && d.getDate() === n.getDate();
}
