import React, { useState, useEffect } from "react";
import { TopAppBar } from "./components/TopAppBar";
import { Navigation } from "./components/Navigation";
import { FocusTab } from "./components/FocusTab";
import { HabitsTab } from "./components/HabitsTab";
import { InsightsTab } from "./components/InsightsTab";
import { ProfileTab } from "./components/ProfileTab";
import { QuickAddModal } from "./components/QuickAddModal";
import { TaskBreakdownModal } from "./components/TaskBreakdownModal";

import {
  initialTasks,
  initialHabits,
  initialStats,
  initialSettings,
  initialInsight,
  initialFocusHistory,
} from "./data/initialData";
import { Task, Habit, UserSettings, ProductivityStats, AIInsight, FocusSession } from "./types";
import { audioEngine, SoundType } from "./utils/audioSynth";

export default function App() {
  // Navigation & Modals State
  const [activeTab, setActiveTab] = useState<string>("focus");
  const [quickAddOpen, setQuickAddOpen] = useState<boolean>(false);
  const [selectedTaskForBreakdown, setSelectedTaskForBreakdown] = useState<Task | null>(null);

  // App Data States with localStorage persistence
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem("flow_state_tasks");
    return saved ? JSON.parse(saved) : initialTasks;
  });

  const [habits, setHabits] = useState<Habit[]>(() => {
    const saved = localStorage.getItem("flow_state_habits");
    return saved ? JSON.parse(saved) : initialHabits;
  });

  const [stats, setStats] = useState<ProductivityStats>(() => {
    const saved = localStorage.getItem("flow_state_stats");
    return saved ? JSON.parse(saved) : initialStats;
  });

  const [settings, setSettings] = useState<UserSettings>(() => {
    const saved = localStorage.getItem("flow_state_settings");
    return saved ? JSON.parse(saved) : initialSettings;
  });

  const [insight, setInsight] = useState<AIInsight>(() => {
    const saved = localStorage.getItem("flow_state_insight");
    return saved ? JSON.parse(saved) : initialInsight;
  });

  const [focusHistory, setFocusHistory] = useState<FocusSession[]>(() => {
    const saved = localStorage.getItem("flow_state_history");
    return saved ? JSON.parse(saved) : initialFocusHistory;
  });

  // Active Timer Metadata
  const [activeTaskTitle, setActiveTaskTitle] = useState<string>(
    "Writing Quarterly Strategy Doc"
  );
  const [activeProject, setActiveProject] = useState<string>("Q3 Planning");
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);

  // Ambient Audio State
  const [activeSound, setActiveSound] = useState<SoundType>("none");

  // Save changes to localStorage
  useEffect(() => {
    localStorage.setItem("flow_state_tasks", JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem("flow_state_habits", JSON.stringify(habits));
  }, [habits]);

  useEffect(() => {
    localStorage.setItem("flow_state_stats", JSON.stringify(stats));
  }, [stats]);

  useEffect(() => {
    localStorage.setItem("flow_state_settings", JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem("flow_state_insight", JSON.stringify(insight));
  }, [insight]);

  useEffect(() => {
    localStorage.setItem("flow_state_history", JSON.stringify(focusHistory));
  }, [focusHistory]);

  // Handle ambient sound playback
  const handleToggleSound = () => {
    const soundList: SoundType[] = ["none", "white_noise", "rain", "waves", "binaural", "synth"];
    const currIndex = soundList.indexOf(activeSound);
    const nextSound = soundList[(currIndex + 1) % soundList.length];
    setActiveSound(nextSound);
    audioEngine.play(nextSound, settings.soundVolume);
  };

  const handleChangeSound = (sound: SoundType) => {
    setActiveSound(sound);
    audioEngine.play(sound, settings.soundVolume);
  };

  // Task Handlers
  const handleToggleTaskComplete = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const handleDeleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const handleAddTask = (newTask: Omit<Task, "id" | "completed" | "createdAt">) => {
    const created: Task = {
      ...newTask,
      id: `task-${Date.now()}`,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    setTasks((prev) => [created, ...prev]);
  };

  const handleAddSubtasks = (
    subtasks: Omit<Task, "id" | "completed" | "createdAt">[]
  ) => {
    const created: Task[] = subtasks.map((st, i) => ({
      ...st,
      id: `subtask-${Date.now()}-${i}`,
      completed: false,
      createdAt: new Date().toISOString(),
    }));
    setTasks((prev) => [...created, ...prev]);
  };

  // Habit Handlers
  const handleToggleHabit = (id: string) => {
    const today = new Date().toISOString().split("T")[0];
    setHabits((prev) =>
      prev.map((h) => {
        if (h.id === id) {
          const isDone = !h.completedToday;
          const updatedDates = isDone
            ? [...h.completedDates, today]
            : h.completedDates.filter((d) => d !== today);
          return {
            ...h,
            completedToday: isDone,
            streak: isDone ? h.streak + 1 : Math.max(0, h.streak - 1),
            completedDates: updatedDates,
          };
        }
        return h;
      })
    );
  };

  const handleAddHabit = (newHabit: Omit<Habit, "id" | "streak" | "completedToday" | "completedDates">) => {
    const created: Habit = {
      ...newHabit,
      id: `habit-${Date.now()}`,
      streak: 1,
      completedToday: false,
      completedDates: [],
    };
    setHabits((prev) => [created, ...prev]);
  };

  const handleDeleteHabit = (id: string) => {
    setHabits((prev) => prev.filter((h) => h.id !== id));
  };

  // Focus Session Completion
  const handleSessionComplete = (minutes: number, proj: string, title: string) => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    const newSession: FocusSession = {
      id: `sess-${Date.now()}`,
      title: title || "Deep Work Sprint",
      project: proj || "General",
      durationMinutes: minutes,
      date: now.toISOString(),
      completedAt: timeStr,
      tags: ["Deep Work", "Flow"],
    };

    setFocusHistory((prev) => [newSession, ...prev]);

    // Update Stats
    setStats((prev) => ({
      ...prev,
      totalMinutesToday: prev.totalMinutesToday + minutes,
      score: Math.min(100, prev.score + 2),
    }));
  };

  // Quick Start Focus from Quick Add Modal
  const handleStartFocusSession = (title: string, proj: string, minutes: number) => {
    setActiveTaskTitle(title);
    setActiveProject(proj);
    setSettings((prev) => ({ ...prev, workDurationMinutes: minutes }));
    setActiveTab("focus");
  };

  // Refresh AI Insights
  const handleRefreshInsight = async () => {
    try {
      const res = await fetch("/api/ai/insight", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          stats,
          recentTasks: tasks.slice(0, 3),
          activeProject,
        }),
      });
      const data = await res.json();
      if (data.title && data.detail) {
        setInsight(data);
      }
    } catch (e) {
      console.error("Failed to refresh insight:", e);
    }
  };

  // Reset Data to Defaults
  const handleResetData = () => {
    if (window.confirm("Reset dashboard data back to initial state?")) {
      setTasks(initialTasks);
      setHabits(initialHabits);
      setStats(initialStats);
      setSettings(initialSettings);
      setInsight(initialInsight);
      setFocusHistory(initialFocusHistory);
      localStorage.clear();
    }
  };

  return (
    <div className="bg-[#0b1326] text-[#dae2fd] min-h-screen font-['Inter',sans-serif] selection:bg-purple-600 selection:text-white">
      {/* Top Header App Bar */}
      <TopAppBar
        settings={settings}
        activeTab={activeTab}
        isTimerRunning={isTimerRunning}
        activeSound={activeSound}
        onToggleSound={handleToggleSound}
        onOpenSettings={() => setActiveTab("profile")}
        streakDays={stats.streakDays}
      />

      {/* Main Tab Content */}
      <div className="md:pl-20">
        {activeTab === "focus" && (
          <FocusTab
            tasks={tasks}
            onToggleTaskComplete={handleToggleTaskComplete}
            onDeleteTask={handleDeleteTask}
            onOpenBreakdown={(t) => setSelectedTaskForBreakdown(t)}
            onOpenQuickAdd={() => setQuickAddOpen(true)}
            stats={stats}
            insight={insight}
            onRefreshInsight={handleRefreshInsight}
            settings={settings}
            onSessionComplete={handleSessionComplete}
            activeTaskTitle={activeTaskTitle}
            setActiveTaskTitle={setActiveTaskTitle}
            activeProject={activeProject}
            setActiveProject={setActiveProject}
          />
        )}

        {activeTab === "habits" && (
          <HabitsTab
            habits={habits}
            onToggleHabit={handleToggleHabit}
            onAddHabit={handleAddHabit}
            onDeleteHabit={handleDeleteHabit}
          />
        )}

        {activeTab === "insights" && (
          <InsightsTab
            stats={stats}
            focusHistory={focusHistory}
            insight={insight}
            onRefreshInsight={handleRefreshInsight}
          />
        )}

        {activeTab === "profile" && (
          <ProfileTab
            settings={settings}
            onUpdateSettings={(upd) => setSettings((prev) => ({ ...prev, ...upd }))}
            onResetData={handleResetData}
            activeSound={activeSound}
            onChangeSound={handleChangeSound}
          />
        )}
      </div>

      {/* Navigation (Desktop Sidebar & Mobile Bottom Bar) */}
      <Navigation
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenQuickAdd={() => setQuickAddOpen(true)}
      />

      {/* Quick Add Modal */}
      <QuickAddModal
        isOpen={quickAddOpen}
        onClose={() => setQuickAddOpen(false)}
        onAddTask={handleAddTask}
        onAddHabit={handleAddHabit}
        onStartFocusSession={handleStartFocusSession}
      />

      {/* AI Task Breakdown Modal */}
      <TaskBreakdownModal
        task={selectedTaskForBreakdown}
        onClose={() => setSelectedTaskForBreakdown(null)}
        onAddSubtasks={handleAddSubtasks}
      />
    </div>
  );
}
