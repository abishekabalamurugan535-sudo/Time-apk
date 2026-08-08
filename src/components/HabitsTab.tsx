import React, { useState } from "react";
import { Plus, Check, Flame, Trophy, Award, Calendar, Trash2 } from "lucide-react";
import confetti from "canvas-confetti";
import { Habit } from "../types";

interface HabitsTabProps {
  habits: Habit[];
  onToggleHabit: (id: string) => void;
  onAddHabit: (habit: Omit<Habit, "id" | "streak" | "completedToday" | "completedDates">) => void;
  onDeleteHabit: (id: string) => void;
}

export const HabitsTab: React.FC<HabitsTabProps> = ({
  habits,
  onToggleHabit,
  onAddHabit,
  onDeleteHabit,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("Focus");
  const [targetDays, setTargetDays] = useState(5);
  const [selectedCategory, setSelectedCategory] = useState("All");

  const daysOfWeek = ["M", "T", "W", "T", "F", "S", "S"];

  const handleToggle = (id: string) => {
    onToggleHabit(id);
    const habit = habits.find((h) => h.id === id);
    if (habit && !habit.completedToday) {
      confetti({
        particleCount: 60,
        spread: 80,
        origin: { y: 0.6 },
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddHabit({
      title: newTitle.trim(),
      category: newCategory,
      targetDaysPerWeek: targetDays,
      color: "#d2bbff",
    });
    setNewTitle("");
    setShowAddForm(false);
  };

  const categories = ["All", "Focus", "Mindset", "Wellness"];

  const filteredHabits = habits.filter((h) => {
    if (selectedCategory === "All") return true;
    return h.category.toLowerCase() === selectedCategory.toLowerCase();
  });

  const totalStreak = habits.reduce((acc, h) => acc + h.streak, 0);
  const completedTodayCount = habits.filter((h) => h.completedToday).length;

  return (
    <main className="pt-20 px-4 md:px-8 max-w-7xl mx-auto space-y-6 min-h-[calc(100vh-80px)] pb-24 md:pb-8">
      {/* Header Banner */}
      <div className="glass-panel rounded-2xl p-6 border border-white/10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            Habit Consistency Engine
            <span className="text-xs bg-purple-900/40 text-[#d2bbff] border border-purple-500/30 px-2.5 py-0.5 rounded-full">
              {completedTodayCount}/{habits.length} Done Today
            </span>
          </h2>
          <p className="text-xs text-[#ccc3d8] mt-1">
            Build bulletproof routines and lock in deep work habits every single day.
          </p>
        </div>

        <button
          onClick={() => setShowAddForm(true)}
          className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-medium text-xs px-4 py-2.5 rounded-xl border border-purple-400/30 shadow hover:brightness-110 flex items-center gap-1.5 transition-all"
        >
          <Plus className="w-4 h-4" />
          Create Habit
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-panel p-4 rounded-xl border border-white/10 flex items-center gap-3">
          <div className="p-3 rounded-xl bg-amber-500/20 text-amber-400">
            <Flame className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="text-2xl font-bold text-white">{totalStreak} Days</div>
            <div className="text-xs text-[#ccc3d8]">Combined Streak Volume</div>
          </div>
        </div>

        <div className="glass-panel p-4 rounded-xl border border-white/10 flex items-center gap-3">
          <div className="p-3 rounded-xl bg-teal-500/20 text-teal-300">
            <Trophy className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-white">
              {habits.length > 0 ? Math.round((completedTodayCount / habits.length) * 100) : 0}%
            </div>
            <div className="text-xs text-[#ccc3d8]">Today's Rate</div>
          </div>
        </div>

        <div className="glass-panel p-4 rounded-xl border border-white/10 flex items-center gap-3">
          <div className="p-3 rounded-xl bg-purple-500/20 text-[#d2bbff]">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-white">Flow Mastery</div>
            <div className="text-xs text-[#ccc3d8]">Tier 2 Discipline</div>
          </div>
        </div>
      </div>

      {/* Category Pills Filter */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all border ${
              selectedCategory === cat
                ? "bg-purple-600/40 text-white border-purple-400/50 shadow"
                : "bg-[#171f33] text-[#ccc3d8] border-white/5 hover:border-white/20"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Add Habit Inline Form */}
      {showAddForm && (
        <form onSubmit={handleSubmit} className="glass-panel p-5 rounded-2xl border border-purple-500/30 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#d2bbff]" />
            New Routine / Habit
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs text-[#ccc3d8] block mb-1">Habit Name</label>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. 20min Morning Meditation"
                className="w-full bg-[#131b2e] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
                required
              />
            </div>
            <div>
              <label className="text-xs text-[#ccc3d8] block mb-1">Category</label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="w-full bg-[#131b2e] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
              >
                <option value="Focus">Focus</option>
                <option value="Mindset">Mindset</option>
                <option value="Wellness">Wellness</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-[#ccc3d8] block mb-1">Target Days/Week ({targetDays})</label>
              <input
                type="range"
                min="1"
                max="7"
                value={targetDays}
                onChange={(e) => setTargetDays(Number(e.target.value))}
                className="w-full accent-purple-500 mt-2"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3 py-1.5 rounded-xl border border-white/10 text-xs text-[#ccc3d8] hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-xl bg-purple-600 text-white text-xs font-semibold hover:bg-purple-500 shadow"
            >
              Save Habit
            </button>
          </div>
        </form>
      )}

      {/* Habit Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredHabits.map((habit) => (
          <div
            key={habit.id}
            className={`glass-panel p-5 rounded-2xl border transition-all ${
              habit.completedToday
                ? "border-teal-500/40 bg-[#122238]/60"
                : "border-white/10 hover:border-white/20"
            }`}
          >
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-purple-950 text-purple-300 px-2 py-0.5 rounded border border-purple-800/60">
                  {habit.category}
                </span>
                <h3 className="text-base font-semibold text-white mt-1">{habit.title}</h3>
                <p className="text-xs text-[#ccc3d8] mt-0.5">
                  Goal: {habit.targetDaysPerWeek} days/week
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => handleToggle(habit.id)}
                  className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all ${
                    habit.completedToday
                      ? "bg-teal-500 border-teal-400 text-white shadow-lg scale-105"
                      : "border-white/30 text-[#ccc3d8] hover:border-purple-400 hover:text-white"
                  }`}
                  title={habit.completedToday ? "Done today!" : "Mark completed for today"}
                >
                  <Check className="w-5 h-5" />
                </button>

                <button
                  onClick={() => onDeleteHabit(habit.id)}
                  className="p-2 text-slate-500 hover:text-red-400 transition-colors"
                  title="Delete Habit"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Streak & Weekly Progress */}
            <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs text-amber-300 font-medium">
                <Flame className="w-4 h-4 fill-amber-300 animate-pulse" />
                <span>{habit.streak} day streak</span>
              </div>

              {/* Weekly Tracker Dots */}
              <div className="flex items-center gap-1.5">
                {daysOfWeek.map((day, idx) => {
                  const isDone = idx === 6 ? habit.completedToday : idx < habit.streak % 7;
                  return (
                    <div
                      key={idx}
                      className={`w-6 h-6 rounded-lg text-[10px] font-bold flex items-center justify-center transition-all ${
                        isDone
                          ? "bg-purple-600 text-white shadow"
                          : "bg-[#131b2e] text-[#ccc3d8] border border-white/5"
                      }`}
                      title={`${day}: ${isDone ? "Completed" : "Not done"}`}
                    >
                      {day}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
};
