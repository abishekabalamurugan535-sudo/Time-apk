import React from "react";
import { Settings, Sparkles, Volume2, VolumeX, Flame } from "lucide-react";
import { UserSettings } from "../types";
import { SoundType } from "../utils/audioSynth";

interface TopAppBarProps {
  settings: UserSettings;
  activeTab: string;
  isTimerRunning: boolean;
  activeSound: SoundType;
  onToggleSound: () => void;
  onOpenSettings: () => void;
  streakDays: number;
}

export const TopAppBar: React.FC<TopAppBarProps> = ({
  settings,
  isTimerRunning,
  activeSound,
  onToggleSound,
  onOpenSettings,
  streakDays,
}) => {
  return (
    <header className="bg-[#0b1326]/80 backdrop-blur-xl border-b border-white/10 fixed top-0 left-0 w-full flex justify-between items-center px-4 md:px-8 h-16 z-50">
      {/* Left: User Avatar & Status */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenSettings}
          className="flex items-center gap-2 hover:opacity-80 transition-opacity group focus:outline-none"
          title="User Profile & Settings"
        >
          <img
            src={settings.userAvatar}
            alt={settings.userName}
            className="w-9 h-9 rounded-full object-cover border border-white/20 group-hover:border-primary transition-colors"
          />
          <div className="hidden sm:flex flex-col text-left">
            <span className="text-xs font-semibold text-white leading-none">
              {settings.userName}
            </span>
            <span className="text-[10px] text-[#ccc3d8] leading-tight">
              {settings.userRole}
            </span>
          </div>
        </button>

        {/* Streak Badge */}
        <div className="flex items-center gap-1 bg-[#171f33] border border-white/10 px-2.5 py-1 rounded-full text-xs font-medium text-[#d2bbff]">
          <Flame className="w-3.5 h-3.5 text-amber-400 fill-amber-400 animate-pulse" />
          <span>{streakDays}d streak</span>
        </div>
      </div>

      {/* Center: Brand Title & Timer State */}
      <div className="flex items-center gap-2">
        <h1 className="text-xl md:text-2xl font-bold tracking-tight text-[#d2bbff] flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-purple-400 animate-spin-slow" />
          <span className="gradient-text font-semibold">Flow State</span>
        </h1>
        {isTimerRunning && (
          <span className="hidden md:inline-flex items-center gap-1.5 bg-purple-900/40 border border-purple-500/40 text-[#d2bbff] text-xs px-2.5 py-0.5 rounded-full animate-pulse">
            <span className="w-2 h-2 rounded-full bg-purple-400"></span>
            Deep Work Active
          </span>
        )}
      </div>

      {/* Right: Quick Controls & Settings */}
      <div className="flex items-center gap-2">
        <button
          onClick={onToggleSound}
          className={`p-2 rounded-full border transition-all active:scale-95 flex items-center gap-1.5 text-xs font-medium ${
            activeSound !== "none"
              ? "bg-purple-600/30 text-purple-200 border-purple-500/50"
              : "bg-[#171f33] text-[#ccc3d8] border-white/10 hover:border-white/20"
          }`}
          title="Toggle Ambient Focus Sound"
        >
          {activeSound !== "none" ? (
            <>
              <Volume2 className="w-4 h-4 text-purple-300 animate-pulse" />
              <span className="hidden sm:inline capitalize">{activeSound.replace("_", " ")}</span>
            </>
          ) : (
            <>
              <VolumeX className="w-4 h-4" />
              <span className="hidden sm:inline">Ambient Off</span>
            </>
          )}
        </button>

        <button
          onClick={onOpenSettings}
          className="p-2 rounded-full text-[#ccc3d8] hover:text-white hover:bg-[#171f33] border border-transparent hover:border-white/10 transition-all active:scale-95"
          title="Dashboard Settings"
        >
          <Settings className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
};
