import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Bell, Database, Info, KeyRound, LogOut, Sliders, Trash2 } from 'lucide-react';
import { YouTubeIcon } from '../components/ui/YouTubeIcon';
import { useAuth } from '../context/AuthContext';
import { useLibrary } from '../context/LibraryContext';
import { useToast } from '../context/ToastContext';
import { useYouTube } from '../context/YouTubeContext';
import { isFirebaseConfigured } from '../lib/firebase';
import type { AudioQuality } from '../types/music';
import { DVLogo } from '../components/brand/DVLogo';

const QUALITIES: { value: AudioQuality; label: string; desc: string }[] = [
  { value: 'standard', label: 'Standard', desc: '96 kbps — saves mobile data' },
  { value: 'high', label: 'High', desc: '192 kbps — balanced studio clarity' },
  { value: 'lossless', label: 'Lossless', desc: 'WAV / FLAC — maximum fidelity' },
];

export const SettingsScreen: React.FC = () => {
  const navigate = useNavigate();
  const { user, updateProfile, logout } = useAuth();
  const { clearRecentlyPlayed } = useLibrary();
  const { apiKey, keyFromEnv, setApiKey, clearApiKey } = useYouTube();
  const { showToast } = useToast();
  const [ytKeyInput, setYtKeyInput] = useState('');

  if (!user) return null;
  const s = user.settings;

  const setSetting = async <K extends keyof typeof s>(key: K, value: (typeof s)[K]) => {
    await updateProfile({ settings: { ...s, [key]: value } });
    showToast('Settings saved');
  };

  return (
    <div className="animate-dv-enter space-y-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="Go back"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.06] text-white hover:bg-white/10"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Settings</h1>
          <p className="text-xs text-[#9CA3AF]">Playback, storage & account preferences</p>
        </div>
      </div>

      {/* Audio quality */}
      <section className="dv-surface space-y-3 rounded-3xl p-5">
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <Sliders className="h-4 w-4 text-[#C084FC]" />
          <h2>Streaming Quality</h2>
        </div>
        <div className="space-y-2">
          {QUALITIES.map((q) => {
            const active = s.audioQuality === q.value;
            return (
              <button
                key={q.value}
                type="button"
                onClick={() => setSetting('audioQuality', q.value)}
                className={`flex w-full items-center justify-between rounded-2xl p-3 text-left transition ${
                  active
                    ? 'border border-[#A855F7]/50 bg-purple-600/20'
                    : 'border border-white/5 bg-white/[0.02] hover:bg-white/[0.05]'
                }`}
              >
                <div>
                  <p className="text-sm font-semibold text-white">{q.label}</p>
                  <p className="text-xs text-[#9CA3AF]">{q.desc}</p>
                </div>
                <span
                  className={`h-4 w-4 rounded-full border-2 ${
                    active ? 'border-[#C084FC] bg-[#9333EA]' : 'border-white/25'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </section>

      {/* Playback toggles */}
      <section className="dv-surface divide-y divide-white/[0.06] rounded-3xl px-5">
        {[
          {
            key: 'autoplay' as const,
            label: 'Autoplay Next Track',
            desc: 'Continuously play queued songs seamlessly',
            value: s.autoplay,
          },
          {
            key: 'crossfade' as const,
            label: 'Smooth Crossfade',
            desc: 'Blend transitions between tracks gently',
            value: s.crossfade,
          },
          {
            key: 'dataSaver' as const,
            label: 'Data Saver',
            desc: 'Reduce background artwork and prefetch use',
            value: s.dataSaver,
          },
          {
            key: 'notifications' as const,
            label: 'Playback Notifications',
            desc: 'Show lock-screen media controls on Android',
            value: s.notifications,
            icon: Bell,
          },
        ].map(({ key, label, desc, value }) => (
          <div key={key} className="flex items-center justify-between gap-4 py-4">
            <div>
              <p className="text-sm font-semibold text-white">{label}</p>
              <p className="text-xs text-[#9CA3AF]">{desc}</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={value}
              aria-label={label}
              onClick={() => setSetting(key, !value)}
              className={`relative h-7 w-12 shrink-0 rounded-full transition ${
                value ? 'bg-[#9333EA]' : 'bg-white/15'
              }`}
            >
              <span
                className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${
                  value ? 'left-6' : 'left-1'
                }`}
              />
            </button>
          </div>
        ))}
      </section>

      {/* Storage & backend status */}
      <section className="dv-surface space-y-3 rounded-3xl p-5">
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <Database className="h-4 w-4 text-[#C084FC]" />
          <h2>Backend & Storage</h2>
        </div>
        <p className="text-xs leading-relaxed text-[#9CA3AF]">
          {isFirebaseConfigured
            ? 'Live Firebase Authentication and Cloud Firestore rules are active.'
            : 'Running in zero-cost offline-first mode. Add your Firebase Web App credentials in .env to enable live cloud sync across devices.'}
        </p>
        <button
          type="button"
          onClick={clearRecentlyPlayed}
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-[#E5E7EB] hover:bg-white/10"
        >
          <Trash2 className="h-3.5 w-3.5 text-[#C084FC]" />
          <span>Clear Recently Played History</span>
        </button>
      </section>

      {/* YouTube API v3 */}
      <section className="dv-surface space-y-3 rounded-3xl p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <YouTubeIcon className="h-4 w-4 text-rose-400" />
            <h2>YouTube Data API v3</h2>
          </div>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
              apiKey
                ? 'bg-emerald-500/15 text-emerald-300'
                : 'bg-white/10 text-[#9CA3AF]'
            }`}
          >
            {apiKey ? (keyFromEnv ? 'Env Active' : 'Saved') : 'Not Set'}
          </span>
        </div>
        <p className="text-xs leading-relaxed text-[#9CA3AF]">
          Enables searching Hindi, Punjabi, English & trending songs online via YouTube Data API v3 (free 10,000 units/day quota). Stored only locally on this device.
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!ytKeyInput.trim()) return;
            setApiKey(ytKeyInput.trim());
            setYtKeyInput('');
          }}
          className="flex flex-col gap-2 sm:flex-row"
        >
          <div className="relative flex-1">
            <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6B7280]" />
            <input
              type="password"
              value={ytKeyInput}
              onChange={(e) => setYtKeyInput(e.target.value)}
              placeholder="Paste AIza... YouTube API key"
              aria-label="YouTube Data API v3 key"
              className="w-full rounded-xl border border-white/10 bg-white/[0.04] py-2.5 pl-9 pr-3 text-xs text-white placeholder-[#6B7280] focus:border-[#A855F7] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={!ytKeyInput.trim()}
            className="dv-btn-primary rounded-xl px-4 py-2.5 text-xs font-bold disabled:opacity-45"
          >
            Save
          </button>
          {apiKey && !keyFromEnv && (
            <button
              type="button"
              onClick={clearApiKey}
              className="rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/15"
            >
              Remove
            </button>
          )}
        </form>
      </section>

      {/* About */}
      <section className="dv-surface flex items-center justify-between rounded-3xl p-5">
        <div className="flex items-center gap-3">
          <DVLogo size={42} />
          <div>
            <p className="font-display text-sm font-bold text-white">DV MUSIC</p>
            <p className="text-xs text-[#9CA3AF]">Your Music. Your World. • v1.0.0</p>
            <p className="mt-0.5 flex items-center gap-1 text-[10px] text-[#6B7280]">
              <Info className="h-3 w-3" />
              <span>Android ID: com.dv.music</span>
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={async () => {
            await logout();
            navigate('/login', { replace: true });
          }}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-500/10 text-rose-400 hover:bg-rose-500/20"
          aria-label="Sign out"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </section>
    </div>
  );
};
