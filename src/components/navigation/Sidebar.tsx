import React from 'react';
import { useRadar } from '../../stores/RadarStore';
import { NavigationTab } from '../../types';
import { 
  Radar, 
  CheckSquare, 
  Map, 
  Users, 
  Calendar, 
  Activity, 
  Camera, 
  Crown, 
  Settings, 
  Sliders,
  Plus
} from 'lucide-react';
import { Button } from '../ui/Button';

export const Sidebar: React.FC = () => {
  const { 
    activeTab, 
    setActiveTab, 
    stats, 
    currentUser, 
    currentPlanId, 
    openCreateTaskModal,
    toggleSimulator,
    t
  } = useRadar();

  const navigationItems: { id: NavigationTab; label: string; icon: React.ComponentType<{ className?: string }>; badge?: string | number }[] = [
    { id: 'dashboard', label: t('navDashboard'), icon: Radar },
    { id: 'tasks', label: t('navTasks'), icon: CheckSquare, badge: stats.totalTasks },
    { id: 'map', label: t('navMap'), icon: Map },
    { id: 'handoff' as unknown as NavigationTab, label: t('navHandoff'), icon: Users, badge: 'Auto' },
    { id: 'groups', label: t('navGroups'), icon: Users },
    { id: 'calendar', label: t('navCalendar'), icon: Calendar },
    { id: 'activity', label: t('navActivity'), icon: Activity },
    { id: 'eye-check', label: t('navEyeCheck'), icon: Camera },
    { id: 'subscription', label: t('navSubscription'), icon: Crown, badge: currentPlanId.toUpperCase() },
    { id: 'settings', label: t('navSettings'), icon: Settings },
  ];

  return (
    <aside className="hidden lg:flex flex-col justify-between w-64 h-screen sticky top-0 bg-slate-950/80 border-r border-slate-800/80 p-4 select-none backdrop-blur-xl z-30">
      {/* Brand Header */}
      <div className="space-y-6">
        <div className="flex items-center gap-3 px-2">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center shadow-neon">
            <Radar className="w-6 h-6 text-slate-950 animate-pulse" />
          </div>
          <div>
            <h1 className="font-extrabold text-lg text-white tracking-wider font-mono">
              SMART RADAR
            </h1>
            <span className="text-[10px] text-emerald-400 font-mono font-semibold tracking-widest block -mt-1">
              PROXIMITY AI v2.4
            </span>
          </div>
        </div>

        {/* Quick Action Button */}
        <Button
          variant="neon"
          size="md"
          className="w-full justify-center shadow-neon-sm"
          onClick={openCreateTaskModal}
        >
          <Plus className="w-4 h-4" /> Create Task
        </Button>

        {/* Navigation List */}
        <nav className="space-y-1">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            // Handle handoff tab target
            const targetTab = item.id === ('handoff' as unknown) ? ('groups' as NavigationTab) : item.id;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-slate-900 text-emerald-400 border border-slate-700/80 shadow-sm font-bold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/40'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>

                {item.badge !== undefined && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                      isActive
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Sidebar Footer: Simulator & User Profile */}
      <div className="pt-4 border-t border-slate-800/80 space-y-3">
        <button
          onClick={() => toggleSimulator()}
          className="w-full py-2 px-3 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-emerald-500/50 text-xs font-semibold text-slate-300 hover:text-emerald-300 flex items-center justify-between transition-colors"
        >
          <div className="flex items-center gap-2">
            <Sliders className="w-3.5 h-3.5 text-emerald-400" />
            <span>Geo Simulator</span>
          </div>
          <span className="text-[10px] font-mono text-emerald-400">Armed</span>
        </button>

        {/* User Mini Card */}
        <div
          onClick={() => setActiveTab('settings')}
          className="flex items-center gap-3 p-2 rounded-2xl bg-slate-900/40 hover:bg-slate-900/80 border border-slate-800/60 cursor-pointer transition-colors"
        >
          <img
            src={currentUser.avatar}
            alt={currentUser.name}
            className="w-9 h-9 rounded-full object-cover border border-slate-700"
          />
          <div className="truncate">
            <p className="text-xs font-bold text-white truncate">{currentUser.name}</p>
            <p className="text-[10px] text-emerald-400 font-mono">
              ● Online • {currentUser.role}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
};
