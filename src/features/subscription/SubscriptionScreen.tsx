import React from 'react';
import { useRadar } from '../../stores/RadarStore';
import { SUBSCRIPTION_PLANS } from '../../mock/demoData';
import { 
  Check, 
  Sparkles, 
  Crown, 
  ArrowRight,
  ShieldCheck,
  UserCheck
} from 'lucide-react';
import { Button } from '../../components/ui/Button';

export const SubscriptionScreen: React.FC = () => {
  const { currentPlanId, setActiveTab, currentUser } = useRadar();

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3 pt-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono font-bold">
          <Sparkles className="w-3.5 h-3.5" /> SMART RADAR PLANS
        </div>

        <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
          Available Subscription Tiers
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
          Review plan capabilities. To change or upgrade your tier, manage it directly inside your Profile settings.
        </p>

        <div className="pt-2">
          <Button
            variant="neon"
            size="md"
            onClick={() => setActiveTab('settings')}
          >
            <UserCheck className="w-4 h-4 mr-1.5" /> Manage & Change Subscription in Profile Settings →
          </Button>
        </div>
      </div>

      {/* Pricing Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
        {SUBSCRIPTION_PLANS.map((plan) => {
          const isCurrent = currentPlanId === plan.id;
          const isPlatinum = plan.id === 'platinum';

          return (
            <div
              key={plan.id}
              className={`relative rounded-3xl p-6 sm:p-7 flex flex-col justify-between transition-all duration-300 ${
                isPlatinum
                  ? 'bg-gradient-to-b from-purple-950/60 via-slate-900 to-slate-900 border-2 border-purple-500/80 shadow-2xl shadow-purple-950/50 md:-translate-y-2'
                  : isCurrent
                  ? 'bg-slate-900/90 border-2 border-emerald-500/80 shadow-neon-sm'
                  : 'bg-slate-900/50 border border-slate-800 hover:border-slate-700'
              }`}
            >
              {plan.badge && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span
                    className={`px-3 py-1 rounded-full text-[10px] font-black tracking-widest uppercase shadow-md flex items-center gap-1 ${
                      isPlatinum
                        ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-purple-500/50'
                        : 'bg-emerald-500 text-slate-950 shadow-neon-sm'
                    }`}
                  >
                    {isPlatinum && <Crown className="w-3 h-3" />}
                    {plan.badge}
                  </span>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <h3 className="text-xl font-black text-white">{plan.name}</h3>
                  <p className="text-xs text-slate-400 mt-1">{plan.tagline}</p>
                </div>

                <div className="flex items-baseline gap-1 py-2">
                  <span className="text-3xl sm:text-4xl font-extrabold text-white">
                    {plan.price}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">
                    /{plan.period}
                  </span>
                </div>

                <div className="space-y-2.5 pt-4 border-t border-slate-800">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Included capabilities:
                  </p>
                  {plan.features.map((feat, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                      <div className="p-0.5 rounded-full bg-emerald-500/20 text-emerald-400 shrink-0 mt-0.5">
                        <Check className="w-3 h-3" />
                      </div>
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-6 mt-6 border-t border-slate-800/80">
                {isCurrent ? (
                  <Button
                    variant="outline"
                    size="md"
                    className="w-full border-emerald-500/60 text-emerald-300"
                    disabled
                  >
                    ✓ Your Active Plan
                  </Button>
                ) : (
                  <Button
                    variant={isPlatinum ? 'neon' : 'primary'}
                    size="md"
                    className={`w-full ${isPlatinum ? 'bg-purple-500 text-white' : ''}`}
                    onClick={() => setActiveTab('settings')}
                  >
                    Change in Profile <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
