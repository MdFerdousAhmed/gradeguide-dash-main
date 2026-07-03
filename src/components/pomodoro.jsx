import React from "react";
import { Button } from "@/components/ui/button";

// Simple Pomodoro clock component
export default function Pomodoro() {
  const WORK_DEFAULT = 25 * 60;
  const BREAK_DEFAULT = 5 * 60;

  const [secondsLeft, setSecondsLeft] = React.useState(WORK_DEFAULT);
  const [isRunning, setIsRunning] = React.useState(false);
  const [isWork, setIsWork] = React.useState(true);
  const [workDuration, setWorkDuration] = React.useState(25);
  const [breakDuration, setBreakDuration] = React.useState(5);

  // Tick
  React.useEffect(() => {
    if (!isRunning) return;
    const id = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          // switch modes
          const nextWork = !isWork;
          setIsWork(nextWork);
          const nextSeconds = nextWork ? workDuration * 60 : breakDuration * 60;
          return nextSeconds;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [isRunning, workDuration, breakDuration, isWork]);

  // Handlers
  const start = () => setIsRunning(true);
  const pause = () => setIsRunning(false);
  const reset = () => {
    setIsRunning(false);
    setIsWork(true);
    setSecondsLeft(workDuration * 60);
  };

  React.useEffect(() => {
    // adjust when durations change
    setSecondsLeft((prev) => (isWork ? workDuration * 60 : breakDuration * 60));
  }, [workDuration, breakDuration, isWork]);

  const minutes = Math.floor(secondsLeft / 60)
    .toString()
    .padStart(2, "0");
  const seconds = (secondsLeft % 60).toString().padStart(2, "0");

  return (
    <div className="p-2">
      <div className="mb-2 flex items-center justify-between">
        <div className="text-xs text-muted-foreground">{isWork ? "Work" : "Break"}</div>
        <div className="text-sm font-medium">{minutes}:{seconds}</div>
      </div>
      <div className="mb-2 flex items-center gap-2">
        <Button size="sm" variant="outline" onClick={() => setWorkDuration((d) => Math.max(1, d - 1))}>-</Button>
        <div className="text-xs">Work: {workDuration}m</div>
        <Button size="sm" variant="outline" onClick={() => setWorkDuration((d) => d + 1)}>+</Button>
      </div>
      <div className="mb-2 flex items-center gap-2">
        <Button size="sm" variant="outline" onClick={() => setBreakDuration((d) => Math.max(1, d - 1))}>-</Button>
        <div className="text-xs">Break: {breakDuration}m</div>
        <Button size="sm" variant="outline" onClick={() => setBreakDuration((d) => d + 1)}>+</Button>
      </div>
      <div className="flex items-center gap-2">
        {!isRunning ? (
          <Button size="sm" onClick={start}>Start</Button>
        ) : (
          <Button size="sm" variant="destructive" onClick={pause}>Pause</Button>
        )}
        <Button size="sm" variant="ghost" onClick={reset}>Reset</Button>
      </div>
    </div>
  );
}
