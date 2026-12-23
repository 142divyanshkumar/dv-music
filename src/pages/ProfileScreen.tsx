import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ChevronRight,
  Clock,
  Edit3,
  Heart,
  ListMusic,
  LogOut,
  Settings,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLibrary } from '../context/LibraryContext';
import { useToast } from '../context/ToastContext';
import { isFirebaseConfigured } from '../lib/firebase';

export const ProfileScreen: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout, updateProfile } = useAuth();
  const { favouriteIds, playlists, recentlyPlayed } = useLibrary();
  const { showToast } = useToast();

  const [editing, setEditing] = useState(false);
  const [nameInput, setNameInput] = useState(user?.displayName ?? '');

  if (!user) return null;

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (nameInput.trim().length < 2) return;
    await updateProfile({ displayName: nameInput.trim() });
    setEditing(false);
    showToast('Profile name updated');
  };

  const handleLogout = async () => {
    await logout();
    showToast('Signed out of DV MUSIC', 'info');
    navigate('/login', { replace: true });
  };

  return (
    <div className="animate-dv-enter space-y-6">
      <header className="dv-surface rounded-3xl p-6">
        <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#7C3AED] to-[#C084FC] font-display text-2xl font-bold text-white shadow-[0_14px_34px_rgba(124,58,237,0.45)]">
            {user.photoInitials}
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            {editing ? (
              <form onSubmit={handleSaveName} className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-sm text-white focus:border-[#A855F7] focus:outline-none"
                />
                <div className="flex gap-2">
                  <button type="submit" className="dv-btn-primary rounded-xl px-4 py-2 text-xs font-bold">
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditing(false)}
                    className="rounded-xl bg-white/5 px-3 py-2 text-xs text-[#9CA3AF]"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div className="flex items-center justify-center gap-2 sm:justify-start">
                <h1 className="truncate font-display text-2xl font-bold text-white">
                  {user.displayName}
                </h1>
                <button
                  type="button"
                  onClick={() => {
                    setNameInput(user.displayName);
                    setEditing(true);
                  }}
                  aria-label="Edit display name"
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-white/5 text-[#9CA3AF] hover:text-white"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
            <p className="text-xs text-[#9CA3AF]">{user.email}</p>
            <div className="inline-flex items-center gap-1.5 pt-1 text-[11px] font-medium text-[#C084FC]">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>
                {isFirebaseConfigured && !user.isDemo
                  ? 'Firebase Cloud Account'
                  : user.isDemo
                    ? 'Guest Preview Mode'
                    : 'Local Offline Account'}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-3 border-t border-white/10 pt-5 text-center">
          <div>
            <p className="font-display text-xl font-bold text-white">{favouriteIds.length}</p>
            <p className="text-[11px] text-[#9CA3AF]">Favourites</p>
          </div>
          <div>
            <p className="font-display text-xl font-bold text-white">{playlists.length}</p>
            <p className="text-[11px] text-[#9CA3AF]">Playlists</p>
          </div>
          <div>
            <p className="font-display text-xl font-bold text-white">{recentlyPlayed.length}</p>
            <p className="text-[11px] text-[#9CA3AF]">Played</p>
          </div>
        </div>
      </header>

      <section className="dv-surface divide-y divide-white/[0.06] overflow-hidden rounded-3xl">
        {[
          { to: '/favourites', icon: Heart, label: 'Favourite Songs' },
          { to: '/playlists', icon: ListMusic, label: 'Manage Playlists' },
          { to: '/recent', icon: Clock, label: 'Recently Played History' },
          { to: '/settings', icon: Settings, label: 'App Settings' },
        ].map(({ to, icon: Icon, label }) => (
          <Link
            key={to}
            to={to}
            className="flex items-center gap-3.5 px-5 py-4 text-sm font-medium text-[#F8F7FC] transition hover:bg-white/[0.04]"
          >
            <Icon className="h-4 w-4 text-[#C084FC]" />
            <span className="flex-1">{label}</span>
            <ChevronRight className="h-4 w-4 text-[#6B7280]" />
          </Link>
        ))}
      </section>

      <button
        type="button"
        onClick={handleLogout}
        className="flex w-full items-center justify-center gap-2 rounded-2xl border border-rose-500/25 bg-rose-500/10 py-3.5 text-sm font-semibold text-rose-300 transition hover:bg-rose-500/20"
      >
        <LogOut className="h-4 w-4" />
        <span>Sign Out</span>
      </button>
    </div>
  );
};
