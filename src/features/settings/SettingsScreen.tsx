import React, { useState } from 'react';
import { useRadar } from '../../stores/RadarStore';
import { SUBSCRIPTION_PLANS } from '../../mock/demoData';
import { 
  Settings as SettingsIcon, 
  User as UserIcon, 
  Bell, 
  ShieldCheck, 
  Moon, 
  Sun, 
  Sparkles, 
  Smartphone, 
  Laptop, 
  RotateCcw, 
  Volume2, 
  VolumeX, 
  Check, 
  Crown, 
  CreditCard, 
  Lock, 
  LogOut,
  Zap
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { notificationService } from '../../services/notification/NotificationService';

export const SettingsScreen: React.FC = () => {
  const {
    currentUser,
    theme,
    setTheme,
    updateCurrentUserPrivacy,
    isMuted,
    toggleMute,
    resetDemoData,
    resetOnboarding,
    currentPlanId,
    upgradeSubscription,
    logout,
  } = useRadar();

  const [activeSection, setActiveSection] = useState<'profile' | 'subscription' | 'appearance' | 'privacy' | 'notifications' | 'devices'>('profile');
  const [selectedPlanForCheckout, setSelectedPlanForCheckout] = useState<typeof SUBSCRIPTION_PLANS[0] | null>(null);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');
  const [cardExpiry, setCardExpiry] = useState('08/29');

  const handleTestNotification = (priority: 'WHISPER' | 'STANDARD' | 'NABATE') => {
    notificationService.send(
      `Test Notification (${priority})`,
      `This is a sample ${priority} signal with simulated audio tone.`,
      priority,
      'SYSTEM'
    );
  };

  const handleSimulatePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlanForCheckout) return;

    setIsCheckingOut(true);
    setTimeout(() => {
      upgradeSubscription(selectedPlanForCheckout.id);
      setIsCheckingOut(false);
      setSelectedPlanForCheckout(null);
    }, 1500);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <SettingsIcon className="w-6 h-6 text-emerald-400" />
            Profile & Workspace Settings
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Manage your account credentials, subscription tiers, privacy preferences, and themes.
          </p>
        </div>

        <Button
          variant="danger"
          size="sm"
          onClick={logout}
          className="border-rose-500/40 text-rose-300"
        >
          <LogOut className="w-4 h-4" /> Sign Out
        </Button>
      </div>

      {/* Navigation Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-slate-800">
        {[
          { id: 'profile', label: 'My Profile', icon: UserIcon },
          { id: 'subscription', label: 'Subscription & Billing', icon: Crown },
          { id: 'appearance', label: 'Appearance & Theme', icon: Sparkles },
          { id: 'privacy', label: 'Privacy Center', icon: ShieldCheck },
          { id: 'notifications', label: 'Audio & Alerts', icon: Bell },
          { id: 'devices', label: 'Active Sessions', icon: Smartphone },
        ].map((sec) => {
          const Icon = sec.icon;
          return (
            <button
              key={sec.id}
              onClick={() => setActiveSection(sec.id as typeof activeSection)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                activeSection === sec.id
                  ? 'bg-slate-800 text-emerald-400 shadow-sm border border-slate-700 font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{sec.label}</span>
            </button>
          );
        })}
      </div>

      {/* Section 1: My Profile */}
      {activeSection === 'profile' && (
        <div className="p-6 bg-slate-900/60 border border-slate-800 rounded-3xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-16 h-16 rounded-2xl object-cover border-2 border-emerald-400 shadow-neon-sm"
              />
              <div>
                <h2 className="text-xl font-extrabold text-white">{currentUser.name}</h2>
                <p className="text-xs text-slate-400">{currentUser.email}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold font-mono">
                    ROLE: {currentUser.role}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-[10px] font-bold font-mono">
                    PLAN: {currentPlanId.toUpperCase()}
                  </span>
                </div>
              </div>
            </div>

            <Button
              variant="neon"
              size="sm"
              onClick={() => setActiveSection('subscription')}
            >
              <Crown className="w-4 h-4 mr-1" /> Manage Plan
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-800 text-xs">
            <div className="p-4 bg-slate-950/60 border border-slate-800 rounded-2xl space-y-2">
              <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                Authentication Status
              </span>
              <p className="text-slate-200">
                Logged in as <strong>{currentUser.email}</strong>
              </p>
              <p className="text-[11px] text-emerald-400 font-mono">
                Session Active • Token Validated
              </p>
            </div>

            <div className="p-4 bg-slate-950/60 border border-slate-800 rounded-2xl space-y-2">
              <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                Subscription Tier
              </span>
              <p className="text-slate-200">
                Active Plan: <strong className="text-emerald-400">{currentPlanId.toUpperCase()}</strong>
              </p>
              <button
                onClick={() => setActiveSection('subscription')}
                className="text-xs text-purple-400 hover:underline font-semibold"
              >
                Change or Upgrade Plan →
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 flex flex-wrap gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={resetOnboarding}
              className="text-xs"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Replay First Launch Onboarding
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={resetDemoData}
              className="text-xs"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Workspace & Profiles
            </Button>
          </div>
        </div>
      )}

      {/* Section 2: Subscription & Billing (Exclusively Managed in Profile) */}
      {activeSection === 'subscription' && (
        <div className="space-y-6">
          <div className="p-6 bg-slate-900/60 border border-slate-800 rounded-3xl space-y-2">
            <div className="flex items-center gap-2">
              <Crown className="w-5 h-5 text-purple-400" />
              <h2 className="text-lg font-bold text-white">Profile Subscription Management</h2>
            </div>
            <p className="text-xs text-slate-400">
              Select or modify your subscription tier directly from your profile account.
            </p>
          </div>

          {/* Pricing Tier Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {SUBSCRIPTION_PLANS.map((plan) => {
              const isCurrent = currentPlanId === plan.id;
              const isPlatinum = plan.id === 'platinum';

              return (
                <div
                  key={plan.id}
                  className={`relative rounded-3xl p-6 flex flex-col justify-between transition-all duration-300 ${
                    isPlatinum
                      ? 'bg-gradient-to-b from-purple-950/60 via-slate-900 to-slate-900 border-2 border-purple-500/80 shadow-2xl'
                      : isCurrent
                      ? 'bg-slate-900/90 border-2 border-emerald-500/80 shadow-neon-sm'
                      : 'bg-slate-900/50 border border-slate-800 hover:border-slate-700'
                  }`}
                >
                  {plan.badge && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <span
                        className={`px-3 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest ${
                          isPlatinum
                            ? 'bg-purple-600 text-white'
                            : 'bg-emerald-500 text-slate-950 shadow-neon-sm'
                        }`}
                      >
                        {plan.badge}
                      </span>
                    </div>
                  )}

                  <div className="space-y-3">
                    <div>
                      <h3 className="text-lg font-black text-white">{plan.name}</h3>
                      <p className="text-xs text-slate-400">{plan.tagline}</p>
                    </div>

                    <div className="flex items-baseline gap-1 py-1">
                      <span className="text-3xl font-black text-white">{plan.price}</span>
                      <span className="text-xs text-slate-400 font-mono">/{plan.period}</span>
                    </div>

                    <div className="space-y-2 pt-3 border-t border-slate-800 text-xs">
                      {plan.features.map((feat, idx) => (
                        <div key={idx} className="flex items-start gap-2 text-slate-300">
                          <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-5 mt-5 border-t border-slate-800">
                    {isCurrent ? (
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full border-emerald-500/60 text-emerald-300"
                        disabled
                      >
                        ✓ Current Active Plan
                      </Button>
                    ) : (
                      <Button
                        variant={isPlatinum ? 'neon' : 'primary'}
                        size="sm"
                        className={`w-full ${
                          isPlatinum ? 'bg-purple-500 hover:bg-purple-400 text-white' : ''
                        }`}
                        onClick={() => setSelectedPlanForCheckout(plan)}
                      >
                        {plan.priceNum === 0 ? 'Switch to Free' : `Upgrade to ${plan.name}`}
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Section 3: Appearance & Themes */}
      {activeSection === 'appearance' && (
        <div className="p-6 bg-slate-900/60 border border-slate-800 rounded-3xl space-y-6">
          <div>
            <h2 className="text-base font-bold text-white">Visual Identity & Themes</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Select your preferred color profile and contrast theme.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Neon Radar Theme */}
            <button
              onClick={() => setTheme('neon')}
              className={`p-4 rounded-2xl border text-left transition-all ${
                theme === 'neon'
                  ? 'bg-slate-900 border-emerald-500 shadow-neon'
                  : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="w-4 h-4 rounded-full bg-emerald-500 shadow-neon-sm" />
                  <span className="text-xs font-bold text-white">Neon Radar</span>
                </div>
                {theme === 'neon' && <Check className="w-4 h-4 text-emerald-400" />}
              </div>
              <p className="text-[11px] text-slate-400">
                Graphite (#0F172A) + High-visibility neon green accents.
              </p>
            </button>

            {/* Night OLED Theme */}
            <button
              onClick={() => setTheme('night')}
              className={`p-4 rounded-2xl border text-left transition-all ${
                theme === 'night'
                  ? 'bg-black border-emerald-500 shadow-neon-sm'
                  : 'bg-black/60 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Moon className="w-4 h-4 text-slate-300" />
                  <span className="text-xs font-bold text-white">Night OLED</span>
                </div>
                {theme === 'night' && <Check className="w-4 h-4 text-emerald-400" />}
              </div>
              <p className="text-[11px] text-slate-400">
                Pure OLED black background for maximum battery efficiency.
              </p>
            </button>

            {/* Day Theme */}
            <button
              onClick={() => setTheme('day')}
              className={`p-4 rounded-2xl border text-left transition-all ${
                theme === 'day'
                  ? 'bg-slate-800 border-emerald-500 shadow-sm'
                  : 'bg-slate-950/40 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Sun className="w-4 h-4 text-amber-400" />
                  <span className="text-xs font-bold text-white">Day Crisp</span>
                </div>
                {theme === 'day' && <Check className="w-4 h-4 text-emerald-400" />}
              </div>
              <p className="text-[11px] text-slate-400">
                High-contrast clean light mode for bright outdoor visibility.
              </p>
            </button>
          </div>
        </div>
      )}

      {/* Section 4: Privacy Center */}
      {activeSection === 'privacy' && (
        <div className="p-6 bg-slate-900/60 border border-slate-800 rounded-3xl space-y-6">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" /> Granular Privacy Controls
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Control what geospatial and device telemetry is shared with squad members.
            </p>
          </div>

          <div className="space-y-4">
            <div className="p-4 bg-slate-950/60 border border-slate-800/80 rounded-2xl flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold text-white">Location Sharing in Squads</h4>
                <p className="text-[11px] text-slate-400">
                  Allows Smart Radar to calculate relative distances for Smart Handoff.
                </p>
              </div>
              <button
                onClick={() =>
                  updateCurrentUserPrivacy({ locationSharing: !currentUser.privacy.locationSharing })
                }
                className={`w-11 h-6 rounded-full transition-colors relative ${
                  currentUser.privacy.locationSharing ? 'bg-emerald-500' : 'bg-slate-800'
                }`}
              >
                <span
                  className={`block w-4 h-4 bg-white rounded-full transition-transform absolute top-1 ${
                    currentUser.privacy.locationSharing ? 'left-6' : 'left-1'
                  }`}
                />
              </button>
            </div>

            <div className="p-4 bg-slate-950/60 border border-slate-800/80 rounded-2xl flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold text-white">Smart Handoff Recommendations</h4>
                <p className="text-[11px] text-slate-400">
                  Allow group members to suggest reassigning nearby tasks to you.
                </p>
              </div>
              <button
                onClick={() =>
                  updateCurrentUserPrivacy({
                    smartHandoffEnabled: !currentUser.privacy.smartHandoffEnabled,
                  })
                }
                className={`w-11 h-6 rounded-full transition-colors relative ${
                  currentUser.privacy.smartHandoffEnabled ? 'bg-emerald-500' : 'bg-slate-800'
                }`}
              >
                <span
                  className={`block w-4 h-4 bg-white rounded-full transition-transform absolute top-1 ${
                    currentUser.privacy.smartHandoffEnabled ? 'left-6' : 'left-1'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Section 5: Audio & Notifications */}
      {activeSection === 'notifications' && (
        <div className="p-6 bg-slate-900/60 border border-slate-800 rounded-3xl space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white">Audio & Alert Engines</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Configure priority signal tones and web notification bridges.
              </p>
            </div>

            <Button
              variant={isMuted ? 'danger' : 'outline'}
              size="sm"
              onClick={toggleMute}
              className="text-xs"
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              {isMuted ? 'Audio Muted' : 'Audio Active'}
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 bg-slate-950/60 border border-slate-800 rounded-2xl space-y-3">
              <div>
                <span className="text-xs font-bold text-slate-300">LOW — Whisper</span>
                <p className="text-[11px] text-slate-400 mt-0.5">Gentle, non-intrusive soft chime.</p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                className="w-full text-xs"
                onClick={() => handleTestNotification('WHISPER')}
              >
                Test Whisper Tone
              </Button>
            </div>

            <div className="p-4 bg-slate-950/60 border border-slate-800 rounded-2xl space-y-3">
              <div>
                <span className="text-xs font-bold text-amber-300">NORMAL — Standard</span>
                <p className="text-[11px] text-slate-400 mt-0.5">Crisp two-tone proximity alert chime.</p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                className="w-full text-xs"
                onClick={() => handleTestNotification('STANDARD')}
              >
                Test Standard Tone
              </Button>
            </div>

            <div className="p-4 bg-slate-950/60 border border-rose-500/30 rounded-2xl space-y-3">
              <div>
                <span className="text-xs font-bold text-rose-300">HIGH — Nabate</span>
                <p className="text-[11px] text-slate-400 mt-0.5">Urgent critical beacon alarm.</p>
              </div>
              <Button
                variant="danger"
                size="sm"
                className="w-full text-xs"
                onClick={() => handleTestNotification('NABATE')}
              >
                Test Nabate Alarm
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Section 6: Connected Sessions */}
      {activeSection === 'devices' && (
        <div className="p-6 bg-slate-900/60 border border-slate-800 rounded-3xl space-y-4">
          <h2 className="text-base font-bold text-white">Active Synchronized Sessions</h2>

          <div className="space-y-2.5">
            <div className="p-3 bg-slate-950/60 border border-slate-800 rounded-2xl flex items-center justify-between text-xs">
              <div className="flex items-center gap-3">
                <Laptop className="w-5 h-5 text-emerald-400" />
                <div>
                  <p className="font-bold text-white">Web Desktop Browser (Current Session)</p>
                  <p className="text-[10px] text-slate-400">Authenticated as {currentUser.email}</p>
                </div>
              </div>
              <span className="text-emerald-400 font-mono font-bold">Online</span>
            </div>
          </div>
        </div>
      )}

      {/* Checkout Modal */}
      <Modal
        isOpen={!!selectedPlanForCheckout}
        onClose={() => setSelectedPlanForCheckout(null)}
        title="Confirm Plan Change"
        subtitle={`Updating profile plan to ${selectedPlanForCheckout?.name} (${selectedPlanForCheckout?.price}/${selectedPlanForCheckout?.period})`}
        maxWidth="md"
      >
        <form onSubmit={handleSimulatePayment} className="space-y-4">
          <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">Account:</span>
              <span className="text-white font-bold">{currentUser.name}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">Target Plan:</span>
              <span className="text-emerald-400 font-bold">{selectedPlanForCheckout?.name}</span>
            </div>
            <div className="flex justify-between text-sm font-bold pt-2 border-t border-slate-800">
              <span className="text-white">Amount:</span>
              <span className="text-emerald-400 font-mono">{selectedPlanForCheckout?.price}</span>
            </div>
          </div>

          <div className="space-y-3">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <CreditCard className="w-4 h-4 text-emerald-400" /> Payment Confirmation
            </label>
            <input
              type="text"
              required
              value={cardNumber}
              onChange={(e) => setCardNumber(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                value={cardExpiry}
                onChange={(e) => setCardExpiry(e.target.value)}
                placeholder="MM/YY"
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono"
              />
              <input
                type="text"
                required
                defaultValue="942"
                placeholder="CVC"
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-slate-400 pt-1">
            <Lock className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>Profile plan upgrade simulator.</span>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
            <Button
              variant="ghost"
              size="md"
              type="button"
              onClick={() => setSelectedPlanForCheckout(null)}
            >
              Cancel
            </Button>
            <Button variant="neon" size="md" type="submit" loading={isCheckingOut}>
              Confirm Plan Switch
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
