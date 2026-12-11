import React, { useState } from 'react';
import { useRadar } from '../../stores/RadarStore';
import { 
  Activity, 
  MapPin, 
  CheckCircle2, 
  Users, 
  Camera, 
  Clock, 
  Sparkles, 
  Filter 
} from 'lucide-react';
import { ActivityLog } from '../../types';

export const ActivityTimelineScreen: React.FC = () => {
  const { activities } = useRadar();
  const [filterType, setFilterType] = useState<string>('ALL');

  const filteredActivities = activities.filter((act) => {
    if (filterType === 'ALL') return true;
    return act.type === filterType;
  });

  const getEventIcon = (type: ActivityLog['type']) => {
    switch (type) {
      case 'GEOFENCE_ENTER':
        return <MapPin className="w-4 h-4 text-emerald-400" />;
      case 'TASK_COMPLETED':
        return <CheckCircle2 className="w-4 h-4 text-emerald-400" />;
      case 'HANDOFF':
        return <Users className="w-4 h-4 text-purple-400" />;
      case 'EYE_CHECK':
        return <Camera className="w-4 h-4 text-sky-400" />;
      case 'TASK_CREATED':
        return <Sparkles className="w-4 h-4 text-amber-400" />;
      default:
        return <Activity className="w-4 h-4 text-slate-400" />;
    }
  };

  const getEventBadge = (type: ActivityLog['type']) => {
    switch (type) {
      case 'GEOFENCE_ENTER':
        return 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30';
      case 'TASK_COMPLETED':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40 shadow-neon-sm';
      case 'HANDOFF':
        return 'bg-purple-500/10 text-purple-300 border-purple-500/30';
      case 'EYE_CHECK':
        return 'bg-sky-500/10 text-sky-300 border-sky-500/30';
      case 'TASK_CREATED':
        return 'bg-amber-500/10 text-amber-300 border-amber-500/30';
      default:
        return 'bg-slate-800 text-slate-300';
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Activity className="w-6 h-6 text-emerald-400" />
            Live Geospatial Activity Stream
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Audit trail of proximity triggers, geofence crossings, handoffs, and verifications.
          </p>
        </div>

        {/* Filter Toolbar */}
        <div className="flex items-center gap-1.5 overflow-x-auto bg-slate-900 border border-slate-800 p-1 rounded-xl">
          {[
            { id: 'ALL', label: 'All' },
            { id: 'GEOFENCE_ENTER', label: '📍 Geofences' },
            { id: 'HANDOFF', label: '👥 Handoffs' },
            { id: 'EYE_CHECK', label: '📷 Eye-Checks' },
            { id: 'TASK_COMPLETED', label: '✓ Completions' },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setFilterType(f.id)}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                filterType === f.id
                  ? 'bg-slate-800 text-emerald-400 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Timeline Stream */}
      <div className="p-6 bg-slate-900/60 border border-slate-800 rounded-3xl backdrop-blur-md">
        {filteredActivities.length === 0 ? (
          <p className="text-center text-xs text-slate-400 py-8">No activity logs recorded yet.</p>
        ) : (
          <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-800">
            {filteredActivities.map((act) => (
              <div key={act.id} className="relative group">
                {/* Timeline Dot */}
                <div className="absolute -left-6 top-1.5 w-5 h-5 rounded-full bg-slate-950 border border-slate-700 flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-emerald-400" />
                </div>

                {/* Timeline Card */}
                <div className="p-4 bg-slate-950/70 border border-slate-800/80 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 group-hover:border-slate-700 transition-all">
                  <div className="flex items-start gap-3">
                    <img
                      src={act.userAvatar}
                      alt={act.userName}
                      className="w-8 h-8 rounded-full object-cover border border-slate-700 shrink-0"
                    />

                    <div>
                      <div className="flex items-center gap-2 mb-0.5">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${getEventBadge(
                            act.type
                          )}`}
                        >
                          {act.title}
                        </span>
                        <span className="text-xs font-bold text-white">{act.userName}</span>
                      </div>

                      <p className="text-xs text-slate-300">{act.details}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-slate-500 font-mono shrink-0 pl-11 sm:pl-0">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{act.timestamp}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
