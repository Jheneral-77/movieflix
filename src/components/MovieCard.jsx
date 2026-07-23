import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Plus, Check, Heart, Star } from 'lucide-react';
import { getImageUrl } from '../lib/tmdb';
import { useWatchlist } from '../context/WatchlistContext';

/**
 * MovieCard — poster tile used in rows, grids, and search results.
 *
 * Props:
 *   movie: TMDB movie object ({ id, title, poster_path, vote_average, ... })
 *   priority: if true, skips lazy-loading (use for above-the-fold cards)
 */
export default function MovieCard({ movie, priority = false }) {
  const { isInWatchlist, isFavorite, toggleWatchlist, toggleFavorite } = useWatchlist();

  const poster = getImageUrl(movie.poster_path, 'w342');
  const inWatchlist = isInWatchlist(movie.id);
  const favorite = isFavorite(movie.id);
  const rating = movie.vote_average ? movie.vote_average.toFixed(1) : null;

  const minimalMovie = {
    id: movie.id,
    title: movie.title,
    poster_path: movie.poster_path,
  };

  return (
    <motion.div
      className="relative flex-shrink-0 w-[160px] sm:w-[180px] md:w-[200px] group"
      whileHover={{ scale: 1.06, zIndex: 10 }}
      transition={{ type: 'spring', stiffness: 300, damping: 22 }}
    >
      <Link to={`/movie/${movie.id}`} className="block">
        <div className="relative aspect-[2/3] rounded-lg overflow-hidden bg-elevated shadow-lg group-hover:shadow-glow transition-shadow duration-300">
          {poster ? (
            <img
              src={poster}
              alt={movie.title}
              loading={priority ? 'eager' : 'lazy'}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-500 text-sm text-center p-2">
              {movie.title}
            </div>
          )}

          {/* Rating badge */}
          {rating && (
            <div className="absolute top-2 left-2 flex items-center gap-1 glass rounded-full px-2 py-0.5 text-xs font-semibold">
              <Star size={12} className="fill-yellow-400 text-yellow-400" />
              {rating}
            </div>
          )}

          {/* Gradient overlay + action buttons, revealed on hover */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3">
            <p className="text-sm font-semibold line-clamp-2 mb-2">{movie.title}</p>
            <div className="flex gap-2">
              <button
                onClick={(e) => {
                  e.preventDefault();
                  toggleWatchlist(minimalMovie);
                }}
                aria-label={inWatchlist ? 'Remove from watchlist' : 'Add to watchlist'}
                aria-pressed={inWatchlist}
                className={`flex-1 flex items-center justify-center gap-1 rounded-md py-1.5 text-xs font-medium transition-colors ${
                  inWatchlist
                    ? 'bg-accent-blue text-white'
                    : 'bg-white/10 hover:bg-white/20 text-white'
                }`}
              >
                {inWatchlist ? <Check size={14} /> : <Plus size={14} />}
                {inWatchlist ? 'Added' : 'Watchlist'}
              </button>
              <button
                onClick={(e) => {
                  e.preventDefault();
                  toggleFavorite(minimalMovie);
                }}
                aria-label={favorite ? 'Remove from favorites' : 'Add to favorites'}
                aria-pressed={favorite}
                className="rounded-md p-1.5 bg-white/10 hover:bg-white/20 transition-colors"
              >
                <Heart size={14} className={favorite ? 'fill-accent-red text-accent-red' : 'text-white'} />
              </button>
            </div>
          </div>
        </div>

        {/* Title shown below poster on touch devices where hover doesn't apply */}
        <p className="mt-2 text-sm font-medium truncate sm:hidden">{movie.title}</p>
      </Link>
    </motion.div>
  );
}
