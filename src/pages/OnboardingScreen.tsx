import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Disc3, Headphones, ListMusic } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { DVLogo } from '../components/brand/DVLogo';

const SLIDES = [
  {
    icon: Headphones,
    title: 'Pure Sound, Always With You',
    description:
      'Stream studio-crafted playlists, trending tracks, and curated moods in an interface designed for zero distraction.',
    artwork: '/artwork/midnight-pulse.jpg',
  },
  {
    icon: ListMusic,
    title: 'Curate Your Personal Library',
    description:
      'Like favourite tracks, build unlimited custom playlists, and revisit your recently played history across sessions.',
    artwork: '/artwork/velvet-horizon.jpg',
  },
  {
    icon: Disc3,
    title: 'Made for Mobile Flow',
    description:
      'Smooth lock-screen controls, instant mini-player access, shuffle, repeat, and crisp dark aesthetics crafted for Android.',
    artwork: '/artwork/synth-odyssey.jpg',
  },
];

export const OnboardingScreen: React.FC = () => {
  const [step, setStep] = useState(0);
  const navigate = useNavigate();
  const { completeOnboarding } = useAuth();

  const slide = SLIDES[step];
  const Icon = slide.icon;

  const finish = () => {
    completeOnboarding();
    navigate('/login', { replace: true });
  };

  const handleNext = () => {
    if (step < SLIDES.length - 1) {
      setStep((s) => s + 1);
    } else {
      finish();
    }
  };

  return (
    <div className="dv-ambient-bg flex min-h-screen flex-col justify-between px-6 pb-[calc(2rem+var(--safe-bottom))] pt-[calc(1.25rem+var(--safe-top))]">
      <header className="mx-auto flex w-full max-w-md items-center justify-between">
        <DVLogo size={36} showWordmark />
        <button
          type="button"
          onClick={finish}
          className="rounded-full px-3 py-1.5 text-xs font-semibold text-[#9CA3AF] transition hover:text-white"
        >
          Skip
        </button>
      </header>

      <div key={step} className="animate-dv-enter mx-auto my-6 flex w-full max-w-md flex-col items-center text-center">
        <div className="relative mb-8 aspect-square w-64 max-w-[78vw] overflow-hidden rounded-[2rem] shadow-[0_30px_70px_-15px_rgba(124,58,237,0.5)] ring-1 ring-white/15">
          <img src={slide.artwork} alt={slide.title} className="h-full w-full object-cover" />
          <div className="absolute bottom-4 right-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0B0816]/85 text-[#C084FC] backdrop-blur-md ring-1 ring-white/15">
            <Icon className="h-6 w-6" />
          </div>
        </div>

        <h1 className="font-display text-3xl font-bold leading-tight tracking-tight text-white">
          {slide.title}
        </h1>
        <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#9CA3AF]">
          {slide.description}
        </p>
      </div>

      <footer className="mx-auto w-full max-w-md space-y-6">
        <div className="flex items-center justify-center gap-2">
          {SLIDES.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setStep(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx === step ? 'w-8 bg-[#A855F7]' : 'w-2 bg-white/20'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={handleNext}
          className="dv-btn-primary flex w-full items-center justify-center gap-2 rounded-2xl py-4 text-sm font-bold tracking-wide"
        >
          <span>{step === SLIDES.length - 1 ? 'Get Started' : 'Continue'}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </footer>
    </div>
  );
};
