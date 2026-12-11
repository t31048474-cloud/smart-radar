import React, { useState } from 'react';
import { Radar, MapPin, Users, CheckCircle2, ChevronRight, ChevronLeft, Sparkles } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { useRadar } from '../../stores/RadarStore';
import { LanguageSelector } from '../../components/ui/LanguageSelector';

interface OnboardingScreenProps {
  onComplete: () => void;
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({ onComplete }) => {
  const { t } = useRadar();
  const [currentStep, setCurrentStep] = useState<number>(0);

  const slides = [
    {
      badge: t('onboardingSlide1Badge'),
      title: t('onboardingSlide1Title'),
      subtitle: t('onboardingSlide1Subtitle'),
      description: t('onboardingSlide1Desc'),
      icon: Radar,
      iconColor: 'text-emerald-400',
      bgGlow: 'from-emerald-500/20 to-transparent',
      illustration: (
        <div className="relative w-64 h-64 mx-auto flex items-center justify-center">
          {/* Animated concentric rings */}
          <div className="absolute inset-0 rounded-full border border-emerald-500/20 animate-ping-slow" />
          <div className="absolute inset-6 rounded-full border border-emerald-500/30 animate-pulse" />
          <div className="absolute inset-14 rounded-full border border-emerald-500/40" />
          <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-400 flex items-center justify-center shadow-neon">
            <Radar className="w-8 h-8 text-emerald-400 animate-spin" style={{ animationDuration: '8s' }} />
          </div>
          {/* Orbital nodes */}
          <div className="absolute top-4 right-12 px-3 py-1 bg-slate-900/90 border border-emerald-500/50 rounded-full text-xs font-mono text-emerald-300 shadow-neon-sm animate-float">
            🛒 Market 120m
          </div>
          <div className="absolute bottom-6 left-8 px-3 py-1 bg-slate-900/90 border border-amber-500/50 rounded-full text-xs font-mono text-amber-300 shadow-sm animate-float" style={{ animationDelay: '1.5s' }}>
            💊 Pharmacy 450m
          </div>
        </div>
      ),
    },
    {
      badge: t('onboardingSlide2Badge'),
      title: t('onboardingSlide2Title'),
      subtitle: t('onboardingSlide2Subtitle'),
      description: t('onboardingSlide2Desc'),
      icon: MapPin,
      iconColor: 'text-sky-400',
      bgGlow: 'from-sky-500/20 to-transparent',
      illustration: (
        <div className="relative w-64 h-64 mx-auto flex items-center justify-center">
          <div className="absolute w-56 h-56 rounded-full border-2 border-dashed border-sky-500/40 animate-spin" style={{ animationDuration: '40s' }} />
          <div className="w-36 h-36 rounded-full bg-sky-500/10 border border-sky-500/50 flex flex-col items-center justify-center p-2 text-center">
            <span className="text-2xl mb-1">📍</span>
            <span className="text-xs font-bold text-sky-300">Geofence Active</span>
            <span className="text-[10px] text-slate-400">100m Radius</span>
          </div>
          <div className="absolute bottom-2 right-4 bg-slate-900 border border-emerald-400 p-2.5 rounded-xl text-xs flex items-center gap-2 shadow-neon-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-slate-200 font-medium">Entering Store Zone</span>
          </div>
        </div>
      ),
    },
    {
      badge: t('onboardingSlide3Badge'),
      title: t('onboardingSlide3Title'),
      subtitle: t('onboardingSlide3Subtitle'),
      description: t('onboardingSlide3Desc'),
      icon: Users,
      iconColor: 'text-purple-400',
      bgGlow: 'from-purple-500/20 to-transparent',
      illustration: (
        <div className="relative w-64 h-64 mx-auto flex flex-col justify-center gap-3">
          <div className="bg-slate-900/90 border border-emerald-500/60 p-3 rounded-xl flex items-center justify-between shadow-neon-sm">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-full bg-emerald-500/20 text-emerald-300 flex items-center justify-center font-bold text-xs">A</span>
              <div>
                <p className="text-xs font-bold text-slate-200">Alex (Closest)</p>
                <p className="text-[10px] text-emerald-400">120 m away</p>
              </div>
            </div>
            <span className="text-[10px] px-2 py-0.5 bg-emerald-500/20 text-emerald-300 font-semibold rounded-md">Optimal</span>
          </div>
          <div className="bg-slate-900/60 border border-slate-800 p-2.5 rounded-xl flex items-center justify-between opacity-70">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-full bg-slate-800 text-slate-400 flex items-center justify-center font-bold text-xs">M</span>
              <div>
                <p className="text-xs font-medium text-slate-300">Maria</p>
                <p className="text-[10px] text-slate-500">1.2 km away</p>
              </div>
            </div>
          </div>
          <div className="bg-slate-900/40 border border-slate-800/60 p-2 rounded-xl flex items-center justify-between opacity-50">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-full bg-slate-800 text-slate-500 flex items-center justify-center font-bold text-xs">D</span>
              <div>
                <p className="text-xs font-medium text-slate-400">Daniel</p>
                <p className="text-[10px] text-slate-600">2.1 km away</p>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      badge: t('onboardingSlide4Badge'),
      title: t('onboardingSlide4Title'),
      subtitle: t('onboardingSlide4Subtitle'),
      description: t('onboardingSlide4Desc'),
      icon: CheckCircle2,
      iconColor: 'text-emerald-400',
      bgGlow: 'from-emerald-500/25 to-transparent',
      illustration: (
        <div className="relative w-64 h-64 mx-auto flex flex-col items-center justify-center text-center">
          <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-950 border border-emerald-500/60 flex items-center justify-center shadow-neon mb-4">
            <Sparkles className="w-12 h-12 text-emerald-400 animate-pulse" />
          </div>
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-mono">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            {t('radarStatusActive')}
          </div>
        </div>
      ),
    },
  ];

  const currentSlide = slides[currentStep];

  const handleNext = () => {
    if (currentStep < slides.length - 1) {
      setCurrentStep((prev) => prev + 1);
    } else {
      onComplete();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950 p-4 sm:p-6 overflow-hidden">
      {/* Background radial gradient glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(34,197,94,0.15),rgba(255,255,255,0))]" />
      <div className="absolute inset-0 radar-grid-bg opacity-30" />

      {/* Main Onboarding Card */}
      <div className="relative w-full max-w-lg bg-slate-900/90 border border-slate-800/80 rounded-3xl p-6 sm:p-10 shadow-2xl backdrop-blur-xl flex flex-col justify-between min-h-[580px] z-10">
        {/* Top bar with slide indicators, Language selector, and Skip button */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            {slides.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentStep(idx)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === currentStep
                    ? 'w-8 bg-emerald-400 shadow-neon-sm'
                    : 'w-2 bg-slate-700 hover:bg-slate-600'
                }`}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <LanguageSelector compact />
            <button
              onClick={onComplete}
              className="text-xs font-semibold text-slate-400 hover:text-white transition-colors px-2.5 py-1 rounded-lg hover:bg-slate-800"
            >
              {t('btnSkipIntro')}
            </button>
          </div>
        </div>

        {/* Slide Content */}
        <div className="my-6 text-center">
          <span className="inline-block px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-[10px] font-bold tracking-widest text-emerald-400 uppercase mb-4">
            {currentSlide.badge}
          </span>

          {/* Illustration View */}
          <div className="mb-6">{currentSlide.illustration}</div>

          {/* Text Content */}
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            {currentSlide.title}
          </h2>
          <p className="text-emerald-400 font-semibold text-sm sm:text-base mt-1">
            {currentSlide.subtitle}
          </p>
          <p className="text-xs sm:text-sm text-slate-400 mt-3 max-w-md mx-auto leading-relaxed">
            {currentSlide.description}
          </p>
        </div>

        {/* Bottom Actions */}
        <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-800/80">
          {currentStep > 0 ? (
            <Button variant="outline" size="md" onClick={handlePrev}>
              <ChevronLeft className="w-4 h-4" /> {t('btnBack')}
            </Button>
          ) : (
            <div />
          )}

          {currentStep === slides.length - 1 ? (
            <Button variant="neon" size="lg" className="w-full sm:w-auto" onClick={onComplete}>
              {t('btnGetStarted')} <ChevronRight className="w-5 h-5 ml-1" />
            </Button>
          ) : (
            <Button variant="primary" size="md" onClick={handleNext}>
              {t('btnNext')} <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
