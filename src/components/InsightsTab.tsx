import React, { useState } from "react";
import { Sparkles, Brain, Clock, Send, Bot, User, CheckCircle2, RefreshCw } from "lucide-react";
import { ProductivityStats, FocusSession, AIInsight } from "../types";

interface InsightsTabProps {
  stats: ProductivityStats;
  focusHistory: FocusSession[];
  insight: AIInsight;
  onRefreshInsight: () => void;
}

export const InsightsTab: React.FC<InsightsTabProps> = ({
  stats,
  focusHistory,
  insight,
  onRefreshInsight,
}) => {
  const [messages, setMessages] = useState<{ role: "user" | "assistant"; content: string }[]>([
    {
      role: "assistant",
      content:
        "Hello! I am Flow AI, your focus & productivity strategist. Ask me anything about optimizing your deep work sessions, managing cognitive load, or setting up time blocks!",
    },
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [loadingCoach, setLoadingCoach] = useState(false);

  const handleSendCoach = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || loadingCoach) return;

    const userText = inputMessage.trim();
    setMessages((prev) => [...prev, { role: "user", content: userText }]);
    setInputMessage("");
    setLoadingCoach(true);

    try {
      const res = await fetch("/api/ai/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userText, stats }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.reply || "For optimal focus, schedule your hardest task first thing in the morning when willpower is highest.",
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "To stay in peak flow state, try breaking down large tasks into 25-minute sprints with 5-minute restorative breaks.",
        },
      ]);
    } finally {
      setLoadingCoach(false);
    }
  };

  return (
    <main className="pt-20 px-4 md:px-8 max-w-7xl mx-auto space-y-6 min-h-[calc(100vh-80px)] pb-24 md:pb-8">
      {/* Header Banner */}
      <div className="glass-panel rounded-2xl p-6 border border-white/10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            Productivity Analytics & AI Coach
            <Sparkles className="w-5 h-5 text-purple-400" />
          </h2>
          <p className="text-xs text-[#ccc3d8] mt-1">
            Real-time biometric & behavioral focus insights powered by Gemini.
          </p>
        </div>

        <button
          onClick={onRefreshInsight}
          className="bg-[#171f33] text-[#d2bbff] hover:text-white font-medium text-xs px-4 py-2.5 rounded-xl border border-white/10 hover:border-purple-500/40 flex items-center gap-2 transition-all"
        >
          <RefreshCw className="w-4 h-4" />
          Re-Analyze Flow Data
        </button>
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Column: Metrics & Breakdown */}
        <div className="space-y-6">
          {/* Daily AI Insight Banner */}
          <div className="glass-panel p-6 rounded-2xl border border-purple-500/30 bg-purple-950/20 relative overflow-hidden">
            <div className="flex items-center gap-2 text-amber-300 text-xs font-bold uppercase tracking-wider mb-2">
              <Brain className="w-4 h-4 text-purple-400" />
              Strategic Insight
            </div>
            <h3 className="text-lg font-bold text-white mb-1">{insight.title}</h3>
            <div className="text-2xl font-extrabold text-[#d2bbff] my-2">{insight.metric}</div>
            <p className="text-xs text-[#ccc3d8] leading-relaxed">{insight.detail}</p>
          </div>

          {/* Deep Work Stats */}
          <div className="glass-panel p-5 rounded-2xl border border-white/10 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              Focus Time Distribution
            </h3>

            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-white font-medium">Deep Work Sprints</span>
                  <span className="text-[#d2bbff]">135 mins (75%)</span>
                </div>
                <div className="w-full bg-[#131b2e] h-2.5 rounded-full overflow-hidden">
                  <div className="bg-purple-500 h-full rounded-full" style={{ width: "75%" }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-white font-medium">Rest & Recovery</span>
                  <span className="text-teal-300">45 mins (25%)</span>
                </div>
                <div className="w-full bg-[#131b2e] h-2.5 rounded-full overflow-hidden">
                  <div className="bg-teal-400 h-full rounded-full" style={{ width: "25%" }} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Middle Column: Interactive AI Coach Chatbot */}
        <div className="md:col-span-2 glass-panel rounded-2xl border border-white/10 flex flex-col h-[520px]">
          <div className="p-4 border-b border-white/10 flex items-center justify-between bg-[#131b2e]/60 rounded-t-2xl">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-purple-600/30 border border-purple-400/40 flex items-center justify-center text-[#d2bbff]">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Flow AI Focus Assistant</h3>
                <span className="text-[10px] text-teal-300 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-ping" />
                  Gemini Powered • Online
                </span>
              </div>
            </div>
          </div>

          {/* Chat Messages */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3 no-scrollbar">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex gap-3 ${
                  m.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {m.role === "assistant" && (
                  <div className="w-7 h-7 rounded-full bg-purple-900/50 border border-purple-500/40 flex items-center justify-center text-purple-300 flex-shrink-0 mt-0.5">
                    <Bot className="w-4 h-4" />
                  </div>
                )}
                <div
                  className={`max-w-[80%] p-3 rounded-2xl text-xs leading-relaxed ${
                    m.role === "user"
                      ? "bg-purple-600 text-white rounded-br-none"
                      : "bg-[#171f33] text-[#dae2fd] border border-white/10 rounded-bl-none"
                  }`}
                >
                  {m.content}
                </div>
                {m.role === "user" && (
                  <div className="w-7 h-7 rounded-full bg-indigo-600/50 border border-indigo-400/40 flex items-center justify-center text-white flex-shrink-0 mt-0.5">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            ))}
            {loadingCoach && (
              <div className="flex items-center gap-2 text-xs text-[#ccc3d8]">
                <Bot className="w-4 h-4 animate-spin text-purple-400" />
                Flow AI is analyzing your focus patterns...
              </div>
            )}
          </div>

          {/* Quick Prompts */}
          <div className="px-4 py-2 border-t border-white/5 flex gap-2 overflow-x-auto no-scrollbar">
            <button
              onClick={() => setInputMessage("How can I avoid the 2 PM energy dip?")}
              className="text-[10px] bg-[#171f33] hover:bg-purple-900/40 text-[#d2bbff] px-2.5 py-1 rounded-full border border-white/10 whitespace-nowrap"
            >
              ⚡ How to fix 2PM slump?
            </button>
            <button
              onClick={() => setInputMessage("Give me a 5-minute wind down routine.")}
              className="text-[10px] bg-[#171f33] hover:bg-purple-900/40 text-[#d2bbff] px-2.5 py-1 rounded-full border border-white/10 whitespace-nowrap"
            >
              🧘 5-min wind down routine
            </button>
            <button
              onClick={() => setInputMessage("What is the 52/17 focus rule?")}
              className="text-[10px] bg-[#171f33] hover:bg-purple-900/40 text-[#d2bbff] px-2.5 py-1 rounded-full border border-white/10 whitespace-nowrap"
            >
              ⏱️ Explain 52/17 rule
            </button>
          </div>

          {/* Chat Input */}
          <form onSubmit={handleSendCoach} className="p-3 border-t border-white/10 flex gap-2">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Ask Flow AI for focus advice or goal decomposition..."
              className="flex-1 bg-[#131b2e] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
            />
            <button
              type="submit"
              disabled={loadingCoach || !inputMessage.trim()}
              className="bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white p-2.5 rounded-xl transition-all"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>

      {/* Focus Session Logs */}
      <div className="glass-panel p-6 rounded-2xl border border-white/10">
        <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
          <Clock className="w-5 h-5 text-purple-400" />
          Recent Completed Sessions
        </h3>

        <div className="space-y-3">
          {focusHistory.length === 0 ? (
            <p className="text-xs text-[#ccc3d8] italic">No completed sessions logged yet today.</p>
          ) : (
            focusHistory.map((sess) => (
              <div
                key={sess.id}
                className="bg-[#171f33]/60 p-4 rounded-xl border border-white/5 flex items-center justify-between"
              >
                <div>
                  <h4 className="text-sm font-semibold text-white">{sess.title}</h4>
                  <div className="flex items-center gap-2 text-xs text-[#ccc3d8] mt-0.5">
                    <span className="text-[#d2bbff]">{sess.project}</span>
                    <span>•</span>
                    <span>{sess.completedAt}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex gap-1">
                    {sess.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-[10px] bg-purple-950 text-purple-300 px-2 py-0.5 rounded border border-purple-800/50"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <span className="text-xs font-bold text-teal-300 bg-teal-950/60 px-3 py-1 rounded-full border border-teal-800/50">
                    +{sess.durationMinutes}m
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </main>
  );
};
