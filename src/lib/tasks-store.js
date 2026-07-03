import { useCallback, useEffect, useState } from "react";
const TASKS_KEY = "studyflow.tasks.v1";
const COURSES_KEY = "studyflow.courses.v1";
const NAME_KEY = "studyflow.name.v1";
const defaultCourses = [
  { id: "c1", name: "Calculus II", color: "#6366f1" },
  { id: "c2", name: "Physics 101", color: "#f59e0b" },
];
function seedTasks() {
  const now = new Date();
  const iso = (d) => d.toISOString();
  const today = new Date(now);
  today.setHours(23, 59, 0, 0);
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const in2 = new Date(now);
  in2.setDate(now.getDate() + 2);
  const in4 = new Date(now);
  in4.setDate(now.getDate() + 4);
  return [
    {
      id: "t1",
      title: "Calculus Problem Set 4",
      course: "Calculus II",
      dueDate: iso(today),
      priority: "high",
      completed: false,
      createdAt: iso(now),
    },
    {
      id: "t2",
      title: "Physics Lab Report",
      course: "Physics 101",
      dueDate: iso(today),
      priority: "high",
      completed: false,
      createdAt: iso(now),
    },
    {
      id: "t3",
      title: "Read Chapter 7",
      course: "Calculus II",
      dueDate: iso(today),
      priority: "medium",
      completed: false,
      createdAt: iso(now),
    },
    {
      id: "t4",
      title: "Midterm study guide",
      course: "Physics 101",
      dueDate: iso(in2),
      priority: "medium",
      completed: false,
      createdAt: iso(now),
    },
    {
      id: "t5",
      title: "Group project outline",
      course: "Calculus II",
      dueDate: iso(in4),
      priority: "low",
      completed: false,
      createdAt: iso(now),
    },
    {
      id: "t6",
      title: "Homework 3",
      course: "Calculus II",
      dueDate: iso(yesterday),
      priority: "high",
      completed: false,
      createdAt: iso(now),
    },
    {
      id: "t7",
      title: "Lab prep notes",
      course: "Physics 101",
      dueDate: iso(yesterday),
      priority: "medium",
      completed: false,
      createdAt: iso(now),
    },
    {
      id: "t8",
      title: "Reading response",
      course: "Physics 101",
      dueDate: iso(now),
      priority: "low",
      completed: true,
      completedAt: iso(now),
      createdAt: iso(now),
    },
  ];
}
function read(key, fallback) {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}
function write(key, value) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
}
// Simple pub/sub so all components stay in sync
const listeners = new Set();
const notify = () => listeners.forEach((l) => l());
export function useTasks() {
  const [tasks, setTasks] = useState(() => read(TASKS_KEY, null) ?? []);
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    let current = read(TASKS_KEY, null);
    if (current === null) {
      current = seedTasks();
      write(TASKS_KEY, current);
    }
    setTasks(current);
    setHydrated(true);
    const l = () => setTasks(read(TASKS_KEY, []));
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  }, []);
  const persist = (next) => {
    write(TASKS_KEY, next);
    setTasks(next);
    notify();
  };
  const addTask = useCallback((t) => {
    const next = {
      ...t,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      completed: false,
    };
    persist([next, ...read(TASKS_KEY, [])]);
  }, []);
  const toggleTask = useCallback((id) => {
    const list = read(TASKS_KEY, []);
    persist(
      list.map((t) =>
        t.id === id
          ? {
              ...t,
              completed: !t.completed,
              completedAt: !t.completed ? new Date().toISOString() : undefined,
            }
          : t,
      ),
    );
  }, []);
  const updateTask = useCallback((id, patch) => {
    const list = read(TASKS_KEY, []);
    persist(list.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  }, []);
  const deleteTask = useCallback((id) => {
    const list = read(TASKS_KEY, []);
    persist(list.filter((t) => t.id !== id));
  }, []);
  return { tasks, hydrated, addTask, toggleTask, updateTask, deleteTask };
}
export function useCourses() {
  const [courses, setCourses] = useState([]);
  useEffect(() => {
    let current = read(COURSES_KEY, null);
    if (current === null) {
      current = defaultCourses;
      write(COURSES_KEY, current);
    }
    setCourses(current);
    const l = () => setCourses(read(COURSES_KEY, []));
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  }, []);
  const persist = (next) => {
    write(COURSES_KEY, next);
    setCourses(next);
    notify();
  };
  const addCourse = (c) => persist([...read(COURSES_KEY, []), { ...c, id: crypto.randomUUID() }]);
  const deleteCourse = (id) => persist(read(COURSES_KEY, []).filter((c) => c.id !== id));
  return { courses, addCourse, deleteCourse };
}
export function useUserName() {
  const [name, setName] = useState("");
  useEffect(() => {
    setName(read(NAME_KEY, "Anya"));
    const l = () => setName(read(NAME_KEY, "Anya"));
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  }, []);
  const update = (n) => {
    write(NAME_KEY, n);
    setName(n);
    notify();
  };
  return { name, setName: update };
}
// Selectors
export function isSameDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}
export function taskStats(tasks) {
  const now = new Date();
  const startOfWeek = new Date(now);
  const day = (startOfWeek.getDay() + 6) % 7; // Mon=0
  startOfWeek.setDate(startOfWeek.getDate() - day);
  startOfWeek.setHours(0, 0, 0, 0);
  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(startOfWeek.getDate() + 7);
  const today = tasks.filter((t) => !t.completed && isSameDay(new Date(t.dueDate), now));
  const overdue = tasks.filter(
    (t) =>
      !t.completed &&
      new Date(t.dueDate) < new Date(now.getFullYear(), now.getMonth(), now.getDate()),
  );
  const week = tasks.filter((t) => {
    const d = new Date(t.dueDate);
    return !t.completed && d >= startOfWeek && d < endOfWeek;
  });
  const completedWeek = tasks.filter(
    (t) =>
      t.completed &&
      t.completedAt &&
      new Date(t.completedAt) >= startOfWeek &&
      new Date(t.completedAt) < endOfWeek,
  );
  return { today, overdue, week, completedWeek, startOfWeek };
}
