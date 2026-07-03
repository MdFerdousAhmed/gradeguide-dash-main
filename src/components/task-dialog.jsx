import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useCourses, useTasks } from "@/lib/tasks-store";
import { Plus } from "lucide-react";
export function TaskDialog({ trigger }) {
    const { addTask } = useTasks();
    const { courses } = useCourses();
    const [open, setOpen] = useState(false);
    const [title, setTitle] = useState("");
    const [course, setCourse] = useState("");
    const [priority, setPriority] = useState("medium");
    const [dueDate, setDueDate] = useState(() => {
        const d = new Date();
        d.setHours(23, 59, 0, 0);
        return toLocalInput(d);
    });
    const [notes, setNotes] = useState("");
    const reset = () => {
        setTitle("");
        setCourse("");
        setPriority("medium");
        setNotes("");
        const d = new Date();
        d.setHours(23, 59, 0, 0);
        setDueDate(toLocalInput(d));
    };
    const submit = () => {
        if (!title.trim())
            return;
        addTask({
            title: title.trim(),
            course: course || undefined,
            priority,
            dueDate: new Date(dueDate).toISOString(),
            notes: notes.trim() || undefined,
        });
        reset();
        setOpen(false);
    };
    return (<Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? (<Button className="rounded-full bg-primary px-5 font-semibold text-primary-foreground shadow-md hover:bg-primary/90">
            <Plus className="h-4 w-4"/> Add Task
          </Button>)}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>New task</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="t-title">Title</Label>
            <Input id="t-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Read chapter 5" autoFocus/>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Course</Label>
              <Select value={course} onValueChange={setCourse}>
                <SelectTrigger><SelectValue placeholder="Optional"/></SelectTrigger>
                <SelectContent>
                  {courses.map((c) => <SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Priority</Label>
              <Select value={priority} onValueChange={(v) => setPriority(v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="t-due">Due</Label>
            <Input id="t-due" type="datetime-local" value={dueDate} onChange={(e) => setDueDate(e.target.value)}/>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="t-notes">Notes</Label>
            <Textarea id="t-notes" value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} placeholder="Optional"/>
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={submit} className="bg-primary text-primary-foreground hover:bg-primary/90">Add task</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>);
}
function toLocalInput(d) {
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
