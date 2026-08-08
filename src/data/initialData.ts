import { Task, Habit, UserSettings, ProductivityStats, AIInsight, FocusSession } from "../types";

export const initialTasks: Task[] = [
  {
    id: "task-1",
    title: "Finalize API Documentation",
    project: "Engineering",
    dueText: "Due today",
    durationMinutes: 90,
    priority: "high",
    completed: false,
    category: "Engineering",
    createdAt: new Date().toISOString(),
  },
  {
    id: "task-2",
    title: "Review Design System PR",
    project: "Design Team",
    dueText: "Due today",
    durationMinutes: 45,
    priority: "medium",
    completed: false,
    category: "Design",
    createdAt: new Date().toISOString(),
  },
  {
    id: "task-3",
    title: "Weekly Sync Sync",
    project: "Management",
    dueText: "Today • 3:00 PM",
    durationMinutes: 30,
    priority: "low",
    completed: false,
    category: "Management",
    createdAt: new Date().toISOString(),
  },
  {
    id: "task-4",
    title: "Writing Quarterly Strategy Doc",
    project: "Q3 Planning",
    dueText: "In progress",
    durationMinutes: 60,
    priority: "high",
    completed: false,
    category: "Strategy",
    createdAt: new Date().toISOString(),
  },
];

export const initialHabits: Habit[] = [
  {
    id: "habit-1",
    title: "Deep Work (2+ Hours)",
    category: "Focus",
    streak: 14,
    completedToday: true,
    targetDaysPerWeek: 5,
    completedDates: [
      new Date().toISOString().split("T")[0],
    ],
    color: "#d2bbff",
  },
  {
    id: "habit-2",
    title: "Morning Planning & Journaling",
    category: "Mindset",
    streak: 8,
    completedToday: true,
    targetDaysPerWeek: 7,
    completedDates: [
      new Date().toISOString().split("T")[0],
    ],
    color: "#4edea3",
  },
  {
    id: "habit-3",
    title: "Zero Distraction Hour",
    category: "Focus",
    streak: 5,
    completedToday: false,
    targetDaysPerWeek: 5,
    completedDates: [],
    color: "#c0c1ff",
  },
  {
    id: "habit-4",
    title: "Evening Wind Down & Shutdown",
    category: "Wellness",
    streak: 12,
    completedToday: false,
    targetDaysPerWeek: 6,
    completedDates: [],
    color: "#7fffd4",
  },
];

export const initialStats: ProductivityStats = {
  streakDays: 14,
  score: 94,
  scoreWeeklyChange: 5,
  totalMinutesToday: 135,
  peakHoursText: "9AM - 12PM",
  momentum: [
    { day: "M", level: 1, minutes: 45 },
    { day: "T", level: 2, minutes: 90 },
    { day: "W", level: 3, minutes: 120 },
    { day: "T", level: 4, minutes: 180 },
    { day: "F", level: 4, minutes: 150 },
    { day: "S", level: 3, minutes: 105 },
    { day: "S", level: 1, minutes: 30 },
  ],
};

export const initialSettings: UserSettings = {
  workDurationMinutes: 45,
  shortBreakMinutes: 10,
  longBreakMinutes: 20,
  autoStartBreaks: true,
  ambientSound: "none",
  soundVolume: 0.5,
  dailyGoalMinutes: 240,
  userName: "Alex Rivera",
  userRole: "Product Lead & Strategist",
  userAvatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuB9OICnngUAd6hnQIhZnrD7mhF_3xv8F9Qu2HuaJxXOsyWoMKdLKhDPbXcIp2-aXt3oJBHadYb5XYVpTRuOwahc8rgQg78hmfIKJeq94RutinJIGY3BW3qtoaYsaXlABu-VzH8adK5iZO_8wQ6-RALYEWIefeIS7xz2AfHHBXeslEn540QMLsoNf6oBj6Fn6th0Yiw_ap5oMMyA8juugWdlaGUhY6lhesIXM7L-_87hNoXx1iaAkWHkCQ",
};

export const initialInsight: AIInsight = {
  title: "Peak Focus Hours",
  metric: "9AM - 12PM",
  detail: "You are 42% more likely to enter a deep flow state during these hours. Try scheduling complex tasks here.",
};

export const initialFocusHistory: FocusSession[] = [
  {
    id: "sess-1",
    title: "Q3 Roadmap Architecture",
    project: "Q3 Planning",
    durationMinutes: 45,
    date: new Date().toISOString(),
    completedAt: "10:15 AM",
    tags: ["Strategy", "Deep Work"],
  },
  {
    id: "sess-2",
    title: "Backend Auth Optimization",
    project: "Engineering",
    durationMinutes: 60,
    date: new Date().toISOString(),
    completedAt: "11:30 AM",
    tags: ["Code", "Focus"],
  },
];
