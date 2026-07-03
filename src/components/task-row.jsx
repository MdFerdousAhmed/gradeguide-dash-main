import { useState } from "react";
import { useTasks } from "@/lib/tasks-store";
import { format, isToday, isTomorrow, isYesterday, isThisWeek } from "date-fns";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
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

const priorityStyles = {
  high: { label: "High", className: "bg-destructive/10 text-destructive", dot: "bg-priority-high" },
  medium: { label: "Medium", className: "bg-warning/15 text-warning-foreground", dot: "bg-priority-medium" },
  low: { label: "Low", className: "bg-success/10 text-success", dot: "bg-priority-low" },
};

function formatDue(iso) {
  const d = new Date(iso);
  if (isToday(d)) return "Today";
  if (isTomorrow(d)) return "Tomorrow";
  if (isYesterday(d)) return "Yesterday";
  if (isThisWeek(d, { weekStartsOn: 1 })) return format(d, "EEEE");
  return format(d, "MMM d");
}

export function TaskRow({ task, index, showDelete = true, compact = false }) {
  const { toggleTask, deleteTask } = useTasks();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const p = priorityStyles[task.priority];
  const overdue = !task.completed && new Date(task.dueDate) < new Date(new Date().setHours(0, 0, 0, 0));

  return (
    <div className={`group flex items-center gap-3 rounded-xl border border-transparent px-3 ${compact ? "py-2" : "py-3"} hover:border-border hover:bg-muted/40 transition-colors`}>
      {index != null && (
        <div className="w-5 text-center text-xs font-semibold text-muted-foreground">{index}</div>
      )}
      <button
        onClick={() => toggleTask(task.id)}
        aria-label={task.completed ? "Mark incomplete" : "Mark complete"}
        className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 transition ${
          task.completed
            ? "border-success bg-success text-success-foreground"
            : "border-muted-foreground/30 hover:border-primary"
        }`}
      >
        {task.completed && (
          <svg viewBox="0 0 12 12" className="h-3 w-3"><path d="M2.5 6.2L4.8 8.5L9.5 3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" /></svg>
        )}
      </button>
      <div className="min-w-0 flex-1">
        <div className={`truncate text-sm font-semibold ${task.completed ? "text-muted-foreground line-through" : "text-foreground"}`}>
          {task.title}
        </div>
        {task.course && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className={`h-1.5 w-1.5 rounded-full ${p.dot}`} />
            {task.course}
          </div>
        )}
      </div>
      <span className={`hidden sm:inline-flex items-center rounded-md px-2 py-1 text-[11px] font-semibold ${p.className}`}>
        {p.label}
      </span>
      <div className={`w-20 text-right text-xs font-medium ${overdue ? "text-destructive" : "text-muted-foreground"}`}>
        {formatDue(task.dueDate)}
      </div>
      {showDelete && (
        <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
          <AlertDialogTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive"
              aria-label="Delete task"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete this task?</AlertDialogTitle>
              <AlertDialogDescription>
                "{task.title}" will be permanently removed. This action can't be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => deleteTask(task.id)}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </div>
  );
}
