import React, { useState, useEffect } from "react";
import {
  Play,
  Pause,
  Square,
  RotateCcw,
  CheckCircle2,
  Clock,
  Sparkles,
  Flame,
  TrendingUp,
  Lightbulb,
  Plus,
  Wand2,
  Trash2,
  Filter,
} from "lucide-react";
import confetti from "canvas-confetti";
import { Task, ProductivityStats, AIInsight, UserSettings } from "../types";

interface FocusTabProps {
  tasks: Task[];
  onToggleTaskComplete: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onOpenBreakdown: (task: Task) => void;
  onOpenQuickAdd: () => void;
  stats: ProductivityStats;
  insight: AIInsight;
  onRefreshInsight: () => void;
  settings: UserSettings;
  onSessionComplete: (minutes: number, project: string, title: string) => void;
  activeTaskTitle: string;
  setActiveTaskTitle: (title: string) => void;
  activeProject: string;
  setActiveProject: (proj: string) => void;
}

export const FocusTab: React.FC<FocusTabProps> = ({
  tasks,
  onToggleTaskComplete,
  onDeleteTask,
  onOpenBreakdown,
  onOpenQuickAdd,
  stats,
  insight,
  onRefreshInsight,
  settings,
  onSessionComplete,
  activeTaskTitle,
  setActiveTaskTitle,
  activeProject,
  setActiveProject,
}) => {
  // Timer state
  const [mode, setMode] = useState<"focus" | "shortBreak" | "longBreak">("focus");
  const [secondsLeft, setSecondsLeft] = useState<number>(settings.workDurationMinutes * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [selectedFilter, setSelectedFilter] = useState<string>("all");

  // Sync mode changes with settings
  useEffect(() => {
    if (!isRunning) {
      if (mode === "focus") {
        setSecondsLeft(settings.workDurationMinutes * 60);
      } else if (mode === "shortBreak") {
        setSecondsLeft(settings.shortBreakMinutes * 60);
      } else if (mode === "longBreak") {
        setSecondsLeft(settings.longBreakMinutes * 60);
      }
    }
  }, [mode, settings]);

  // Countdown timer effect
  useEffect(() => {
    let interval: any = null;
    if (isRunning && secondsLeft > 0) {
      interval = setInterval(() => {
        setSecondsLeft((prev) => prev - 1);
      }, 1000);
    } else if (isRunning && secondsLeft === 0) {
      setIsRunning(false);
      // Play completion chime
      try {
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
        osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.3); // A5
        gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.6);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.6);
      } catch (e) {
        // ignore
      }

      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });

      if (mode === "focus") {
        onSessionComplete(settings.workDurationMinutes, activeProject, activeTaskTitle);
        if (settings.autoStartBreaks) {
          setMode("shortBreak");
        }
      }
    }
    return () => clearInterval(interval);
  }, [isRunning, secondsLeft, mode, settings, activeProject, activeTaskTitle, onSessionComplete]);

  // Format MM:SS
  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const handleStartPause = () => {
    setIsRunning(!isRunning);
  };

  const handleReset = () => {
    setIsRunning(false);
    if (mode === "focus") setSecondsLeft(settings.workDurationMinutes * 60);
    else if (mode === "shortBreak") setSecondsLeft(settings.shortBreakMinutes * 60);
    else setSecondsLeft(settings.longBreakMinutes * 60);
  };

  const handleSelectTaskForTimer = (task: Task) => {
    setActiveTaskTitle(task.title);
    setActiveProject(task.project);
  };

  const handleTaskCheck = (task: Task) => {
    onToggleTaskComplete(task.id);
    if (!task.completed) {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 },
      });
    }
  };

  const filteredTasks = tasks.filter((t) => {
    if (selectedFilter === "completed") return t.completed;
    if (selectedFilter === "pending") return !t.completed;
    if (selectedFilter === "high") return t.priority === "high";
    return true;
  });

  return (
    <main className="pt-20 px-4 md:px-8 max-w-7xl mx-auto space-y-6 flex flex-col md:flex-row md:gap-8 md:space-y-0 min-h-[calc(100vh-80px)] pb-24 md:pb-8">
      {/* Left Column: Active Focus & Priorities */}
      <div className="w-full md:w-2/3 space-y-6 flex flex-col">
        {/* Active Focus Timer Card */}
        <section className="glass-panel rounded-2xl p-6 relative overflow-hidden flex flex-col justify-center items-center shadow-2xl border border-white/10">
          <div
            className="absolute inset-0 opacity-20 pointer-events-none transition-all duration-500"
            style={{
              background: isRunning
                ? "radial-gradient(circle at center, #7c3aed 0%, transparent 70%)"
                : "radial-gradient(circle at center, #3131c0 0%, transparent 70%)",
            }}
          />

          <div className="z-10 flex flex-col items-center w-full max-w-lg">
            {/* Mode Switcher */}
            <div className="flex items-center gap-1 bg-[#131b2e] p-1 rounded-full border border-white/10 mb-5">
              <button
                onClick={() => {
                  setMode("focus");
                  setIsRunning(false);
                }}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                  mode === "focus"
                    ? "bg-[#7c3aed] text-white shadow"
                    : "text-[#ccc3d8] hover:text-white"
                }`}
              >
                Focus ({settings.workDurationMinutes}m)
              </button>
              <button
                onClick={() => {
                  setMode("shortBreak");
                  setIsRunning(false);
                }}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                  mode === "shortBreak"
                    ? "bg-teal-600 text-white shadow"
                    : "text-[#ccc3d8] hover:text-white"
                }`}
              >
                Short Break ({settings.shortBreakMinutes}m)
              </button>
              <button
                onClick={() => {
                  setMode("longBreak");
                  setIsRunning(false);
                }}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                  mode === "longBreak"
                    ? "bg-indigo-600 text-white shadow"
                    : "text-[#ccc3d8] hover:text-white"
                }`}
              >
                Long Break ({settings.longBreakMinutes}m)
              </button>
            </div>

            {/* Status Badge */}
            <div className="flex items-center gap-2 bg-purple-900/30 text-[#d2bbff] border border-purple-500/30 px-3.5 py-1 rounded-full mb-3 text-xs font-medium">
              <span
                className={`w-2 h-2 rounded-full ${
                  isRunning ? "bg-purple-400 animate-ping" : "bg-purple-400/50"
                }`}
              />
              {mode === "focus"
                ? isRunning
                  ? "Deep Work Session Active"
                  : "Ready for Deep Focus"
                : "Rest & Recharge Phase"}
            </div>

            {/* Active Task Title & Project Select */}
            <div className="text-center w-full mb-2">
              <input
                type="text"
                value={activeTaskTitle}
                onChange={(e) => setActiveTaskTitle(e.target.value)}
                placeholder="What are you focusing on?"
                className="w-full text-center text-xl md:text-2xl font-semibold bg-transparent text-white focus:outline-none focus:border-b border-purple-500/50 pb-1"
              />
              <div className="flex items-center justify-center gap-2 mt-1">
                <span className="text-xs text-[#ccc3d8]">Project:</span>
                <input
                  type="text"
                  value={activeProject}
                  onChange={(e) => setActiveProject(e.target.value)}
                  placeholder="Project name"
                  className="text-xs text-[#d2bbff] bg-[#171f33] px-2 py-0.5 rounded border border-white/10 focus:outline-none"
                />
              </div>
            </div>

            {/* Big Countdown Timer */}
            <div
              className="text-6xl md:text-7xl font-extrabold tracking-tighter my-4 gradient-text text-center select-none"
              style={{ fontVariantNumeric: "tabular-nums" }}
            >
              {formatTime(secondsLeft)}
            </div>

            {/* Controls */}
            <div className="flex items-center gap-4 mt-2">
              <button
                onClick={handleStartPause}
                className={`p-4 rounded-full border transition-all transform active:scale-90 flex items-center justify-center ${
                  isRunning
                    ? "bg-amber-600/30 text-amber-200 border-amber-500/40 hover:bg-amber-600/50"
                    : "bg-[#7c3aed] text-white border-purple-400/50 hover:bg-purple-600 neon-glow"
                }`}
                title={isRunning ? "Pause Session" : "Start Session"}
              >
                {isRunning ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5" />}
              </button>

              <button
                onClick={handleReset}
                className="bg-[#2d3449] text-[#dae2fd] p-4 rounded-full border border-white/10 hover:bg-[#31394d] transition-all active:scale-90 flex items-center justify-center"
                title="Reset Timer"
              >
                <RotateCcw className="w-5 h-5" />
              </button>

              <button
                onClick={() => setSecondsLeft(0)}
                className="bg-red-950/40 text-red-300 p-4 rounded-full border border-red-500/30 hover:bg-red-900/40 transition-all active:scale-90 flex items-center justify-center"
                title="Complete Session Early"
              >
                <Square className="w-5 h-5" />
              </button>
            </div>
          </div>
        </section>

        {/* Today's Priorities */}
        <section className="flex-1 flex flex-col glass-panel rounded-2xl p-6 border border-white/10">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                Today's Priorities
                <span className="text-xs bg-purple-900/40 text-[#d2bbff] border border-purple-500/30 px-2 py-0.5 rounded-full font-normal">
                  {tasks.filter((t) => !t.completed).length} pending
                </span>
              </h3>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center bg-[#131b2e] border border-white/10 rounded-lg px-2 py-1 text-xs">
                <Filter className="w-3.5 h-3.5 mr-1 text-[#ccc3d8]" />
                <select
                  value={selectedFilter}
                  onChange={(e) => setSelectedFilter(e.target.value)}
                  className="bg-transparent text-[#ccc3d8] focus:outline-none"
                >
                  <option value="all" className="bg-[#0b1326] text-white">All Tasks</option>
                  <option value="pending" className="bg-[#0b1326] text-white">Pending</option>
                  <option value="completed" className="bg-[#0b1326] text-white">Completed</option>
                  <option value="high" className="bg-[#0b1326] text-white">High Priority</option>
                </select>
              </div>

              <button
                onClick={onOpenQuickAdd}
                className="text-[#d2bbff] hover:text-white text-xs font-semibold flex items-center gap-1 bg-[#171f33] px-3 py-1.5 rounded-lg border border-white/10 hover:border-purple-500/40 transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Priority
              </button>
            </div>
          </div>

          <div className="space-y-3 overflow-y-auto no-scrollbar flex-1 max-h-[380px] pr-1">
            {filteredTasks.length === 0 ? (
              <div className="text-center py-10 border border-dashed border-white/10 rounded-xl">
                <CheckCircle2 className="w-10 h-10 text-purple-400/40 mx-auto mb-2" />
                <p className="text-sm font-medium text-white">No tasks match this filter</p>
                <p className="text-xs text-[#ccc3d8] mt-1">Add a new task or switch filters to view priorities.</p>
              </div>
            ) : (
              filteredTasks.map((task) => {
                const isTimerActiveForThis = activeTaskTitle === task.title;
                return (
                  <div
                    key={task.id}
                    className={`glass-panel p-4 rounded-xl flex items-center gap-3 relative group transition-all duration-200 border ${
                      task.completed
                        ? "opacity-60 bg-[#0d1628]/40 border-white/5"
                        : isTimerActiveForThis
                        ? "border-purple-500/50 bg-[#1a1c38]/60"
                        : "border-white/10 hover:border-white/20 hover:bg-[#171f33]"
                    }`}
                  >
                    {/* Left Priority Accent Bar */}
                    <div
                      className={`absolute left-0 top-0 bottom-0 w-[3px] rounded-l-xl ${
                        task.priority === "high"
                          ? "bg-purple-500"
                          : task.priority === "medium"
                          ? "bg-amber-400"
                          : "bg-teal-400"
                      }`}
                    />

                    {/* Custom Checkbox */}
                    <button
                      onClick={() => handleTaskCheck(task)}
                      className={`w-6 h-6 rounded-full border flex items-center justify-center transition-all ${
                        task.completed
                          ? "bg-purple-600 border-purple-500 text-white"
                          : "border-white/30 hover:border-purple-400"
                      }`}
                      title={task.completed ? "Mark incomplete" : "Mark completed"}
                    >
                      {task.completed && <CheckCircle2 className="w-4 h-4" />}
                    </button>

                    {/* Task Content */}
                    <div className="flex-1 min-w-0">
                      <p
                        className={`text-sm md:text-base font-semibold truncate ${
                          task.completed
                            ? "line-through text-[#ccc3d8]"
                            : isTimerActiveForThis
                            ? "text-[#d2bbff]"
                            : "text-white"
                        }`}
                      >
                        {task.title}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5 text-xs text-[#ccc3d8]">
                        <span>{task.dueText}</span>
                        <span>•</span>
                        <span className="text-[#d2bbff]/80 font-medium">{task.project}</span>
                        {task.priority === "high" && (
                          <span className="bg-purple-950 text-purple-300 text-[10px] px-1.5 py-0.2 rounded border border-purple-800">
                            High
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Duration & AI Action */}
                    <div className="flex items-center gap-2 text-xs text-[#ccc3d8]">
                      <div className="flex items-center gap-1 bg-[#131b2e] px-2.5 py-1 rounded-lg border border-white/5">
                        <Clock className="w-3.5 h-3.5 text-purple-400" />
                        <span>{task.durationMinutes}m</span>
                      </div>

                      {/* Select for Timer */}
                      <button
                        onClick={() => handleSelectTaskForTimer(task)}
                        className={`p-1.5 rounded-lg border text-xs transition-colors ${
                          isTimerActiveForThis
                            ? "bg-purple-600/40 border-purple-400 text-purple-200"
                            : "bg-[#171f33] border-white/10 hover:border-white/20 text-[#ccc3d8]"
                        }`}
                        title="Set as Active Focus Task"
                      >
                        <Play className="w-3.5 h-3.5" />
                      </button>

                      {/* AI Breakdown Button */}
                      <button
                        onClick={() => onOpenBreakdown(task)}
                        className="p-1.5 rounded-lg bg-purple-900/30 border border-purple-500/30 text-purple-300 hover:bg-purple-900/60 transition-colors"
                        title="AI Decompose Task"
                      >
                        <Wand2 className="w-3.5 h-3.5" />
                      </button>

                      {/* Delete */}
                      <button
                        onClick={() => onDeleteTask(task.id)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-950/20 transition-colors"
                        title="Delete task"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>

      {/* Right Column: Stats & Insights Bento */}
      <div className="w-full md:w-1/3 space-y-6 flex flex-col">
        {/* Progress Snapshot Bento */}
        <div className="grid grid-cols-2 gap-4">
          {/* Streak Card */}
          <div className="glass-panel p-5 rounded-2xl flex flex-col justify-between aspect-square border border-white/10 hover:border-purple-500/30 transition-colors">
            <div className="flex items-center gap-2 text-amber-400">
              <Flame className="w-5 h-5 fill-amber-400 animate-pulse" />
              <span className="text-xs font-semibold uppercase tracking-wider text-white">Streak</span>
            </div>
            <div>
              <div className="text-3xl md:text-4xl font-extrabold text-white">{stats.streakDays}</div>
              <div className="text-xs text-[#ccc3d8] mt-1">Days consecutive</div>
            </div>
          </div>

          {/* Score Card */}
          <div className="glass-panel p-5 rounded-2xl flex flex-col justify-between aspect-square border border-white/10 hover:border-teal-500/30 transition-colors">
            <div className="flex items-center gap-2 text-teal-400">
              <TrendingUp className="w-5 h-5" />
              <span className="text-xs font-semibold uppercase tracking-wider text-white">Score</span>
            </div>
            <div>
              <div className="text-3xl md:text-4xl font-extrabold text-white">{stats.score}</div>
              <div className="text-xs text-teal-300 font-medium mt-1">+{stats.scoreWeeklyChange}% this week</div>
            </div>
          </div>
        </div>

        {/* Heatmap / Momentum */}
        <div className="glass-panel p-5 rounded-2xl border border-white/10">
          <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-3">Focus Momentum</h3>
          <div className="flex gap-2 justify-between items-end mt-2 h-12">
            {stats.momentum.map((item, idx) => {
              const heights = ["h-3", "h-5", "h-7", "h-10", "h-12"];
              const opacities = [
                "bg-purple-950/40 border-white/5",
                "bg-purple-800/40",
                "bg-purple-600/60",
                "bg-purple-500",
                "bg-[#d2bbff] neon-glow",
              ];
              return (
                <div key={idx} className="flex flex-col items-center gap-1.5 flex-1">
                  <div
                    className={`w-full rounded-md transition-all ${heights[item.level]} ${opacities[item.level]}`}
                    title={`${item.day}: ${item.minutes} mins focused`}
                  />
                  <span className="text-[10px] text-[#ccc3d8] font-medium">{item.day}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* AI Insight Card */}
        <div className="glass-panel p-5 rounded-2xl flex-1 flex flex-col relative overflow-hidden group border border-white/10 hover:border-purple-500/40 transition-all">
          <div className="absolute -right-4 -top-4 text-purple-500/10 transition-transform group-hover:scale-110 group-hover:text-purple-500/20">
            <Sparkles className="w-32 h-32" />
          </div>

          <div className="flex justify-between items-center mb-3 relative z-10">
            <h3 className="text-xs font-bold uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
              <Lightbulb className="w-4 h-4 text-amber-300" />
              Daily AI Insight
            </h3>

            <button
              onClick={onRefreshInsight}
              className="text-[11px] text-[#d2bbff] hover:underline flex items-center gap-1 bg-purple-950/50 px-2 py-0.5 rounded border border-purple-800/50"
            >
              <Wand2 className="w-3 h-3" />
              Refresh
            </button>
          </div>

          <div className="mt-auto relative z-10">
            <p className="text-sm font-medium text-[#ccc3d8] mb-1">{insight.title}</p>
            <p className="text-2xl font-bold text-[#d2bbff]">{insight.metric}</p>
            <p className="text-xs text-[#ccc3d8] mt-2 leading-relaxed bg-[#131b2e]/60 p-3 rounded-xl border border-white/5">
              {insight.detail}
            </p>
          </div>
        </div>
      </div>
    </main>
  );
};
