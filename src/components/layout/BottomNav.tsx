import React from 'react';
import { NavLink } from 'react-router-dom';
import { Flame, Home, Library, Search, User } from 'lucide-react';
import { YouTubeIcon } from '../ui/YouTubeIcon';

const NAV_ITEMS = [
  { to: '/home', label: 'Home', icon: Home },
  { to: '/search', label: 'Search', icon: Search },
  { to: '/trending', label: 'Trending', icon: Flame },
  { to: '/library', label: 'Library', icon: Library },
  { to: '/profile', label: 'Profile', icon: User },
];

export const BottomNav: React.FC = () => {
  return (
    <nav
      aria-label="Main navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-white/[0.07] bg-[#0B0816]/95 pb-safe backdrop-blur-xl md:hidden"
    >
      <div className="mx-auto flex h-[64px] max-w-md items-center justify-around px-2">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 rounded-xl px-3 py-1.5 text-[10px] font-semibold tracking-wide transition ${
                isActive ? 'text-[#C084FC]' : 'text-[#6B7280] hover:text-[#F8F7FC]'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span className="relative flex items-center justify-center">
                  <Icon className="h-[20px] w-[20px]" strokeWidth={isActive ? 2.4 : 1.9} />
                  {isActive && (
                    <span className="absolute -bottom-1 h-1 w-1 rounded-full bg-[#A855F7]" />
                  )}
                </span>
                <span>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
};

export const DesktopSidebar: React.FC = () => {
  return (
    <aside className="hidden md:flex md:w-60 md:shrink-0 md:flex-col md:border-r md:border-white/[0.07] md:bg-[#0B0816]/90 md:px-4 md:py-6">
      <div className="mb-8 px-2">
        <div className="flex items-center gap-2.5">
          <img src="/dv-icon.png" alt="DV MUSIC" className="h-9 w-9 rounded-xl object-cover" />
          <div>
            <p className="font-display text-base font-bold tracking-wider text-white">
              DV <span className="text-[#C084FC]">MUSIC</span>
            </p>
            <p className="text-[10px] text-[#9CA3AF]">Your Music. Your World.</p>
          </div>
        </div>
      </div>

      <nav className="space-y-1">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                isActive
                  ? 'bg-purple-600/20 text-[#C084FC]'
                  : 'text-[#9CA3AF] hover:bg-white/[0.04] hover:text-white'
              }`
            }
          >
            <Icon className="h-[18px] w-[18px]" />
            <span>{label}</span>
          </NavLink>
        ))}
        <NavLink
          to="/youtube"
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
              isActive
                ? 'bg-rose-500/20 text-rose-300'
                : 'text-[#9CA3AF] hover:bg-white/[0.04] hover:text-white'
            }`
          }
        >
          <YouTubeIcon className="h-[18px] w-[18px] text-rose-400" />
          <span>YouTube Songs</span>
        </NavLink>
      </nav>
    </aside>
  );
};
