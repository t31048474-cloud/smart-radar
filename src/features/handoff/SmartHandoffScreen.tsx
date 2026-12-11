import React from 'react';
import { useRadar } from '../../stores/RadarStore';
import { smartHandoffService } from '../../services/handoff/SmartHandoffService';
import { 
  Users, 
  Sparkles, 
  ArrowRight, 
  CheckCircle2, 
  ShieldCheck, 
  Navigation, 
  MapPin,
  Clock
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { PriorityBadge } from '../../components/ui/Badge';

export const SmartHandoffScreen: React.FC = () => {
  const { tasks, users, groups, assignTask } = useRadar();

  // Scan all active tasks for proximity handoff candidates
  const recommendations = smartHandoffService.scanAllHandoffs(tasks, users, groups);

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-purple-950/40 via-slate-900 to-slate-900 border border-purple-500/40 p-6 rounded-3xl backdrop-blur-md relative overflow-hidden">
        <div className="absolute right-0 top-0 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-center gap-2 mb-2">
          <span className="px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-400/40 text-xs font-mono font-bold flex items-center gap-1.5 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-purple-400" /> SMART HANDOFF ENGINE
          </span>
          <span className="text-xs text-slate-400">Proximity Auto-Routing</span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Proximity-Based Task Handoff
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl leading-relaxed">
          Smart Radar evaluates real-time distance matrices across your group members and surfaces tasks that can be completed faster by someone already in the vicinity.
        </p>
      </div>

      {/* Recommendations Feed */}
      <div className="space-y-4">
        <h2 className="text-base font-bold text-slate-200 flex items-center gap-2">
          <Users className="w-4 h-4 text-purple-400" /> Active Handoff Recommendations
          <span className="px-2 py-0.5 rounded-full bg-slate-800 text-xs text-purple-300 font-mono">
            {recommendations.length}
          </span>
        </h2>

        {recommendations.length === 0 ? (
          <div className="p-10 rounded-3xl bg-slate-900/40 border border-slate-800 text-center flex flex-col items-center">
            <div className="w-14 h-14 rounded-full bg-slate-800 flex items-center justify-center text-xl mb-3">
              🎯
            </div>
            <h3 className="text-base font-bold text-slate-200">All tasks are optimally assigned</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-sm">
              Currently, every task is held by the closest team member. When someone moves closer to a task location, Smart Handoff will alert you here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {recommendations.map((rec) => {
              const task = tasks.find((t) => t.id === rec.taskId);
              if (!task) return null;

              return (
                <div
                  key={rec.taskId}
                  className="p-5 rounded-3xl bg-slate-900/80 border border-purple-500/40 shadow-lg hover:border-purple-500/70 transition-all flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    {/* Top Recommendation Tag */}
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/40 text-xs font-bold flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-purple-400 animate-ping" />
                        {rec.closestMember.name.split(' ')[0]} is closest
                      </span>

                      <PriorityBadge priority={task.priority} />
                    </div>

                    {/* Task Title & Location */}
                    <div>
                      <h3 className="text-base font-extrabold text-white">{rec.taskTitle}</h3>
                      <p className="text-xs text-emerald-400 flex items-center gap-1 mt-0.5 font-mono">
                        <MapPin className="w-3.5 h-3.5" />
                        {rec.locationName} • Perimeter r={task.radius}m
                      </p>
                    </div>

                    {/* Distance Comparison Leaderboard */}
                    <div className="p-3 bg-slate-950/80 border border-slate-800 rounded-2xl space-y-2">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Member Proximity Leaderboard
                      </p>

                      <div className="space-y-1.5">
                        {rec.memberDistances.map((item, idx) => (
                          <div
                            key={item.user.id}
                            className={`p-2 rounded-xl flex items-center justify-between text-xs transition-colors ${
                              item.isClosest
                                ? 'bg-purple-500/20 border border-purple-500/40 text-purple-200 font-bold'
                                : 'bg-slate-900/60 border border-slate-800/80 text-slate-400'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <span className="w-5 text-[10px] font-mono text-slate-500">
                                #{idx + 1}
                              </span>
                              <img
                                src={item.user.avatar}
                                alt={item.user.name}
                                className="w-5 h-5 rounded-full object-cover border border-slate-700"
                              />
                              <span className="text-slate-200">{item.user.name}</span>
                              {item.isAssignee && (
                                <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-400">
                                  Current
                                </span>
                              )}
                            </div>

                            <span
                              className={`font-mono ${
                                item.isClosest ? 'text-emerald-400 font-bold' : 'text-slate-400'
                              }`}
                            >
                              {item.formattedDistance}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Handoff CTA Button */}
                  <div className="mt-4 pt-3.5 border-t border-slate-800 flex items-center justify-between">
                    <div className="text-xs text-slate-400">
                      <span>Closest by </span>
                      <strong className="text-emerald-400 font-mono">
                        {rec.formattedClosestDistance}
                      </strong>
                    </div>

                    <Button
                      variant="neon"
                      size="sm"
                      onClick={() => assignTask(rec.taskId, rec.closestMember.id)}
                      className="bg-purple-500 hover:bg-purple-400 text-white border-purple-400 shadow-sm"
                    >
                      Assign to {rec.closestMember.name.split(' ')[0]} <ArrowRight className="w-4 h-4 ml-1" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Privacy Notice Card */}
      <div className="p-4 rounded-2xl bg-slate-900/40 border border-slate-800 flex items-center gap-3 text-xs text-slate-400">
        <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
        <p>
          <strong>Privacy Guarantee:</strong> Exact GPS coordinates are never broadcast to other members. Only relative distance ranks and geofence events are computed on-device.
        </p>
      </div>
    </div>
  );
};
