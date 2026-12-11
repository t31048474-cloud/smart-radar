import React, { useState } from 'react';
import { useRadar } from '../../stores/RadarStore';
import { TaskStatus } from '../../types';
import { 
  Plus, 
  Search, 
  MapPin, 
  Camera, 
  Check, 
  Trash2, 
  UserPlus, 
  Clock, 
  CheckCircle2, 
  SlidersHorizontal 
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { PriorityBadge, ProximityBadge, StatusBadge } from '../../components/ui/Badge';
import { locationService } from '../../services/location/LocationService';

export const TaskListScreen: React.FC = () => {
  const {
    tasks,
    users,
    openCreateTaskModal,
    openEyeCheckModal,
    completeTask,
    assignTask,
    deleteTask,
    isSearching,
    setSearchQuery,
    selectedCategoryFilter,
    setCategoryFilter,
    t,
  } = useRadar();

  const [statusFilter, setStatusFilter] = useState<'ALL' | TaskStatus>('ALL');
  const [completingTaskId, setCompletingTaskId] = useState<string | null>(null);

  const categories = [
    { id: 'all', label: t('catAll'), icon: '✨' },
    { id: 'shopping', label: t('catShopping'), icon: '🛒' },
    { id: 'health', label: t('catHealth'), icon: '💊' },
    { id: 'home', label: t('catHome'), icon: '🏠' },
    { id: 'work', label: t('catWork'), icon: '💼' },
    { id: 'errand', label: t('catErrands'), icon: '📦' },
  ];

  // Filter tasks by status tab
  const filteredTasks = tasks.filter((t) => {
    if (statusFilter === 'ALL') return true;
    return t.status === statusFilter;
  });

  const handleCompleteWithAnimation = (taskId: string) => {
    setCompletingTaskId(taskId);
    setTimeout(() => {
      completeTask(taskId);
      setCompletingTaskId(null);
    }, 400);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header & Quick Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            {t('taskOrchestration')}
            <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-xs text-emerald-400 font-mono">
              {tasks.length} total
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Manage your geofenced tasks, reassignments, and visual proof logs.
          </p>
        </div>

        <Button variant="neon" size="md" onClick={openCreateTaskModal}>
          <Plus className="w-4 h-4" /> {t('createTaskBtn')}
        </Button>
      </div>

      {/* Search & Category Filter Toolbar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder={t('taskSearchPlaceholder')}
            value={isSearching}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-900/80 border border-slate-800 rounded-xl text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400 transition-colors"
          />
          {isSearching && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-white"
            >
              Clear
            </button>
          )}
        </div>

        {/* Category Horizontal Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategoryFilter(cat.id)}
              className={`px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                selectedCategoryFilter === cat.id
                  ? 'bg-emerald-500 text-slate-950 shadow-neon-sm'
                  : 'bg-slate-900/60 border border-slate-800 text-slate-300 hover:border-slate-700'
              }`}
            >
              <span>{cat.icon}</span>
              <span>{cat.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Status Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
        <SlidersHorizontal className="w-4 h-4 text-slate-500 mr-1" />
        {(['ALL', 'ACTIVE', 'TODO', 'COMPLETED'] as const).map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
              statusFilter === st
                ? 'bg-slate-800 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {st === 'ALL' ? 'All Statuses' : st}
          </button>
        ))}
      </div>

      {/* Task List Grid */}
      {filteredTasks.length === 0 ? (
        <div className="p-12 rounded-3xl bg-slate-900/40 border border-slate-800 text-center flex flex-col items-center">
          <div className="w-16 h-16 rounded-full bg-slate-800/80 flex items-center justify-center text-2xl mb-3">
            📋
          </div>
          <h3 className="text-lg font-bold text-white">No tasks match your criteria</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm">
            Try adjusting your search terms, changing filters, or add a new task.
          </p>
          <Button variant="neon" size="sm" className="mt-4" onClick={openCreateTaskModal}>
            <Plus className="w-4 h-4" /> Add Task
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredTasks.map((task) => {
            const assignee = users.find((u) => u.id === task.assigneeId);
            const isCompleted = task.status === 'COMPLETED';
            const isBeingCompleted = completingTaskId === task.id;

            return (
              <div
                key={task.id}
                className={`p-5 rounded-2xl border transition-all duration-300 flex flex-col justify-between ${
                  isBeingCompleted
                    ? 'scale-90 opacity-20 -translate-y-4'
                    : isCompleted
                    ? 'bg-slate-900/40 border-slate-800/60 opacity-60'
                    : task.insideGeofence
                    ? 'bg-slate-900/90 border-emerald-500/60 shadow-neon-sm'
                    : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                }`}
              >
                {/* Card Top: Badges & Status */}
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <StatusBadge status={task.status} />
                      <PriorityBadge priority={task.priority} />
                      <ProximityBadge
                        band={task.proximityBand}
                        distanceMeters={task.computedDistance}
                      />
                    </div>

                    {task.eyeCheck && (
                      <span className="px-2 py-0.5 rounded-full bg-sky-500/10 text-sky-300 border border-sky-500/30 text-[10px] font-medium flex items-center gap-1">
                        <Camera className="w-3 h-3" /> Eye-Check
                      </span>
                    )}
                  </div>

                  {/* Task Content */}
                  <div>
                    <h3
                      className={`text-base font-bold text-white ${
                        isCompleted ? 'line-through text-slate-400' : ''
                      }`}
                    >
                      {task.title}
                    </h3>
                    {task.description && (
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed line-clamp-2">
                        {task.description}
                      </p>
                    )}
                  </div>

                  {/* Location & Radius Info */}
                  <div className="flex items-center gap-3 text-xs text-slate-400 font-mono bg-slate-950/40 p-2.5 rounded-xl border border-slate-800/60">
                    <div className="flex items-center gap-1.5 truncate">
                      <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span className="truncate text-slate-300">{task.locationName}</span>
                    </div>
                    <span className="text-slate-600">•</span>
                    <span className="shrink-0 text-slate-400">
                      {locationService.formatDistance(task.computedDistance || 0)} (r={task.radius}m)
                    </span>
                  </div>
                </div>

                {/* Card Bottom: Assignee, Deadline & Actions */}
                <div className="mt-4 pt-3.5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
                  {/* Assignee & Deadline */}
                  <div className="flex items-center gap-3">
                    {assignee && (
                      <div className="flex items-center gap-1.5" title={`Assigned to ${assignee.name}`}>
                        <img
                          src={assignee.avatar}
                          alt={assignee.name}
                          className="w-5 h-5 rounded-full object-cover border border-slate-700"
                        />
                        <span className="text-xs text-slate-300 font-medium">
                          {assignee.name.split(' ')[0]}
                        </span>
                      </div>
                    )}

                    {task.deadline && (
                      <div className="flex items-center gap-1 text-[11px] text-slate-400">
                        <Clock className="w-3 h-3 text-slate-500" />
                        <span>{task.deadline}</span>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1.5">
                    {/* Reassign dropdown */}
                    <div className="relative group">
                      <button
                        className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
                        title="Reassign Task"
                      >
                        <UserPlus className="w-3.5 h-3.5" />
                      </button>
                      <div className="absolute right-0 bottom-full mb-1 hidden group-hover:block bg-slate-900 border border-slate-700 rounded-xl p-1 shadow-xl z-20 min-w-[140px]">
                        <p className="text-[10px] text-slate-400 font-bold px-2 py-1 uppercase">
                          Assign To
                        </p>
                        {users.map((u) => (
                          <button
                            key={u.id}
                            onClick={() => assignTask(task.id, u.id)}
                            className={`w-full text-left px-2 py-1 text-xs rounded-lg flex items-center gap-2 hover:bg-slate-800 ${
                              task.assigneeId === u.id
                                ? 'text-emerald-400 font-bold'
                                : 'text-slate-300'
                            }`}
                          >
                            <img src={u.avatar} alt="" className="w-4 h-4 rounded-full" />
                            <span>{u.name.split(' ')[0]}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Eye-Check Trigger */}
                    {task.eyeCheck && !isCompleted && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => openEyeCheckModal(task.id)}
                        className="px-2.5 py-1 text-xs text-sky-300"
                        title="Camera Verification"
                      >
                        <Camera className="w-3.5 h-3.5 mr-1" /> Scan
                      </Button>
                    )}

                    {/* Complete Button */}
                    {!isCompleted ? (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handleCompleteWithAnimation(task.id)}
                        className="px-3 py-1 text-xs"
                      >
                        <Check className="w-3.5 h-3.5 mr-1" /> Done
                      </Button>
                    ) : (
                      <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" /> Verified
                      </span>
                    )}

                    {/* Delete */}
                    <button
                      onClick={() => deleteTask(task.id)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                      title="Delete Task"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
