import React, { useState } from "react";
import { X, Sparkles, Check, Clock, Calendar, Wand2 } from "lucide-react";
import { Task, PriorityLevel } from "../types";

interface QuickAddModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddTask: (task: Omit<Task, "id" | "completed" | "createdAt">) => void;
  onAddHabit: (habit: { title: string; category: string; targetDaysPerWeek: number; color: string }) => void;
  onStartFocusSession: (title: string, project: string, minutes: number) => void;
}

export const QuickAddModal: React.FC<QuickAddModalProps> = ({
  isOpen,
  onClose,
  onAddTask,
  onAddHabit,
  onStartFocusSession,
}) => {
  const [tab, setTab] = useState<"task" | "focus" | "habit">("task");

  // Task form state
  const [title, setTitle] = useState("");
  const [project, setProject] = useState("Q3 Planning");
  const [dueText, setDueText] = useState("Due today");
  const [duration, setDuration] = useState(45);
  const [priority, setPriority] = useState<PriorityLevel>("medium");
  const [category, setCategory] = useState("General");

  // Habit form state
  const [habitTitle, setHabitTitle] = useState("");
  const [habitCategory, setHabitCategory] = useState("Focus");

  // AI Prompt input
  const [aiPrompt, setAiPrompt] = useState("");
  const [isAiLoading, setIsAiLoading] = useState(false);

  if (!isOpen) return null;

  const handleTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddTask({
      title: title.trim(),
      project: project.trim() || "General",
      dueText: dueText || "Due today",
      durationMinutes: duration,
      priority,
      category,
    });
    onClose();
    resetForms();
  };

  const handleHabitSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!habitTitle.trim()) return;
    onAddHabit({
      title: habitTitle.trim(),
      category: habitCategory,
      targetDaysPerWeek: 5,
      color: "#d2bbff",
    });
    onClose();
    resetForms();
  };

  const handleFocusSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onStartFocusSession(title.trim(), project.trim() || "General", duration);
    onClose();
    resetForms();
  };

  const handleAiSmartCreate = async () => {
    if (!aiPrompt.trim() || isAiLoading) return;
    setIsAiLoading(true);
    try {
      const res = await fetch("/api/ai/breakdown", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ taskTitle: aiPrompt, project: "Smart AI" }),
      });
      const data = await res.json();
      if (data.subtasks && data.subtasks.length > 0) {
        data.subtasks.forEach((st: any) => {
          onAddTask({
            title: st.title,
            project: "AI Flow",
            dueText: st.dueText || "Due today",
            durationMinutes: st.durationMinutes || 30,
            priority: st.priority || "medium",
            category: "AI Created",
          });
        });
      } else {
        onAddTask({
          title: aiPrompt,
          project: "General",
          dueText: "Due today",
          durationMinutes: 45,
          priority: "high",
          category: "General",
        });
      }
      onClose();
      resetForms();
    } catch (err) {
      onAddTask({
        title: aiPrompt,
        project: "General",
        dueText: "Due today",
        durationMinutes: 45,
        priority: "medium",
        category: "General",
      });
      onClose();
      resetForms();
    } finally {
      setIsAiLoading(false);
    }
  };

  const resetForms = () => {
    setTitle("");
    setHabitTitle("");
    setAiPrompt("");
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4">
      <div className="glass-panel w-full max-w-lg rounded-3xl border border-white/10 p-6 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-[#ccc3d8] hover:text-white hover:bg-white/10 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Title & Tab Switcher */}
        <div className="mb-6">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-400" />
            Quick Add to Flow
          </h2>
          <div className="flex gap-2 mt-3 p-1 bg-[#131b2e] rounded-xl border border-white/5">
            <button
              onClick={() => setTab("task")}
              className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                tab === "task"
                  ? "bg-purple-600 text-white shadow"
                  : "text-[#ccc3d8] hover:text-white"
              }`}
            >
              Priority Task
            </button>
            <button
              onClick={() => setTab("focus")}
              className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                tab === "focus"
                  ? "bg-purple-600 text-white shadow"
                  : "text-[#ccc3d8] hover:text-white"
              }`}
            >
              Focus Sprint
            </button>
            <button
              onClick={() => setTab("habit")}
              className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                tab === "habit"
                  ? "bg-purple-600 text-white shadow"
                  : "text-[#ccc3d8] hover:text-white"
              }`}
            >
              Daily Habit
            </button>
          </div>
        </div>

        {/* AI Smart Input Bar */}
        <div className="mb-5 bg-purple-950/30 border border-purple-500/30 p-3 rounded-2xl">
          <label className="text-[11px] text-[#d2bbff] font-bold uppercase tracking-wider block mb-1 flex items-center gap-1">
            <Wand2 className="w-3.5 h-3.5" />
            AI Smart Decompose & Add
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              placeholder="e.g. Prepare Q3 launch deck and review design PR..."
              className="flex-1 bg-[#131b2e] border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-purple-400"
            />
            <button
              type="button"
              onClick={handleAiSmartCreate}
              disabled={isAiLoading || !aiPrompt.trim()}
              className="bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1"
            >
              {isAiLoading ? "Decomposing..." : "AI Add"}
            </button>
          </div>
        </div>

        {/* Task Form */}
        {tab === "task" && (
          <form onSubmit={handleTaskSubmit} className="space-y-4">
            <div>
              <label className="text-xs text-[#ccc3d8] block mb-1">Task Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Finalize API Documentation"
                className="w-full bg-[#131b2e] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-[#ccc3d8] block mb-1">Project</label>
                <input
                  type="text"
                  value={project}
                  onChange={(e) => setProject(e.target.value)}
                  placeholder="Engineering"
                  className="w-full bg-[#131b2e] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="text-xs text-[#ccc3d8] block mb-1">Duration (Mins)</label>
                <input
                  type="number"
                  min="5"
                  max="240"
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                  className="w-full bg-[#131b2e] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-[#ccc3d8] block mb-1">Priority</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as PriorityLevel)}
                  className="w-full bg-[#131b2e] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
                >
                  <option value="high">High Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="low">Low Priority</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-[#ccc3d8] block mb-1">Due Tag</label>
                <input
                  type="text"
                  value={dueText}
                  onChange={(e) => setDueText(e.target.value)}
                  placeholder="Due today"
                  className="w-full bg-[#131b2e] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-purple-600 hover:bg-purple-500 text-white font-semibold py-2.5 rounded-xl text-xs shadow-lg transition-all mt-2"
            >
              Add Priority Task
            </button>
          </form>
        )}

        {/* Focus Sprint Form */}
        {tab === "focus" && (
          <form onSubmit={handleFocusSubmit} className="space-y-4">
            <div>
              <label className="text-xs text-[#ccc3d8] block mb-1">Sprint Focus Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Deep Code Architecture Review"
                className="w-full bg-[#131b2e] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-[#ccc3d8] block mb-1">Project</label>
                <input
                  type="text"
                  value={project}
                  onChange={(e) => setProject(e.target.value)}
                  placeholder="Q3 Planning"
                  className="w-full bg-[#131b2e] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="text-xs text-[#ccc3d8] block mb-1">Target Minutes</label>
                <select
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                  className="w-full bg-[#131b2e] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
                >
                  <option value={25}>25 Minutes (Pomodoro)</option>
                  <option value={45}>45 Minutes (Deep Work)</option>
                  <option value={60}>60 Minutes (Full Sprint)</option>
                  <option value={90}>90 Minutes (Ultra Flow)</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:brightness-110 text-white font-semibold py-2.5 rounded-xl text-xs shadow-lg transition-all mt-2"
            >
              Start Focus Session
            </button>
          </form>
        )}

        {/* Habit Form */}
        {tab === "habit" && (
          <form onSubmit={handleHabitSubmit} className="space-y-4">
            <div>
              <label className="text-xs text-[#ccc3d8] block mb-1">Habit Routine Title</label>
              <input
                type="text"
                value={habitTitle}
                onChange={(e) => setHabitTitle(e.target.value)}
                placeholder="e.g. Daily Zero Distraction Hour"
                className="w-full bg-[#131b2e] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
                required
              />
            </div>

            <div>
              <label className="text-xs text-[#ccc3d8] block mb-1">Category</label>
              <select
                value={habitCategory}
                onChange={(e) => setHabitCategory(e.target.value)}
                className="w-full bg-[#131b2e] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
              >
                <option value="Focus">Focus</option>
                <option value="Mindset">Mindset</option>
                <option value="Wellness">Wellness</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full bg-teal-600 hover:bg-teal-500 text-white font-semibold py-2.5 rounded-xl text-xs shadow-lg transition-all mt-2"
            >
              Create Habit Routine
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
