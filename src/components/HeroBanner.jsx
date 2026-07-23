import { useState, useEffect, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Play, Info } from 'lucide-react';
import { getImageUrl } from '../lib/tmdb';

const AUTOPLAY_MS = 7000;

/**
 * HeroBanner — full-bleed autoplaying carousel for featured/trending movies.
 * Shows backdrop, title, overview, and two CTAs (Watch Trailer / View Details).
 *
 * Props:
 *   movies: array of TMDB movie objects (first 5-6 "trending" items work well)
 *   onWatchTrailer: (movie) => void — opens the trailer modal
 */
export default function HeroBanner({ movies = [], onWatchTrailer }) {
  const [active, setActive] = useState(0);
  const slides = movies.slice(0, 6);

  const next = useCallback(() => {
    setActive((i) => (slides.length ? (i + 1) % slides.length : 0));
  }, [slides.length]);

  useEffect(() => {
    if (slides.length < 2) return;
    const timer = setInterval(next, AUTOPLAY_MS);
    return () => clearInterval(timer);
  }, [next, slides.length]);

  if (!slides.length) {
    return <div className="h-[85vh] skeleton animate-shimmer" />;
  }

  const movie = slides[active];
  const backdrop = getImageUrl(movie.backdrop_path, 'original');

  return (
    <section className="relative h-[70vh] md:h-[85vh] w-full overflow-hidden">
      <AnimatePresence mode="wait">
        <motion.div
          key={movie.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
          className="absolute inset-0"
        >
          {backdrop && (
            <img
              src={backdrop}
              alt=""
              className="w-full h-full object-cover object-top"
            />
          )}
          {/* Layered gradients: bottom-up for text legibility, side gradient for content well */}
          <div className="absolute inset-0 bg-gradient-to-t from-base via-base/60 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-base/90 via-base/20 to-transparent" />
        </motion.div>
      </AnimatePresence>

      {/* Content */}
      <div className="relative z-10 h-full flex items-end md:items-center">
        <div className="px-4 md:px-8 max-w-xl pb-16 md:pb-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={movie.id}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.5 }}
            >
              <h1 className="font-display text-4xl md:text-6xl tracking-wide mb-3 drop-shadow-lg">
                {movie.title}
              </h1>
              <div className="flex items-center gap-3 text-sm text-slate-300 mb-3">
                {movie.release_date && <span>{movie.release_date.slice(0, 4)}</span>}
                {movie.vote_average > 0 && (
                  <span className="flex items-center gap-1 text-yellow-400 font-medium">
                    ★ {movie.vote_average.toFixed(1)}
                  </span>
                )}
              </div>
              <p className="text-slate-200 text-sm md:text-base line-clamp-3 mb-6">
                {movie.overview}
              </p>
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => onWatchTrailer?.(movie)}
                  className="flex items-center gap-2 bg-white text-black font-semibold px-5 py-2.5 rounded-md hover:bg-white/85 transition-colors"
                >
                  <Play size={18} className="fill-black" />
                  Watch Trailer
                </button>
                <Link
                  to={`/movie/${movie.id}`}
                  className="flex items-center gap-2 glass font-semibold px-5 py-2.5 rounded-md hover:bg-white/20 transition-colors"
                >
                  <Info size={18} />
                  View Details
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Slide indicators */}
      <div className="absolute bottom-5 right-4 md:right-8 z-10 flex gap-2">
        {slides.map((s, i) => (
          <button
            key={s.id}
            onClick={() => setActive(i)}
            aria-label={`Show slide ${i + 1}: ${s.title}`}
            aria-current={i === active}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              i === active ? 'w-8 bg-accent-red' : 'w-4 bg-white/40 hover:bg-white/70'
            }`}
          />
        ))}
      </div>
    </section>
  );
}
