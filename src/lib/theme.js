import { useEffect, useState } from "react";

const KEY = "studyflow.theme";

export function getInitialTheme() {
  if (typeof window === "undefined") return "light";
  try {
    const saved = window.localStorage.getItem(KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {}
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function applyTheme(theme) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.classList.toggle("dark", theme === "dark");
  root.style.colorScheme = theme;
}

export function useTheme() {
  const [theme, setTheme] = useState("light");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const t = getInitialTheme();
    setTheme(t);
    applyTheme(t);
    setMounted(true);
  }, []);

  const update = (t) => {
    setTheme(t);
    applyTheme(t);
    try {
      window.localStorage.setItem(KEY, t);
    } catch {}
  };

  const toggle = () => update(theme === "dark" ? "light" : "dark");

  return { theme, setTheme: update, toggle, mounted };
}
