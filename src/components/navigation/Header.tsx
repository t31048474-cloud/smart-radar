import React, { useState } from 'react';
import { useRadar } from '../../stores/RadarStore';
import { 
  Bell, 
  Sliders, 
  Volume2, 
  VolumeX, 
  Radar, 
  Search, 
  CheckCircle2, 
  Sparkles, 
  MapPin,
  ChevronDown
} from 'lucide-react';
import { LanguageSelector } from '../ui/LanguageSelector';

export const Header: React.FC = () => {
  const {
    currentUser,
    users,
    setCurrentUser,
    notifications,
    unreadNotifCount,
    isMuted,
    toggleMute,
    toggleSimulator,
    setActiveTab,
    setSearchQuery,
    t,
  } = useRadar();

  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 w-full bg-slate-950/70 border-b border-slate-800/80 backdrop-blur-xl px-4 sm:px-8 py-3 flex items-center justify-between">
      {/* Mobile Brand Logo & Desktop Search */}
      <div className="flex items-center gap-3">
        <div
          onClick={() => setActiveTab('dashboard')}
          className="flex lg:hidden items-center gap-2 cursor-pointer"
        >
          <div className="w-8 h-8 rounded-xl bg-emerald-500 flex items-center justify-center shadow-neon-sm">
            <Radar className="w-5 h-5 text-slate-950" />
          </div>
          <span className="font-bold text-sm text-white font-mono">SMART RADAR</span>
        </div>

        {/* Proximity Live Status Badge */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900/80 border border-slate-800 text-xs text-slate-300">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span className="font-mono text-emerald-400 font-bold">GPS AUTO</span>
          <span className="text-slate-500">•</span>
          <span className="text-slate-400 font-mono">
            {currentUser.coords.lat.toFixed(4)}, {currentUser.coords.lng.toFixed(4)}
          </span>
        </div>
      </div>

      {/* Right Utility Bar: Language Selector, Simulator, Audio, Notifications, User Switcher */}
      <div className="flex items-center gap-2 sm:gap-3">
        <LanguageSelector />
        {/* Simulator Toggle Button */}
        <button
          onClick={() => toggleSimulator()}
          className="px-2.5 py-1.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-emerald-500/50 text-xs font-semibold text-slate-300 hover:text-emerald-400 flex items-center gap-1.5 transition-colors"
          title="Open Location Simulator"
        >
          <Sliders className="w-3.5 h-3.5 text-emerald-400" />
          <span className="hidden md:inline">Simulator</span>
        </button>

        {/* Audio Mute Toggle */}
        <button
          onClick={toggleMute}
          className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-white transition-colors"
          title={isMuted ? 'Unmute radar audio' : 'Mute radar audio'}
        >
          {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
        </button>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            onClick={() => setIsNotifOpen(!isNotifOpen)}
            className="relative p-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-white transition-colors"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadNotifCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 text-slate-950 font-bold text-[9px] flex items-center justify-center shadow-neon-sm">
                {unreadNotifCount}
              </span>
            )}
          </button>

          {/* Notifications Flyout Drawer */}
          {isNotifOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-slate-900/95 border border-slate-800 rounded-2xl shadow-2xl p-4 z-50 backdrop-blur-2xl">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5 mb-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
                  <Bell className="w-3.5 h-3.5 text-emerald-400" /> Signal Inbox
                </h3>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => notificationService.markAllAsRead()}
                    className="text-[10px] text-emerald-400 hover:underline"
                  >
                    Mark read
                  </button>
                  <button
                    onClick={() => notificationService.clearAll()}
                    className="text-[10px] text-slate-400 hover:text-rose-400"
                  >
                    Clear
                  </button>
                </div>
              </div>

              {notifications.length === 0 ? (
                <p className="text-center text-xs text-slate-500 py-6">No signals received yet.</p>
              ) : (
                <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                  {notifications.slice(0, 10).map((n) => (
                    <div
                      key={n.id}
                      onClick={() => notificationService.markAsRead(n.id)}
                      className={`p-2.5 rounded-xl border text-xs cursor-pointer transition-all ${
                        !n.read
                          ? 'bg-slate-950 border-emerald-500/40'
                          : 'bg-slate-950/40 border-slate-800/80 opacity-75'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-1">
                        <h4 className="font-bold text-white leading-snug">{n.title}</h4>
                        <span className="text-[9px] font-mono text-slate-500 shrink-0">
                          {n.createdAt}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">{n.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* User Account Switcher Dropdown */}
        <div className="relative">
          <button
            onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            className="flex items-center gap-2 p-1.5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-slate-700 transition-colors"
          >
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-6 h-6 rounded-full object-cover border border-slate-700"
            />
            <span className="hidden sm:inline text-xs font-bold text-white">
              {currentUser.name.split(' ')[0]}
            </span>
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </button>

          {isUserMenuOpen && (
            <div className="absolute right-0 mt-2 w-52 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-2 z-50">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 py-1">
                Switch Demo Profile
              </p>
              {users.map((u) => (
                <button
                  key={u.id}
                  onClick={() => {
                    setCurrentUser(u.id);
                    setIsUserMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between p-2 rounded-xl text-xs text-left transition-colors ${
                    currentUser.id === u.id
                      ? 'bg-emerald-500/20 text-emerald-300 font-bold'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <img src={u.avatar} alt="" className="w-5 h-5 rounded-full object-cover" />
                    <span>{u.name}</span>
                  </div>
                  {currentUser.id === u.id && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
