import React, { useState } from 'react';
import { useRadar } from '../../stores/RadarStore';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { Priority, RepeatInterval } from '../../types';
import { MapPin, Camera, Calendar, Tag, UserCheck, Shield } from 'lucide-react';

export const CreateTaskModal: React.FC = () => {
  const { 
    isCreateTaskModalOpen, 
    closeCreateTaskModal, 
    locations, 
    users, 
    groups, 
    currentUser, 
    createTask 
  } = useRadar();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<'shopping' | 'errand' | 'health' | 'home' | 'work'>('shopping');
  const [priority, setPriority] = useState<Priority>('NORMAL');
  const [assigneeId, setAssigneeId] = useState<string>(currentUser.id);
  const [groupId, setGroupId] = useState<string>(groups[0]?.id || '');
  const [selectedLocationId, setSelectedLocationId] = useState<string>(locations[0]?.id || '');
  const [radius, setRadius] = useState<number>(150);
  const [deadline, setDeadline] = useState('Today, 19:00');
  const [repeat, setRepeat] = useState<RepeatInterval>('NONE');
  const [eyeCheck, setEyeCheck] = useState<boolean>(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const loc = locations.find((l) => l.id === selectedLocationId) || locations[0];

    createTask({
      title: title.trim(),
      description: description.trim(),
      category,
      priority,
      status: 'TODO',
      assigneeId,
      creatorId: currentUser.id,
      groupId: groupId || undefined,
      locationId: loc.id,
      locationName: loc.name,
      coords: loc.coords,
      radius,
      deadline,
      repeat,
      eyeCheck,
    });

    // Reset form
    setTitle('');
    setDescription('');
    closeCreateTaskModal();
  };

  const selectedLoc = locations.find((l) => l.id === selectedLocationId) || locations[0];

  return (
    <Modal
      isOpen={isCreateTaskModalOpen}
      onClose={closeCreateTaskModal}
      title="Create Location-Aware Task"
      subtitle="Define geographical geofence and proximity triggers for your team."
      maxWidth="xl"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Basic Information */}
        <div className="space-y-3">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
            Task Details
          </label>
          <input
            type="text"
            required
            placeholder="e.g. Buy fresh milk & organic bananas"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-slate-950/80 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400 transition-colors"
          />

          <textarea
            rows={2}
            placeholder="Additional notes, instructions, or item codes..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3.5 py-2 bg-slate-950/80 border border-slate-700 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400 transition-colors"
          />
        </div>

        {/* Category & Priority Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-emerald-400" /> Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as typeof category)}
              className="w-full px-3 py-2 bg-slate-950/80 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-emerald-400"
            >
              <option value="shopping">🛒 Shopping & Groceries</option>
              <option value="health">💊 Health & Pharmacy</option>
              <option value="home">🏠 Home & Maintenance</option>
              <option value="work">💼 Work & Office</option>
              <option value="errand">📦 General Errand</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5 flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-amber-400" /> Priority Signal
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {(['LOW', 'NORMAL', 'HIGH'] as Priority[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriority(p)}
                  className={`py-1.5 text-xs font-semibold rounded-lg border transition-all ${
                    priority === p
                      ? p === 'HIGH'
                        ? 'bg-rose-500/20 border-rose-500 text-rose-300 font-bold'
                        : p === 'NORMAL'
                        ? 'bg-amber-500/20 border-amber-500 text-amber-300 font-bold'
                        : 'bg-emerald-500/20 border-emerald-500 text-emerald-300 font-bold'
                      : 'bg-slate-800/60 border-slate-700/80 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {p === 'HIGH' ? '🔴 Nabate' : p === 'NORMAL' ? '🟡 Standard' : '⚪ Whisper'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Location & Radius */}
        <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-emerald-400" /> Location Geofence
            </label>
            <span className="text-xs font-mono text-emerald-400 font-bold">
              Radius: {radius}m
            </span>
          </div>

          <select
            value={selectedLocationId}
            onChange={(e) => {
              setSelectedLocationId(e.target.value);
              const found = locations.find((l) => l.id === e.target.value);
              if (found) setRadius(found.defaultRadius);
            }}
            className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-400"
          >
            {locations.map((loc) => (
              <option key={loc.id} value={loc.id}>
                {loc.icon} {loc.name} ({loc.address})
              </option>
            ))}
          </select>

          {/* Radius Slider */}
          <div>
            <div className="flex justify-between text-[11px] text-slate-400 mb-1">
              <span>50 m (Precision)</span>
              <span>{radius} meters</span>
              <span>1000 m (Wide)</span>
            </div>
            <input
              type="range"
              min={50}
              max={1000}
              step={25}
              value={radius}
              onChange={(e) => setRadius(Number(e.target.value))}
              className="w-full accent-emerald-500 cursor-pointer"
            />
          </div>

          <p className="text-[11px] text-slate-400 flex items-center gap-1">
            📍 Coordinates: {selectedLoc.coords.lat.toFixed(4)}, {selectedLoc.coords.lng.toFixed(4)}
          </p>
        </div>

        {/* Assignment & Group */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5 flex items-center gap-1.5">
              <UserCheck className="w-3.5 h-3.5 text-sky-400" /> Assignee
            </label>
            <select
              value={assigneeId}
              onChange={(e) => setAssigneeId(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950/80 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-emerald-400"
            >
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.role})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
              Shared Group
            </label>
            <select
              value={groupId}
              onChange={(e) => setGroupId(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950/80 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-emerald-400"
            >
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.icon} {g.name} ({g.memberCount} members)
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Schedule & Verification Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-800">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-purple-400" /> Deadline & Repeat
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                placeholder="e.g. Today, 18:00"
                className="w-2/3 px-3 py-1.5 bg-slate-950/80 border border-slate-700 rounded-xl text-xs text-white"
              />
              <select
                value={repeat}
                onChange={(e) => setRepeat(e.target.value as RepeatInterval)}
                className="w-1/3 px-2 py-1.5 bg-slate-950/80 border border-slate-700 rounded-xl text-xs text-slate-200"
              >
                <option value="NONE">None</option>
                <option value="DAILY">Daily</option>
                <option value="WEEKLY">Weekly</option>
                <option value="MONTHLY">Monthly</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5 flex items-center gap-1.5">
              <Camera className="w-3.5 h-3.5 text-emerald-400" /> AI Eye-Check
            </label>
            <button
              type="button"
              onClick={() => setEyeCheck(!eyeCheck)}
              className={`w-full py-2 px-3 rounded-xl border flex items-center justify-between text-xs font-medium transition-all ${
                eyeCheck
                  ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-300'
                  : 'bg-slate-950/60 border-slate-800 text-slate-400'
              }`}
            >
              <span>{eyeCheck ? '✓ Eye-Check Armed (AI Proof)' : '✕ Verification Disabled'}</span>
              <span
                className={`w-4 h-4 rounded-full border flex items-center justify-center text-[10px] ${
                  eyeCheck ? 'bg-emerald-500 border-emerald-400 text-slate-950' : 'border-slate-600'
                }`}
              >
                {eyeCheck ? '✓' : ''}
              </span>
            </button>
          </div>
        </div>

        {/* Form Submit */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
          <Button variant="ghost" size="md" type="button" onClick={closeCreateTaskModal}>
            Cancel
          </Button>
          <Button variant="neon" size="md" type="submit">
            Create Task
          </Button>
        </div>
      </form>
    </Modal>
  );
};
