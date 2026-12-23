import { SEED_ALBUMS, SEED_ARTISTS, SEED_CATEGORIES, SEED_TRACKS } from '../data/seedCatalog';
import type { Album, Artist, MusicCategory, Track } from '../types/music';

export const catalogService = {
  getAllTracks(): Track[] {
    return SEED_TRACKS;
  },

  getTrackById(id: string): Track | undefined {
    return SEED_TRACKS.find((t) => t.id === id);
  },

  getTrendingTracks(): Track[] {
    return [...SEED_TRACKS].sort((a, b) => b.playCount - a.playCount);
  },

  getTracksByCategory(categoryId: string): Track[] {
    return SEED_TRACKS.filter((t) => t.categoryId === categoryId);
  },

  getTracksByArtist(artistId: string): Track[] {
    return SEED_TRACKS.filter((t) => t.artistId === artistId);
  },

  getTracksByAlbum(albumId: string): Track[] {
    return SEED_TRACKS.filter((t) => t.albumId === albumId);
  },

  getAllCategories(): MusicCategory[] {
    return SEED_CATEGORIES;
  },

  getCategoryById(id: string): MusicCategory | undefined {
    return SEED_CATEGORIES.find((c) => c.id === id);
  },

  getAllArtists(): Artist[] {
    return SEED_ARTISTS;
  },

  getArtistById(id: string): Artist | undefined {
    return SEED_ARTISTS.find((a) => a.id === id);
  },

  getAllAlbums(): Album[] {
    return SEED_ALBUMS;
  },

  getAlbumById(id: string): Album | undefined {
    return SEED_ALBUMS.find((a) => a.id === id);
  },

  getAlbumsByArtist(artistId: string): Album[] {
    return SEED_ALBUMS.filter((a) => a.artistId === artistId);
  },

  search(query: string): {
    tracks: Track[];
    artists: Artist[];
    albums: Album[];
    categories: MusicCategory[];
  } {
    const q = query.trim().toLowerCase();
    if (!q) {
      return { tracks: [], artists: [], albums: [], categories: [] };
    }
    return {
      tracks: SEED_TRACKS.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.artistName.toLowerCase().includes(q) ||
          t.albumTitle.toLowerCase().includes(q) ||
          t.categoryName.toLowerCase().includes(q) ||
          t.mood.toLowerCase().includes(q)
      ),
      artists: SEED_ARTISTS.filter(
        (a) => a.name.toLowerCase().includes(q) || a.genre.toLowerCase().includes(q)
      ),
      albums: SEED_ALBUMS.filter(
        (al) =>
          al.title.toLowerCase().includes(q) ||
          al.artistName.toLowerCase().includes(q) ||
          al.genre.toLowerCase().includes(q)
      ),
      categories: SEED_CATEGORIES.filter(
        (c) => c.name.toLowerCase().includes(q) || c.tagline.toLowerCase().includes(q)
      ),
    };
  },
};
