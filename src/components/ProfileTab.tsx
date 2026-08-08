import React from "react";
import { User, Sliders, Volume2, RotateCcw, Save, ShieldCheck } from "lucide-react";
import { UserSettings } from "../types";
import { SoundType } from "../utils/audioSynth";

interface ProfileTabProps {
  settings: UserSettings;
  onUpdateSettings: (updated: Partial<UserSettings>) => void;
  onResetData: () => void;
  activeSound: SoundType;
  onChangeSound: (type: SoundType) => void;
}

export const ProfileTab: React.FC<ProfileTabProps> = ({
  settings,
  onUpdateSettings,
  onResetData,
  activeSound,
  onChangeSound,
}) => {
  return (
    <main className="pt-20 px-4 md:px-8 max-w-4xl mx-auto space-y-6 min-h-[calc(100vh-80px)] pb-24 md:pb-8">
      {/* User Header Profile */}
      <div className="glass-panel p-6 rounded-2xl border border-white/10 flex flex-col sm:flex-row items-center gap-5">
        <img
          src={settings.userAvatar}
          alt={settings.userName}
          className="w-20 h-20 rounded-full object-cover border-2 border-purple-500/50 shadow-xl"
        />
        <div className="flex-1 text-center sm:text-left">
          <h2 className="text-2xl font-bold text-white">{settings.userName}</h2>
          <p className="text-xs text-[#d2bbff] font-medium">{settings.userRole}</p>
          <div className="flex flex-wrap gap-2 justify-center sm:justify-start mt-3">
            <span className="text-[10px] bg-purple-950 text-purple-300 px-2.5 py-1 rounded-full border border-purple-800">
              Goal: {settings.dailyGoalMinutes / 60}h Focus Daily
            </span>
            <span className="text-[10px] bg-teal-950 text-teal-300 px-2.5 py-1 rounded-full border border-teal-800">
              Flow State Level 4
            </span>
          </div>
        </div>
      </div>

      {/* Timer & Session Settings */}
      <div className="glass-panel p-6 rounded-2xl border border-white/10 space-y-6">
        <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-white/10 pb-3">
          <Sliders className="w-5 h-5 text-purple-400" />
          Focus & Pomodoro Durations
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="text-xs text-[#ccc3d8] block mb-1">
              Focus Duration: <span className="text-white font-bold">{settings.workDurationMinutes}m</span>
            </label>
            <input
              type="range"
              min="15"
              max="90"
              step="5"
              value={settings.workDurationMinutes}
              onChange={(e) =>
                onUpdateSettings({ workDurationMinutes: Number(e.target.value) })
              }
              className="w-full accent-purple-500"
            />
          </div>

          <div>
            <label className="text-xs text-[#ccc3d8] block mb-1">
              Short Break: <span className="text-white font-bold">{settings.shortBreakMinutes}m</span>
            </label>
            <input
              type="range"
              min="3"
              max="20"
              step="1"
              value={settings.shortBreakMinutes}
              onChange={(e) =>
                onUpdateSettings({ shortBreakMinutes: Number(e.target.value) })
              }
              className="w-full accent-teal-400"
            />
          </div>

          <div>
            <label className="text-xs text-[#ccc3d8] block mb-1">
              Long Break: <span className="text-white font-bold">{settings.longBreakMinutes}m</span>
            </label>
            <input
              type="range"
              min="10"
              max="45"
              step="5"
              value={settings.longBreakMinutes}
              onChange={(e) =>
                onUpdateSettings({ longBreakMinutes: Number(e.target.value) })
              }
              className="w-full accent-indigo-400"
            />
          </div>
        </div>

        {/* Auto start breaks */}
        <div className="flex items-center justify-between pt-2">
          <div>
            <span className="text-sm font-semibold text-white">Auto-start Breaks</span>
            <p className="text-xs text-[#ccc3d8]">Automatically start break timer when focus session finishes.</p>
          </div>
          <input
            type="checkbox"
            checked={settings.autoStartBreaks}
            onChange={(e) => onUpdateSettings({ autoStartBreaks: e.target.checked })}
            className="w-5 h-5 accent-purple-600 rounded cursor-pointer"
          />
        </div>
      </div>

      {/* Ambient Sound Preferences */}
      <div className="glass-panel p-6 rounded-2xl border border-white/10 space-y-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-white/10 pb-3">
          <Volume2 className="w-5 h-5 text-purple-400" />
          Ambient Audio Generator
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {[
            { id: "none", label: "Mute" },
            { id: "white_noise", label: "White Noise" },
            { id: "rain", label: "Gentle Rain" },
            { id: "waves", label: "Ocean Waves" },
            { id: "binaural", label: "Alpha Binaural (10Hz)" },
            { id: "synth", label: "Warm Synth Pad" },
          ].map((snd) => (
            <button
              key={snd.id}
              onClick={() => onChangeSound(snd.id as SoundType)}
              className={`p-3 rounded-xl border text-xs font-semibold text-left transition-all ${
                activeSound === snd.id
                  ? "bg-purple-600/40 border-purple-400 text-white shadow"
                  : "bg-[#171f33] border-white/5 text-[#ccc3d8] hover:border-white/20"
              }`}
            >
              {snd.label}
            </button>
          ))}
        </div>
      </div>

      {/* Account Profile Details */}
      <div className="glass-panel p-6 rounded-2xl border border-white/10 space-y-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-white/10 pb-3">
          <User className="w-5 h-5 text-purple-400" />
          User Profile Information
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-[#ccc3d8] block mb-1">Display Name</label>
            <input
              type="text"
              value={settings.userName}
              onChange={(e) => onUpdateSettings({ userName: e.target.value })}
              className="w-full bg-[#131b2e] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
            />
          </div>

          <div>
            <label className="text-xs text-[#ccc3d8] block mb-1">Role / Subtitle</label>
            <input
              type="text"
              value={settings.userRole}
              onChange={(e) => onUpdateSettings({ userRole: e.target.value })}
              className="w-full bg-[#131b2e] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
            />
          </div>
        </div>
      </div>

      {/* Danger Zone / Reset Data */}
      <div className="glass-panel p-6 rounded-2xl border border-red-500/20 bg-red-950/10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h4 className="text-sm font-bold text-red-300 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" />
            Reset Local Storage
          </h4>
          <p className="text-xs text-red-200/70 mt-0.5">
            Restore initial seed priorities, habits, and focus metrics.
          </p>
        </div>

        <button
          onClick={onResetData}
          className="bg-red-900/40 text-red-300 border border-red-500/30 hover:bg-red-900/70 text-xs px-4 py-2 rounded-xl transition-colors flex items-center gap-1.5"
        >
          <RotateCcw className="w-4 h-4" />
          Reset Dashboard Data
        </button>
      </div>
    </main>
  );
};
