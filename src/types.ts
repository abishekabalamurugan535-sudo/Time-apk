export type PriorityLevel = "high" | "medium" | "low";

export interface Task {
  id: string;
  title: string;
  project: string;
  dueText: string;
  durationMinutes: number;
  priority: PriorityLevel;
  completed: boolean;
  category: string;
  createdAt: string;
}

export interface Habit {
  id: string;
  title: string;
  category: string;
  streak: number;
  completedToday: boolean;
  targetDaysPerWeek: number;
  completedDates: string[]; // ISO YYYY-MM-DD
  color: string;
}

export interface FocusSession {
  id: string;
  title: string;
  project: string;
  durationMinutes: number;
  date: string; // ISO string or YYYY-MM-DD
  completedAt: string;
  tags: string[];
}

export interface UserSettings {
  workDurationMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  autoStartBreaks: boolean;
  ambientSound: "none" | "white_noise" | "rain" | "waves" | "binaural" | "synth";
  soundVolume: number;
  dailyGoalMinutes: number;
  userName: string;
  userRole: string;
  userAvatar: string;
}

export interface ProductivityStats {
  streakDays: number;
  score: number;
  scoreWeeklyChange: number;
  totalMinutesToday: number;
  peakHoursText: string;
  momentum: {
    day: string;
    level: number; // 0 to 4
    minutes: number;
  }[];
}

export interface AIInsight {
  title: string;
  metric: string;
  detail: string;
  type?: "peak" | "streak" | "focus" | "tip";
}
