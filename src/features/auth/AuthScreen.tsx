import React, { useState } from 'react';
import { useRadar } from '../../stores/RadarStore';
import { 
  Radar, 
  UserPlus, 
  LogIn, 
  Sparkles, 
  Lock, 
  Mail, 
  User, 
  ShieldCheck, 
  ArrowRight 
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { LanguageSelector } from '../../components/ui/LanguageSelector';
import { UserRole } from '../../types';

export const AuthScreen: React.FC = () => {
  const { login, register, users, t } = useRadar();
  const [authMode, setAuthMode] = useState<'register' | 'login' | 'demo'>('register');

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('ADMIN');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      setError(t('authErrorFillFields'));
      return;
    }
    setError(null);
    setLoading(true);

    try {
      await register(name.trim(), email.trim(), role);
    } catch (err: unknown) {
      setError((err as Error).message || t('authErrorRegistration'));
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setError(t('authErrorEnterEmail'));
      return;
    }
    setError(null);
    setLoading(true);

    try {
      const success = await login(email.trim(), password);
      if (!success) {
        setError(t('authErrorNoAccount'));
      }
    } catch (err: unknown) {
      setError((err as Error).message || t('authErrorLogin'));
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (demoEmail: string) => {
    setLoading(true);
    setError(null);
    await login(demoEmail);
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950 p-4 sm:p-6 overflow-y-auto">
      {/* Ambient background glow & grid */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(34,197,94,0.18),rgba(255,255,255,0))]" />
      <div className="absolute inset-0 radar-grid-bg opacity-30 pointer-events-none" />

      {/* Auth Card */}
      <div className="relative w-full max-w-md bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-2xl z-10 my-8">
        {/* Brand Header */}
        <div className="text-center space-y-2 mb-6">
          <div className="flex justify-end mb-2">
            <LanguageSelector />
          </div>
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-700 mx-auto flex items-center justify-center shadow-neon">
            <Radar className="w-7 h-7 text-slate-950 animate-pulse" />
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight font-mono">
            SMART RADAR
          </h1>
          <p className="text-xs text-slate-400">
            {t('authSubtitle')}
          </p>
        </div>

        {/* Mode Selector Tabs */}
        <div className="grid grid-cols-3 gap-1 bg-slate-950 p-1 rounded-2xl border border-slate-800 mb-5 text-xs font-semibold">
          <button
            onClick={() => {
              setAuthMode('register');
              setError(null);
            }}
            className={`py-2 rounded-xl transition-all ${
              authMode === 'register'
                ? 'bg-emerald-500 text-slate-950 font-bold shadow-neon-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {t('authTabRegister')}
          </button>

          <button
            onClick={() => {
              setAuthMode('login');
              setError(null);
            }}
            className={`py-2 rounded-xl transition-all ${
              authMode === 'login'
                ? 'bg-emerald-500 text-slate-950 font-bold shadow-neon-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {t('authTabLogin')}
          </button>

          <button
            onClick={() => {
              setAuthMode('demo');
              setError(null);
            }}
            className={`py-2 rounded-xl transition-all ${
              authMode === 'demo'
                ? 'bg-emerald-500 text-slate-950 font-bold shadow-neon-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {t('authTabDemo')}
          </button>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 text-xs mb-4">
            {error}
          </div>
        )}

        {/* Tab 1: Create Account / Registration */}
        {authMode === 'register' && (
          <form onSubmit={handleRegister} className="space-y-3.5">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-emerald-400" /> {t('authLabelName')}
              </label>
              <input
                type="text"
                required
                placeholder={t('authPlaceholderName')}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-emerald-400" /> {t('authLabelEmail')}
              </label>
              <input
                type="email"
                required
                placeholder="john.doe@smartradar.io"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-emerald-400" /> {t('authLabelPassword')}
              </label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> {t('authLabelRole')}
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-400"
              >
                <option value="ADMIN">{t('authRoleAdmin')}</option>
                <option value="MODERATOR">{t('authRoleModerator')}</option>
                <option value="MEMBER">{t('authRoleMember')}</option>
              </select>
            </div>

            <Button variant="neon" size="lg" className="w-full mt-2" type="submit" loading={loading}>
              <UserPlus className="w-4 h-4 mr-1" /> {t('authBtnRegister')}
            </Button>
          </form>
        )}

        {/* Tab 2: Sign In */}
        {authMode === 'login' && (
          <form onSubmit={handleLogin} className="space-y-3.5">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-emerald-400" /> {t('authLabelEmail')}
              </label>
              <input
                type="email"
                required
                placeholder="you@smartradar.io"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-emerald-400" /> {t('authLabelPassword')}
              </label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
              />
            </div>

            <Button variant="neon" size="lg" className="w-full mt-2" type="submit" loading={loading}>
              <LogIn className="w-4 h-4 mr-1" /> {t('authBtnLogin')}
            </Button>
          </form>
        )}

        {/* Tab 3: Demo Profiles */}
        {authMode === 'demo' && (
          <div className="space-y-2.5">
            <p className="text-[11px] text-slate-400 mb-2">
              {t('authDemoDescription')}
            </p>

            {users.map((u) => (
              <button
                key={u.id}
                onClick={() => handleDemoLogin(u.email)}
                className="w-full p-3 bg-slate-950/70 border border-slate-800 hover:border-emerald-500/60 rounded-2xl flex items-center justify-between text-left transition-all group"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={u.avatar}
                    alt={u.name}
                    className="w-9 h-9 rounded-full object-cover border border-slate-700"
                  />
                  <div>
                    <h4 className="text-xs font-bold text-white group-hover:text-emerald-400 transition-colors">
                      {u.name}
                    </h4>
                    <p className="text-[10px] text-slate-400 font-mono">{u.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1 text-xs text-slate-400 group-hover:text-emerald-400 font-bold">
                  <span>{t('authBtnLogin')}</span> <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Footer */}
        <div className="mt-6 pt-4 border-t border-slate-800 text-center">
          <p className="text-[11px] text-slate-500 flex items-center justify-center gap-1">
            <Sparkles className="w-3 h-3 text-emerald-400" />
            {t('authFooterEncryption')}
          </p>
        </div>
      </div>
    </div>
  );
};
