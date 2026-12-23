import React from 'react';
import { BottomNav, DesktopSidebar } from './BottomNav';
import { MiniPlayer } from './MiniPlayer';
import { FullPlayerModal } from '../player/FullPlayerModal';

interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  return (
    <div className="dv-ambient-bg flex min-h-screen w-full text-[#F8F7FC]">
      <DesktopSidebar />
      <main className="relative mx-auto w-full max-w-5xl flex-1 overflow-y-auto px-4 pb-[156px] pt-[calc(1rem+var(--safe-top))] md:px-8 md:pb-28 md:pt-8">
        {children}
      </main>
      <MiniPlayer />
      <BottomNav />
      <FullPlayerModal />
    </div>
  );
};
