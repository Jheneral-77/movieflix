import { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { X, Search as SearchIcon, Loader2 } from 'lucide-react';
import { tmdb, getImageUrl } from '../lib/tmdb';
import { useDebounce } from '../hooks/useDebounce';

/**
 * SearchOverlay — full-screen predictive search. Debounces input, queries
 * TMDB search/movie, and shows a live-updating results list. Enter (or
 * clicking "See all results") routes to /discover?q=... for the full grid.
 */
export default function SearchOverlay({ open, onClose }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const debouncedQuery = useDebounce(query, 350);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 50);
    else {
      setQuery('');
      setResults([]);
    }
  }, [open]);

  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setResults([]);
      return;
    }
    let cancelled = false;
    setLoading(true);
    tmdb
      .searchMovies(debouncedQuery)
      .then((res) => {
        if (!cancelled) setResults((res.results ?? []).slice(0, 6));
      })
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [debouncedQuery]);

  const goToFullResults = () => {
    navigate(`/discover?q=${encodeURIComponent(query)}`);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-base/95 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: -24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -24, opacity: 0 }}
            className="max-w-2xl mx-auto pt-20 md:pt-28 px-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b-2 border-accent-red pb-3">
              <SearchIcon size={22} className="text-slate-400" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && query.trim() && goToFullResults()}
                placeholder="Search for a movie..."
                className="flex-1 bg-transparent text-xl md:text-2xl outline-none placeholder:text-slate-500"
              />
              {loading && <Loader2 size={20} className="animate-spin text-slate-400" />}
              <button onClick={onClose} aria-label="Close search" className="p-1 hover:bg-white/10 rounded-full">
                <X size={22} />
              </button>
            </div>

            <ul className="mt-4 divide-y divide-white/5">
              {results.map((movie) => (
                <li key={movie.id}>
                  <button
                    onClick={() => {
                      navigate(`/movie/${movie.id}`);
                      onClose();
                    }}
                    className="w-full flex items-center gap-4 py-3 text-left hover:bg-white/5 rounded-lg px-2 transition-colors"
                  >
                    <div className="w-11 h-16 rounded overflow-hidden bg-elevated flex-shrink-0">
                      {movie.poster_path && (
                        <img src={getImageUrl(movie.poster_path, 'w185')} alt="" className="w-full h-full object-cover" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium truncate">{movie.title}</p>
                      <p className="text-sm text-slate-400">
                        {movie.release_date?.slice(0, 4) || 'TBA'}
                      </p>
                    </div>
                  </button>
                </li>
              ))}
            </ul>

            {query.trim() && !loading && results.length === 0 && (
              <p className="text-slate-400 text-sm mt-6">No movies found for "{query}".</p>
            )}

            {results.length > 0 && (
              <button
                onClick={goToFullResults}
                className="mt-4 text-sm text-accent-blue hover:underline"
              >
                See all results for "{query}" →
              </button>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
