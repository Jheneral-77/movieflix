import { createContext, useContext, useEffect, useState, useMemo } from 'react';

/**
 * WatchlistContext — the single source of truth for "Add to Watchlist",
 * "Favorite", and per-movie ratings. Persisted to localStorage so state
 * survives a refresh without needing a backend for this prototype.
 *
 * Swap the persistence layer for a real API call (e.g. Supabase, your own
 * backend) by replacing the load/save effects below — the public shape
 * (watchlist, favorites, ratings, toggleWatchlist, ...) can stay the same.
 */

const WatchlistContext = createContext(null);

const STORAGE_KEY = 'movieflix:user-state';

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // Corrupt localStorage — fall through to defaults
  }
  return { watchlist: [], favorites: [], ratings: {} };
}

export function WatchlistProvider({ children }) {
  const [state, setState] = useState(loadInitialState);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const api = useMemo(
    () => ({
      watchlist: state.watchlist,
      favorites: state.favorites,
      ratings: state.ratings,

      isInWatchlist: (movieId) => state.watchlist.some((m) => m.id === movieId),
      isFavorite: (movieId) => state.favorites.some((m) => m.id === movieId),
      getRating: (movieId) => state.ratings[movieId] ?? 0,

      /** movie: minimal shape { id, title, poster_path } is enough to render lists later */
      toggleWatchlist: (movie) =>
        setState((s) => {
          const exists = s.watchlist.some((m) => m.id === movie.id);
          return {
            ...s,
            watchlist: exists
              ? s.watchlist.filter((m) => m.id !== movie.id)
              : [...s.watchlist, movie],
          };
        }),

      toggleFavorite: (movie) =>
        setState((s) => {
          const exists = s.favorites.some((m) => m.id === movie.id);
          return {
            ...s,
            favorites: exists
              ? s.favorites.filter((m) => m.id !== movie.id)
              : [...s.favorites, movie],
          };
        }),

      setRating: (movieId, rating) =>
        setState((s) => ({
          ...s,
          ratings: { ...s.ratings, [movieId]: rating },
        })),
    }),
    [state]
  );

  return <WatchlistContext.Provider value={api}>{children}</WatchlistContext.Provider>;
}

export function useWatchlist() {
  const ctx = useContext(WatchlistContext);
  if (!ctx) throw new Error('useWatchlist must be used within a WatchlistProvider');
  return ctx;
}
