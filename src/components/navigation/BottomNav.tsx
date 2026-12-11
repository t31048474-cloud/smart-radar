import React from 'react';
import { useRadar } from '../../stores/RadarStore';
import { NavigationTab } from '../../types';
import { 
  Radar, 
  CheckSquare, 
  Map, 
  Users, 
  Camera, 
  Settings,
  Plus
} from 'lucide-react';

export const BottomNav: React.FC = () => {
  const { activeTab, setActiveTab, openCreateTaskModal, t } = useRadar();

  const mobileTabs: { id: NavigationTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'dashboard', label: t('navDashboard'), icon: Radar },
    { id: 'tasks', label: t('navTasks'), icon: CheckSquare },
    { id: 'map', label: t('navMap'), icon: Map },
    { id: 'eye-check', label: t('navEyeCheck'), icon: Camera },
    { id: 'groups', label: t('navGroups'), icon: Users },
  ];

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-slate-950/90 border-t border-slate-800/80 backdrop-blur-xl px-2 py-1.5 flex items-center justify-around">
      {mobileTabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;

        return (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex flex-col items-center justify-center p-2 rounded-xl text-[10px] font-semibold transition-colors ${
              isActive
                ? 'text-emerald-400 font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Icon className={`w-5 h-5 mb-0.5 ${isActive ? 'text-emerald-400 scale-110' : 'text-slate-400'}`} />
            <span>{tab.label}</span>
          </button>
        );
      })}

      {/* Center Floating Plus CTA on Mobile */}
      <button
        onClick={openCreateTaskModal}
        className="w-10 h-10 -mt-5 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center shadow-neon active:scale-95 transition-transform"
        aria-label="Create Task"
      >
        <Plus className="w-5 h-5 font-bold" />
      </button>
    </div>
  );
};
