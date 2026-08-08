import React, { useState, useEffect } from "react";
import { X, Wand2, Sparkles, Plus, Check } from "lucide-react";
import { Task, PriorityLevel } from "../types";

interface TaskBreakdownModalProps {
  task: Task | null;
  onClose: () => void;
  onAddSubtasks: (subtasks: Omit<Task, "id" | "completed" | "createdAt">[]) => void;
}

export const TaskBreakdownModal: React.FC<TaskBreakdownModalProps> = ({
  task,
  onClose,
  onAddSubtasks,
}) => {
  const [loading, setLoading] = useState(false);
  const [subtasks, setSubtasks] = useState<
    { title: string; durationMinutes: number; priority: PriorityLevel; dueText: string }[]
  >([]);

  useEffect(() => {
    if (task) {
      fetchBreakdown(task);
    }
  }, [task]);

  const fetchBreakdown = async (t: Task) => {
    setLoading(true);
    setSubtasks([]);
    try {
      const res = await fetch("/api/ai/breakdown", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ taskTitle: t.title, project: t.project }),
      });
      const data = await res.json();
      if (data.subtasks && Array.isArray(data.subtasks)) {
        setSubtasks(data.subtasks);
      } else {
        setSubtasks([
          { title: `Research & outline ${t.title}`, durationMinutes: 20, priority: "high", dueText: "Due today" },
          { title: `Draft core execution for ${t.title}`, durationMinutes: 45, priority: "high", dueText: "Due today" },
          { title: `Review and finalize ${t.title}`, durationMinutes: 15, priority: "medium", dueText: "Due today" },
        ]);
      }
    } catch (e) {
      setSubtasks([
        { title: `Research & outline ${t.title}`, durationMinutes: 20, priority: "high", dueText: "Due today" },
        { title: `Draft core execution for ${t.title}`, durationMinutes: 45, priority: "high", dueText: "Due today" },
        { title: `Review and finalize ${t.title}`, durationMinutes: 15, priority: "medium", dueText: "Due today" },
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (!task) return null;

  const handleImportAll = () => {
    const formatted = subtasks.map((st) => ({
      title: st.title,
      project: task.project,
      dueText: st.dueText || "Due today",
      durationMinutes: st.durationMinutes || 25,
      priority: st.priority || "medium",
      category: task.category || "General",
    }));
    onAddSubtasks(formatted);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4">
      <div className="glass-panel w-full max-w-lg rounded-3xl border border-purple-500/30 p-6 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-[#ccc3d8] hover:text-white hover:bg-white/10 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-purple-400 text-xs font-bold uppercase tracking-wider mb-1">
          <Wand2 className="w-4 h-4" />
          AI Task Decomposition
        </div>
        <h2 className="text-xl font-bold text-white mb-2">{task.title}</h2>
        <p className="text-xs text-[#ccc3d8] mb-4">
          Gemini has broken down this goal into actionable, sequential focus sprints.
        </p>

        {loading ? (
          <div className="py-12 text-center space-y-3">
            <Sparkles className="w-8 h-8 text-purple-400 animate-spin mx-auto" />
            <p className="text-xs text-[#d2bbff] font-medium">Synthesizing deep work breakdown...</p>
          </div>
        ) : (
          <div className="space-y-3 max-h-[300px] overflow-y-auto no-scrollbar mb-5">
            {subtasks.map((st, idx) => (
              <div
                key={idx}
                className="bg-[#171f33] p-3.5 rounded-xl border border-white/10 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-purple-900/60 text-[#d2bbff] text-[10px] font-bold flex items-center justify-center border border-purple-500/40">
                    {idx + 1}
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-white">{st.title}</p>
                    <span className="text-[10px] text-[#ccc3d8]">{st.dueText}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[10px] bg-purple-950 text-purple-300 px-2 py-0.5 rounded border border-purple-800">
                    {st.durationMinutes}m
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 py-2 rounded-xl border border-white/10 text-xs text-[#ccc3d8] hover:text-white"
          >
            Cancel
          </button>
          <button
            onClick={handleImportAll}
            disabled={loading || subtasks.length === 0}
            className="flex-1 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold shadow disabled:opacity-50 flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Import All Subtasks
          </button>
        </div>
      </div>
    </div>
  );
};
