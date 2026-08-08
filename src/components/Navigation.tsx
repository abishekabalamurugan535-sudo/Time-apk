import React from "react";
import { Timer, CalendarCheck, BarChart3, User, Plus } from "lucide-react";

interface NavigationProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenQuickAdd: () => void;
}

export const Navigation: React.FC<NavigationProps> = ({
  activeTab,
  setActiveTab,
  onOpenQuickAdd,
}) => {
  const navItems = [
    { id: "focus", label: "Focus", icon: Timer },
    { id: "habits", label: "Habits", icon: CalendarCheck },
    { id: "insights", label: "Insights", icon: BarChart3 },
    { id: "profile", label: "Profile", icon: User },
  ];

  return (
    <>
      {/* Desktop Side Navigation Bar (md+) */}
      <nav className="hidden md:flex fixed left-0 top-16 bottom-0 w-20 flex-col items-center py-6 gap-8 border-r border-white/10 bg-[#0b1326]/60 backdrop-blur-md z-40">
        <div className="flex flex-col items-center gap-6 w-full px-2">
          {navItems.slice(0, 2).map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center w-14 h-14 rounded-2xl transition-all duration-200 group relative ${
                  isActive
                    ? "bg-purple-600/30 text-[#d2bbff] border border-purple-500/40 neon-glow"
                    : "text-[#ccc3d8] hover:text-white hover:bg-white/5"
                }`}
                title={item.label}
              >
                <Icon className={`w-6 h-6 transition-transform group-hover:scale-110 ${isActive ? "text-[#d2bbff]" : ""}`} />
                <span className="text-[10px] font-medium mt-1">{item.label}</span>
                {isActive && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-[#d2bbff] rounded-r-full" />
                )}
              </button>
            );
          })}

          {/* Central Quick Add FAB for Desktop */}
          <button
            onClick={onOpenQuickAdd}
            className="flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg hover:brightness-110 transition-all transform hover:scale-105 active:scale-95 neon-glow my-2"
            title="Quick Add Task or Focus Session"
          >
            <Plus className="w-6 h-6" />
          </button>

          {navItems.slice(2).map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center w-14 h-14 rounded-2xl transition-all duration-200 group relative ${
                  isActive
                    ? "bg-purple-600/30 text-[#d2bbff] border border-purple-500/40 neon-glow"
                    : "text-[#ccc3d8] hover:text-white hover:bg-white/5"
                }`}
                title={item.label}
              >
                <Icon className={`w-6 h-6 transition-transform group-hover:scale-110 ${isActive ? "text-[#d2bbff]" : ""}`} />
                <span className="text-[10px] font-medium mt-1">{item.label}</span>
                {isActive && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-[#d2bbff] rounded-r-full" />
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Mobile Bottom Navigation Bar (< md) */}
      <nav className="bg-[#0b1326]/90 backdrop-blur-xl border-t border-white/10 fixed bottom-0 left-0 w-full z-50 flex justify-around items-center h-20 px-4 pb-2 md:hidden">
        {navItems.slice(0, 2).map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center flex-1 py-1 transition-all ${
                isActive ? "text-[#d2bbff] font-semibold" : "text-[#ccc3d8] hover:text-white"
              }`}
            >
              <Icon className="w-6 h-6 mb-1" />
              <span className="text-[11px]">{item.label}</span>
            </button>
          );
        })}

        {/* Central Floating Action Button */}
        <div className="relative -top-5">
          <button
            onClick={onOpenQuickAdd}
            className="flex items-center justify-center w-14 h-14 rounded-full bg-gradient-to-tr from-purple-600 to-indigo-600 text-white neon-glow shadow-xl hover:scale-105 active:scale-95 transition-transform border border-purple-400/30"
            title="Quick Add"
          >
            <Plus className="w-7 h-7" />
          </button>
        </div>

        {navItems.slice(2).map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center flex-1 py-1 transition-all ${
                isActive ? "text-[#d2bbff] font-semibold" : "text-[#ccc3d8] hover:text-white"
              }`}
            >
              <Icon className="w-6 h-6 mb-1" />
              <span className="text-[11px]">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
