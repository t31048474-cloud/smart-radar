import React, { useState } from 'react';
import { useRadar } from '../../stores/RadarStore';
import { Group, UserRole } from '../../types';
import { 
  Users, 
  UserPlus, 
  ShieldCheck, 
  ShieldAlert, 
  Shield, 
  MapPin, 
  Plus, 
  CheckCircle2, 
  Sparkles,
  ChevronRight
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { notificationService } from '../../services/notification/NotificationService';

export const GroupsScreen: React.FC = () => {
  const { groups, users, tasks, geofences, currentUser } = useRadar();
  const [selectedGroupId, setSelectedGroupId] = useState<string>(groups[0]?.id || '');
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<UserRole>('MEMBER');

  const selectedGroup = groups.find((g) => g.id === selectedGroupId) || groups[0];

  // Group tasks
  const groupTasks = tasks.filter((t) => t.groupId === selectedGroup?.id);

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;

    notificationService.send(
      'Invitation Dispatched',
      `Invite link sent to ${inviteEmail} with role ${inviteRole}`,
      'STANDARD'
    );
    setInviteEmail('');
    setIsInviteModalOpen(false);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Users className="w-6 h-6 text-emerald-400" />
            Squads & Community Groups
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Manage collective proximity squads, member permissions, and shared geofences.
          </p>
        </div>

        <Button variant="neon" size="md" onClick={() => setIsInviteModalOpen(true)}>
          <UserPlus className="w-4 h-4" /> Invite Member
        </Button>
      </div>

      {/* Group Selector Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {groups.map((grp) => {
          const isSelected = selectedGroupId === grp.id;
          return (
            <button
              key={grp.id}
              onClick={() => setSelectedGroupId(grp.id)}
              className={`p-4 rounded-2xl border text-left transition-all ${
                isSelected
                  ? 'bg-slate-900 border-emerald-500/80 shadow-neon-sm'
                  : 'bg-slate-900/50 border-slate-800 hover:border-slate-700'
              }`}
            >
              <span className="text-2xl mb-2 block">{grp.icon}</span>
              <h3 className="text-sm font-bold text-white truncate">{grp.name}</h3>
              <p className="text-xs text-emerald-400 font-mono mt-0.5">
                {grp.memberCount} members
              </p>
            </button>
          );
        })}
      </div>

      {/* Selected Group Workspace */}
      {selectedGroup && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Members & Permissions */}
          <div className="lg:col-span-7 space-y-6">
            {/* Group Overview Card */}
            <div className="p-6 bg-slate-900/70 border border-slate-800 rounded-3xl backdrop-blur-md space-y-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-3xl p-2 rounded-2xl bg-slate-800 border border-slate-700">
                    {selectedGroup.icon}
                  </span>
                  <div>
                    <h2 className="text-xl font-extrabold text-white">{selectedGroup.name}</h2>
                    <p className="text-xs text-slate-400 mt-0.5">{selectedGroup.description}</p>
                  </div>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsInviteModalOpen(true)}
                  className="text-xs"
                >
                  <UserPlus className="w-3.5 h-3.5" /> Invite
                </Button>
              </div>

              {/* Members List */}
              <div className="space-y-3 pt-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Active Members & Roles
                </h3>

                <div className="space-y-2">
                  {users.map((user) => {
                    const memberInfo = selectedGroup.members.find((m) => m.userId === user.id);
                    const role = memberInfo?.role || 'MEMBER';

                    return (
                      <div
                        key={user.id}
                        className="p-3 bg-slate-950/60 border border-slate-800/80 rounded-2xl flex items-center justify-between"
                      >
                        <div className="flex items-center gap-3">
                          <img
                            src={user.avatar}
                            alt={user.name}
                            className="w-8 h-8 rounded-full object-cover border border-slate-700"
                          />
                          <div>
                            <p className="text-xs font-bold text-white flex items-center gap-1.5">
                              {user.name}
                              {user.id === currentUser.id && (
                                <span className="text-[10px] text-emerald-400 font-mono">(You)</span>
                              )}
                            </p>
                            <p className="text-[11px] text-slate-400">{user.email}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                              role === 'ADMIN'
                                ? 'bg-purple-500/20 text-purple-300 border-purple-500/40'
                                : role === 'MODERATOR'
                                ? 'bg-sky-500/20 text-sky-300 border-sky-500/40'
                                : 'bg-slate-800 text-slate-400 border-slate-700'
                            }`}
                          >
                            {role}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Role Permissions Matrix */}
            <div className="p-5 bg-slate-900/50 border border-slate-800 rounded-3xl space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" /> Permission Governance
              </h3>

              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="p-3 bg-slate-950/60 border border-slate-800 rounded-xl space-y-1">
                  <span className="font-bold text-purple-300">Admin</span>
                  <p className="text-[10px] text-slate-400">Full group access, billing & governance</p>
                </div>
                <div className="p-3 bg-slate-950/60 border border-slate-800 rounded-xl space-y-1">
                  <span className="font-bold text-sky-300">Moderator</span>
                  <p className="text-[10px] text-slate-400">Create geofences, dispatch handoffs</p>
                </div>
                <div className="p-3 bg-slate-950/60 border border-slate-800 rounded-xl space-y-1">
                  <span className="font-bold text-slate-300">Member</span>
                  <p className="text-[10px] text-slate-400">Receive proximity alerts & complete tasks</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Group Tasks & Geofences */}
          <div className="lg:col-span-5 space-y-6">
            {/* Group Active Tasks */}
            <div className="p-5 bg-slate-900/60 border border-slate-800 rounded-3xl space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  Squad Tasks ({groupTasks.length})
                </h3>
              </div>

              {groupTasks.length === 0 ? (
                <p className="text-xs text-slate-400">No active tasks in this group.</p>
              ) : (
                <div className="space-y-2">
                  {groupTasks.map((task) => (
                    <div
                      key={task.id}
                      className="p-3 bg-slate-950/70 border border-slate-800/80 rounded-2xl flex items-center justify-between"
                    >
                      <div>
                        <h4 className="text-xs font-bold text-white">{task.title}</h4>
                        <p className="text-[11px] text-slate-400">{task.locationName}</p>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-mono">
                        {task.priority}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Group Geofences */}
            <div className="p-5 bg-slate-900/60 border border-slate-800 rounded-3xl space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Bound Geofence Perimeters
              </h3>

              <div className="space-y-2">
                {geofences.map((geo) => (
                  <div
                    key={geo.id}
                    className="p-2.5 bg-slate-950/70 border border-slate-800 rounded-xl flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: geo.color }}
                      />
                      <span className="text-slate-200">{geo.name}</span>
                    </div>
                    <span className="font-mono text-emerald-400 text-[11px]">
                      {geo.radius}m
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Invite Member Modal */}
      <Modal
        isOpen={isInviteModalOpen}
        onClose={() => setIsInviteModalOpen(false)}
        title="Invite Squad Member"
        subtitle={`Add a new member to ${selectedGroup?.name}`}
      >
        <form onSubmit={handleInviteSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1">
              Email Address
            </label>
            <input
              type="email"
              required
              placeholder="colleague@smartradar.io"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              className="w-full px-3.5 py-2 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-400"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1">
              Assigned Role
            </label>
            <select
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value as UserRole)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-400"
            >
              <option value="MEMBER">Member (Execute tasks)</option>
              <option value="MODERATOR">Moderator (Manage tasks & geofences)</option>
              <option value="ADMIN">Admin (Full squad control)</option>
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" size="sm" type="button" onClick={() => setIsInviteModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="neon" size="sm" type="submit">
              Send Invite
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
