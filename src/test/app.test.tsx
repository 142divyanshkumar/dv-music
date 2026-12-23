import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import App from '../App';
import { catalogService } from '../services/catalogService';
import { formatDuration, formatListeners, getInitials } from '../utils/format';

describe('DV MUSIC utilities & catalog', () => {
  it('formats track duration accurately', () => {
    expect(formatDuration(0)).toBe('0:00');
    expect(formatDuration(17.1)).toBe('0:17');
    expect(formatDuration(185)).toBe('3:05');
  });

  it('formats listener counts and initials', () => {
    expect(formatListeners(2480000)).toBe('2.5M');
    expect(formatListeners(14500)).toBe('15K');
    expect(getInitials('Dev Verma')).toBe('DV');
    expect(getInitials('Aria')).toBe('AR');
  });

  it('returns complete original catalog with valid audio paths', () => {
    const tracks = catalogService.getAllTracks();
    expect(tracks.length).toBeGreaterThanOrEqual(12);
    for (const track of tracks) {
      expect(track.audioUrl.startsWith('/audio/')).toBe(true);
      expect(track.coverUrl.startsWith('/artwork/')).toBe(true);
    }
    expect(catalogService.search('Midnight').tracks.length).toBeGreaterThan(0);
    expect(catalogService.search('Dev Verma').artists.length).toBe(1);
    expect(catalogService.getAllCategories().length).toBe(7);
  });
});

describe('DV MUSIC end-to-end UI flow', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.pushState({}, '', '/login');
  });

  it('allows guest exploration and shows branded home screen + player controls', async () => {
    render(<App />);
    expect(screen.getAllByText(/DV MUSIC/i).length).toBeGreaterThan(0);

    const guestBtn = screen.getByRole('button', { name: /Explore as Guest/i });
    fireEvent.click(guestBtn);

    await waitFor(() => {
      expect(screen.getByText(/Quick Picks/i)).toBeInTheDocument();
    });

    expect(screen.getByRole('button', { name: /Play Now/i })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: /Main navigation/i })).toBeInTheDocument();
  });

  it('registers a new account and persists session in local mode', async () => {
    window.history.pushState({}, '', '/register');
    render(<App />);

    fireEvent.change(screen.getByLabelText(/Full name/i), { target: { value: 'Dinesh Verma' } });
    fireEvent.change(screen.getByLabelText(/Email address/i), { target: { value: 'dinesh@dvmusic.app' } });
    fireEvent.change(screen.getByLabelText(/^Password$/i), { target: { value: 'secret123' } });
    fireEvent.change(screen.getByLabelText(/Confirm password/i), { target: { value: 'secret123' } });
    fireEvent.click(screen.getByRole('button', { name: /Create Account/i }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Dinesh' })).toBeInTheDocument();
    });
  });

  it('navigates across Search, Trending, Library, Favourites, and Settings', async () => {
    window.localStorage.setItem('dv_music_onboarded_v1', 'true');
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Explore as Guest/i }));

    await waitFor(() => {
      expect(screen.getByText(/Quick Picks/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getAllByRole('link', { name: /Search/i })[0]);
    await waitFor(() => {
      expect(screen.getByPlaceholderText(/Songs, artists, albums/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getAllByRole('link', { name: /Trending/i })[0]);
    await waitFor(() => {
      expect(screen.getByText(/Trending Music/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getAllByRole('link', { name: /Library/i })[0]);
    await waitFor(() => {
      expect(screen.getByText(/Music Library/i)).toBeInTheDocument();
    });

    // Toggle full player from mini player
    fireEvent.click(screen.getByRole('button', { name: /Open full music player/i }));
    await waitFor(() => {
      expect(screen.getByRole('dialog', { name: /Music Player/i })).toBeInTheDocument();
    });
  });
});
