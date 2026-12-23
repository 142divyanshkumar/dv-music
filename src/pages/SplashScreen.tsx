import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { DVLogo } from '../components/brand/DVLogo';

export const SplashScreen: React.FC = () => {
  const navigate = useNavigate();
  const { user, loading, hasCompletedOnboarding } = useAuth();

  useEffect(() => {
    if (loading) return;
    const timer = window.setTimeout(() => {
      if (user) {
        navigate('/home', { replace: true });
      } else if (!hasCompletedOnboarding) {
        navigate('/onboarding', { replace: true });
      } else {
        navigate('/login', { replace: true });
      }
    }, 1350);
    return () => window.clearTimeout(timer);
  }, [user, loading, hasCompletedOnboarding, navigate]);

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#07060D] px-6 text-center">
      {/* Soft obsidian violet backdrop aura */}
      <div className="animate-dv-glow pointer-events-none absolute h-72 w-72 rounded-full bg-purple-600/25 blur-[96px]" />
      <img
        src="/artwork/hero-waves.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20 mix-blend-screen"
      />

      <div className="animate-dv-enter relative flex flex-col items-center">
        <DVLogo size={96} className="mb-6" />
        <h1 className="font-display text-4xl font-bold tracking-[0.12em] text-white">
          DV <span className="text-[#C084FC]">MUSIC</span>
        </h1>
        <p className="mt-2.5 text-sm font-medium tracking-[0.16em] uppercase text-[#9CA3AF]">
          Your Music. Your World.
        </p>

        <div className="mt-12 flex items-center gap-1.5" aria-label="Loading">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#C084FC]" style={{ animationDelay: '0ms' }} />
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#A855F7]" style={{ animationDelay: '180ms' }} />
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#7C3AED]" style={{ animationDelay: '360ms' }} />
        </div>
      </div>
    </div>
  );
};
