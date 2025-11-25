import { useMemo } from "react";
import {
  addDays,
  endOfDay,
  endOfMonth,
  endOfWeek,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { Task } from "../context/TaskContext";

type ProgressWindow = "daily" | "weekly" | "monthly";

export type ProgressStat = {
  window: ProgressWindow;
  total: number;
  completed: number;
  completionRate: number;
  streak: number;
};

const windowBoundaries: Record<
  ProgressWindow,
  { start: Date; end: Date; granularityDays: number }
> = {
  daily: {
    start: startOfDay(new Date()),
    end: endOfDay(new Date()),
    granularityDays: 1,
  },
  weekly: {
    start: startOfWeek(new Date(), { weekStartsOn: 1 }),
    end: endOfWeek(new Date(), { weekStartsOn: 1 }),
    granularityDays: 1,
  },
  monthly: {
    start: startOfMonth(new Date()),
    end: endOfMonth(new Date()),
    granularityDays: 1,
  },
};

const calculateStreak = (tasks: Task[]) => {
  let streak = 0;
  let cursor = startOfDay(new Date());

  while (true) {
    const endCursor = endOfDay(cursor);
    const completedToday = tasks.some((task) => {
      if (!task.completedAt) return false;
      return task.completedAt >= cursor && task.completedAt <= endCursor;
    });

    if (!completedToday) break;
    streak += 1;
    cursor = addDays(cursor, -1);
  }

  return streak;
};

export const useProgressStats = (tasks: Task[]): ProgressStat[] =>
  useMemo(() => {
    return (Object.keys(windowBoundaries) as ProgressWindow[]).map((window) => {
      const { start, end } = windowBoundaries[window];
      const tasksInWindow = tasks.filter((task) => {
        const referenceDate = task.completedAt ?? task.createdAt;
        return referenceDate >= start && referenceDate <= end;
      });
      const completed = tasksInWindow.filter(
        (task) => task.status === "completed",
      ).length;
      const completionRate =
        tasksInWindow.length === 0
          ? 0
          : Math.round((completed / tasksInWindow.length) * 100);

      return {
        window,
        total: tasksInWindow.length,
        completed,
        completionRate,
        streak: window === "daily" ? calculateStreak(tasks) : 0,
      };
    });
  }, [tasks]);

