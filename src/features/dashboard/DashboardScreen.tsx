import React from 'react';
import { useRadar } from '../../stores/RadarStore';
import { RadarCore } from '../radar/RadarCore';
import { 
  Plus, 
  MapPin, 
  Sparkles, 
  ArrowRight, 
  Sliders, 
  Camera, 
  Users, 
  Check, 
  Clock, 
  ShieldCheck
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { PriorityBadge, ProximityBadge } from '../../components/ui/Badge';
import { locationService } from '../../services/location/LocationService';

export const DashboardScreen: React.FC = () => {
  const { 
    currentUser, 
    nearbyTasks, 
    stats, 
    openCreateTaskModal, 
    toggleSimulator, 
    openEyeCheckModal, 
    completeTask, 
    setActiveTab,
    stepUserTowardsLocation,
    t
  } = useRadar();

  // Dynamic greeting based on current local time
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return t('greetingMorning');
    if (hour < 18) return t('greetingAfternoon');
    return t('greetingEvening');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header Card */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/60 border border-slate-800/80 p-5 rounded-2xl backdrop-blur-md">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono font-bold flex items-center gap-1.5 shadow-neon-sm">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              {t('radarStatusActive')}
            </span>
            <span className="text-xs text-slate-400 font-mono">
              {t('speed')}: {currentUser.speedKmH.toFixed(1)} km/h ({locationService.getSpeedType(currentUser.speedKmH)})
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            {getGreeting()}, {currentUser.name.split(' ')[0]}
          </h1>
          <p className="text-sm text-slate-400 mt-0.5">
            {stats.nearbyCount > 0
              ? `${stats.nearbyCount} ${t('nearbyTasksBanner')}`
              : t('radarClear')}
          </p>
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => toggleSimulator()}
            className="border-slate-700 hover:border-emerald-500/50"
          >
            <Sliders className="w-4 h-4 text-emerald-400" />
            <span className="hidden sm:inline">{t('simulatorBtn')}</span>
          </Button>

          <Button
            variant="neon"
            size="sm"
            onClick={openCreateTaskModal}
          >
            <Plus className="w-4 h-4" />
            {t('createTaskBtn')}
          </Button>
        </div>
      </div>

      {/* Quick Metrics Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-sm">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>{t('metricNearby')}</span>
            <MapPin className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-black text-white">{stats.nearbyCount}</p>
          <p className="text-[11px] text-emerald-400 font-medium mt-0.5">Within 1.2 km</p>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-sm">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>{t('metricHandoff')}</span>
            <Users className="w-4 h-4 text-purple-400" />
          </div>
          <p className="text-2xl font-black text-white">1 Ready</p>
          <p className="text-[11px] text-purple-300 font-medium mt-0.5">Optimal routing</p>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-sm">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>{t('metricCompleted')}</span>
            <ShieldCheck className="w-4 h-4 text-sky-400" />
          </div>
          <p className="text-2xl font-black text-white">{stats.completedTasks}</p>
          <p className="text-[11px] text-sky-300 font-medium mt-0.5">Verified today</p>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-sm">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>{t('metricTotal')}</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl font-black text-white">{stats.totalTasks}</p>
          <p className="text-[11px] text-amber-300 font-medium mt-0.5">In workspace</p>
        </div>
      </div>

      {/* Main Radar Display & Liquid Orbits Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Radar Core Visualizer */}
        <div className="lg:col-span-7 flex flex-col items-center justify-center p-6 bg-slate-900/40 border border-slate-800/80 rounded-3xl backdrop-blur-xl relative overflow-hidden">
          <div className="w-full flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300">
                Liquid Orbit Core
              </h2>
            </div>
            <span className="text-[11px] text-slate-400 font-mono">
              Ranges: 150m • 500m • 1km • 2km
            </span>
          </div>

          <RadarCore />
        </div>

        {/* Nearby Tasks Feed / Quick Action List */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <span>Nearby Tasks</span>
              <span className="px-2 py-0.5 text-xs rounded-full bg-emerald-500/20 text-emerald-300 font-mono">
                {nearbyTasks.length}
              </span>
            </h2>

            <button
              onClick={() => setActiveTab('tasks')}
              className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 transition-colors"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {nearbyTasks.length === 0 ? (
            <div className="p-8 rounded-2xl bg-slate-900/40 border border-slate-800 text-center flex flex-col items-center">
              <div className="w-12 h-12 rounded-full bg-slate-800/80 flex items-center justify-center text-xl mb-3">
                📡
              </div>
              <h3 className="text-base font-bold text-slate-200">Radar is clear</h3>
              <p className="text-xs text-slate-400 mt-1 max-w-xs">
                No tasks within range. Create a task or use the Location Simulator to step closer.
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={openCreateTaskModal}
              >
                Create your first task →
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {nearbyTasks.slice(0, 4).map((task) => (
                <div
                  key={task.id}
                  className={`p-4 rounded-2xl border transition-all duration-200 ${
                    task.insideGeofence
                      ? 'bg-slate-900/90 border-emerald-500/60 shadow-neon-sm'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <ProximityBadge
                          band={task.proximityBand}
                          distanceMeters={task.computedDistance}
                        />
                        <PriorityBadge priority={task.priority} />
                        {task.eyeCheck && (
                          <span className="px-2 py-0.5 rounded-full bg-sky-500/10 text-sky-300 border border-sky-500/30 text-[10px] font-medium flex items-center gap-1">
                            <Camera className="w-3 h-3" /> Eye-Check
                          </span>
                        )}
                      </div>

                      <h3 className="text-sm font-bold text-white leading-snug">
                        {task.title}
                      </h3>
                      <p className="text-xs text-slate-400 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-500" />
                        {task.locationName}
                      </p>
                    </div>

                    {/* Quick actions */}
                    <div className="flex items-center gap-1.5">
                      {task.eyeCheck ? (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => openEyeCheckModal(task.id)}
                          className="px-2.5 py-1.5 text-xs text-sky-300 hover:text-white"
                          title="Verify with Camera"
                        >
                          <Camera className="w-3.5 h-3.5" />
                        </Button>
                      ) : null}

                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => completeTask(task.id)}
                        className="px-2.5 py-1.5 text-xs"
                        title="Mark Complete"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>

                  {/* Simulator Step Closer Helper */}
                  {!task.insideGeofence && (
                    <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-xs">
                      <span className="text-slate-400 text-[11px]">
                        Radius: {task.radius}m
                      </span>
                      <button
                        onClick={() => stepUserTowardsLocation(task.locationId)}
                        className="text-emerald-400 hover:text-emerald-300 text-[11px] font-semibold flex items-center gap-1 hover:underline"
                      >
                        Simulate Move Closer →
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
