import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { App as CapApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LibraryProvider } from './context/LibraryContext';
import { PlayerProvider, usePlayer } from './context/PlayerContext';
import { ToastProvider } from './context/ToastContext';
import { YouTubeProvider } from './context/YouTubeContext';
import { initializeNativeShell } from './lib/native';
import { AppShell } from './components/layout/AppShell';
import { YouTubePlayerOverlay } from './components/youtube/YouTubePlayerOverlay';
import { SplashScreen } from './pages/SplashScreen';
import { OnboardingScreen } from './pages/OnboardingScreen';
import { LoginScreen } from './pages/LoginScreen';
import { RegisterScreen } from './pages/RegisterScreen';
import { HomeScreen } from './pages/HomeScreen';
import { SearchScreen } from './pages/SearchScreen';
import { TrendingScreen } from './pages/TrendingScreen';
import { CategoriesScreen } from './pages/CategoriesScreen';
import { ArtistDetailsScreen } from './pages/ArtistDetailsScreen';
import { AlbumDetailsScreen } from './pages/AlbumDetailsScreen';
import { PlaylistScreen } from './pages/PlaylistScreen';
import { FavouritesScreen } from './pages/FavouritesScreen';
import { RecentlyPlayedScreen } from './pages/RecentlyPlayedScreen';
import { LibraryScreen } from './pages/LibraryScreen';
import { ProfileScreen } from './pages/ProfileScreen';
import { SettingsScreen } from './pages/SettingsScreen';
import { YouTubeScreen } from './pages/YouTubeScreen';

const ProtectedLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#07060D] text-sm text-[#9CA3AF]">
        Loading DV MUSIC...
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return <AppShell>{children}</AppShell>;
};

const NativeBackHandler: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isPlayerOpen, closePlayer } = usePlayer();

  useEffect(() => {
    initializeNativeShell();
  }, []);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    let removeListener: (() => void) | undefined;
    CapApp.addListener('backButton', ({ canGoBack }) => {
      if (isPlayerOpen) {
        closePlayer();
      } else if (location.pathname === '/home' || location.pathname === '/login') {
        CapApp.exitApp();
      } else if (canGoBack) {
        navigate(-1);
      } else {
        navigate('/home');
      }
    }).then((handle) => {
      removeListener = () => {
        handle.remove().catch(() => undefined);
      };
    });
    return () => {
      if (removeListener) removeListener();
    };
  }, [isPlayerOpen, closePlayer, location.pathname, navigate]);

  return null;
};

const AppRoutes: React.FC = () => (
  <>
    <NativeBackHandler />
    <Routes>
      <Route path="/" element={<SplashScreen />} />
      <Route path="/onboarding" element={<OnboardingScreen />} />
      <Route path="/login" element={<LoginScreen />} />
      <Route path="/register" element={<RegisterScreen />} />

      <Route
        path="/home"
        element={
          <ProtectedLayout>
            <HomeScreen />
          </ProtectedLayout>
        }
      />
      <Route
        path="/search"
        element={
          <ProtectedLayout>
            <SearchScreen />
          </ProtectedLayout>
        }
      />
      <Route
        path="/trending"
        element={
          <ProtectedLayout>
            <TrendingScreen />
          </ProtectedLayout>
        }
      />
      <Route
        path="/categories"
        element={
          <ProtectedLayout>
            <CategoriesScreen />
          </ProtectedLayout>
        }
      />
      <Route
        path="/artist/:id"
        element={
          <ProtectedLayout>
            <ArtistDetailsScreen />
          </ProtectedLayout>
        }
      />
      <Route
        path="/album/:id"
        element={
          <ProtectedLayout>
            <AlbumDetailsScreen />
          </ProtectedLayout>
        }
      />
      <Route
        path="/playlists"
        element={
          <ProtectedLayout>
            <PlaylistScreen />
          </ProtectedLayout>
        }
      />
      <Route
        path="/playlists/:id"
        element={
          <ProtectedLayout>
            <PlaylistScreen />
          </ProtectedLayout>
        }
      />
      <Route
        path="/favourites"
        element={
          <ProtectedLayout>
            <FavouritesScreen />
          </ProtectedLayout>
        }
      />
      <Route
        path="/recent"
        element={
          <ProtectedLayout>
            <RecentlyPlayedScreen />
          </ProtectedLayout>
        }
      />
      <Route
        path="/library"
        element={
          <ProtectedLayout>
            <LibraryScreen />
          </ProtectedLayout>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedLayout>
            <ProfileScreen />
          </ProtectedLayout>
        }
      />
      <Route
        path="/settings"
        element={
          <ProtectedLayout>
            <SettingsScreen />
          </ProtectedLayout>
        }
      />
      <Route
        path="/youtube"
        element={
          <ProtectedLayout>
            <YouTubeScreen />
          </ProtectedLayout>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </>
);

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <LibraryProvider>
            <PlayerProvider>
              <YouTubeProvider>
                <AppRoutes />
                <YouTubePlayerOverlay />
              </YouTubeProvider>
            </PlayerProvider>
          </LibraryProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
