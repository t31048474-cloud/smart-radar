import React, { useState } from 'react';
import { useRadar } from '../../stores/RadarStore';
import { 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight, 
  Clock, 
  MapPin, 
  Plus,
  CheckCircle2,
  Repeat
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { PriorityBadge } from '../../components/ui/Badge';

export const CalendarScreen: React.FC = () => {
  const { tasks, openCreateTaskModal } = useRadar();
  const [viewMode, setViewMode] = useState<'day' | 'week' | 'month'>('week');

  // Days of current week for interactive schedule
  const weekDays = [
    { day: 'Mon', date: '17', isToday: false },
    { day: 'Tue', date: '18', isToday: false },
    { day: 'Wed', date: '19', isToday: true },
    { day: 'Thu', date: '20', isToday: false },
    { day: 'Fri', date: '21', isToday: false },
    { day: 'Sat', date: '22', isToday: false },
    { day: 'Sun', date: '23', isToday: false },
  ];

  const timeSlots = [
    '08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00'
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Calendar Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <CalendarIcon className="w-6 h-6 text-emerald-400" />
            Schedule & Geofence Planner
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Coordinate location-bound tasks across daily, weekly, and monthly horizons.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* View switcher */}
          <div className="flex items-center bg-slate-900 border border-slate-800 rounded-xl p-1">
            {(['day', 'week', 'month'] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={`px-3 py-1 text-xs font-semibold rounded-lg capitalize transition-colors ${
                  viewMode === mode
                    ? 'bg-slate-800 text-emerald-400 shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          <Button variant="neon" size="sm" onClick={openCreateTaskModal}>
            <Plus className="w-4 h-4" /> Add Task
          </Button>
        </div>
      </div>

      {/* Week Navigator */}
      <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-2xl flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-sm font-bold text-white">August 2026</span>
          <button className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto">
          {weekDays.map((d) => (
            <div
              key={d.day}
              className={`px-3 py-2 rounded-xl text-center min-w-[50px] transition-all ${
                d.isToday
                  ? 'bg-emerald-500 text-slate-950 font-bold shadow-neon-sm'
                  : 'bg-slate-950/40 border border-slate-800/80 text-slate-300'
              }`}
            >
              <span className="block text-[10px] uppercase">{d.day}</span>
              <span className="block text-sm font-extrabold">{d.date}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Time Slot Timeline Schedule */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-5 space-y-4">
        <div className="space-y-3">
          {tasks.map((task, idx) => {
            const timeSlot = timeSlots[idx % timeSlots.length];
            return (
              <div
                key={task.id}
                className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-slate-700 transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-mono text-emerald-400 font-bold shrink-0">
                    {timeSlot}
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      {task.title}
                      {task.repeat !== 'NONE' && (
                        <span className="text-[10px] text-purple-300 flex items-center gap-1">
                          <Repeat className="w-3 h-3" /> {task.repeat}
                        </span>
                      )}
                    </h3>
                    <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5 font-mono">
                      <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                      {task.locationName} ({task.radius}m perimeter)
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <PriorityBadge priority={task.priority} />
                  <span className="text-xs text-slate-400">{task.deadline || 'Today'}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
