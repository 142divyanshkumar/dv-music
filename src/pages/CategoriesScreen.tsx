import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Play } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import { catalogService } from '../services/catalogService';
import type { Track } from '../types/music';
import { SongRow } from '../components/music/SongRow';
import { AddToPlaylistSheet } from '../components/music/AddToPlaylistSheet';

export const CategoriesScreen: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const categories = catalogService.getAllCategories();
  const initialId = params.get('id') || categories[0]?.id || '';
  const [activeId, setActiveId] = useState(initialId);
  const [playlistTrack, setPlaylistTrack] = useState<Track | null>(null);
  const { playTrack } = usePlayer();

  useEffect(() => {
    const paramId = params.get('id');
    if (paramId && categories.some((c) => c.id === paramId)) {
      setActiveId(paramId);
    }
  }, [params, categories]);

  const activeCategory = categories.find((c) => c.id === activeId) ?? categories[0];
  const tracks = activeCategory ? catalogService.getTracksByCategory(activeCategory.id) : [];

  const selectCategory = (id: string) => {
    setActiveId(id);
    setParams({ id });
  };

  return (
    <div className="animate-dv-enter space-y-6">
      <header>
        <h1 className="font-display text-2xl font-bold tracking-tight text-white">
          Music Categories
        </h1>
        <p className="mt-1 text-sm text-[#9CA3AF]">
          Explore curated sounds tuned to every mood.
        </p>
      </header>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {categories.map((cat) => {
          const selected = cat.id === activeCategory?.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => selectCategory(cat.id)}
              style={{
                background: `linear-gradient(135deg, ${cat.gradientFrom}, ${cat.gradientTo})`,
              }}
              className={`relative h-24 overflow-hidden rounded-2xl p-3.5 text-left transition ${
                selected ? 'ring-2 ring-white shadow-xl' : 'ring-1 ring-white/10 opacity-85 hover:opacity-100'
              }`}
            >
              <p className="relative z-10 font-display text-sm font-bold text-white">{cat.name}</p>
              <p className="relative z-10 mt-0.5 max-w-[75%] text-[10px] text-white/80 line-clamp-2">
                {cat.tagline}
              </p>
              <img
                src={cat.coverUrl}
                alt=""
                aria-hidden="true"
                className="absolute -bottom-3 -right-3 h-16 w-16 rotate-12 rounded-xl object-cover shadow-lg"
              />
            </button>
          );
        })}
      </div>

      {activeCategory && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl font-bold text-white">{activeCategory.name}</h2>
              <p className="text-xs text-[#9CA3AF]">{activeCategory.tagline}</p>
            </div>
            {tracks.length > 0 && (
              <button
                type="button"
                onClick={() => playTrack(tracks[0], tracks)}
                className="dv-btn-primary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold"
              >
                <Play className="h-3.5 w-3.5 fill-white" />
                <span>Play All</span>
              </button>
            )}
          </div>

          <div className="space-y-1">
            {tracks.map((track) => (
              <SongRow
                key={track.id}
                track={track}
                queue={tracks}
                onAddToPlaylist={setPlaylistTrack}
              />
            ))}
          </div>
        </section>
      )}

      <AddToPlaylistSheet track={playlistTrack} onClose={() => setPlaylistTrack(null)} />
    </div>
  );
};
