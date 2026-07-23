import { useRef, useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import MovieCard from './MovieCard';
import SkeletonCard from './SkeletonCard';

/**
 * MovieRow — a titled, horizontally-scrollable carousel (Trending,
 * Top Rated, Action, Sci-Fi, Upcoming, ...).
 *
 * Props:
 *   title: row heading, e.g. "Trending Now"
 *   movies: array of TMDB movie objects (omit while loading)
 *   loading: shows SkeletonCard placeholders instead of movies
 */
export default function MovieRow({ title, movies = [], loading = false }) {
  const scrollerRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const updateArrows = () => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 8);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  };

  useEffect(() => {
    updateArrows();
  }, [movies, loading]);

  const scrollBy = (direction) => {
    const el = scrollerRef.current;
    if (!el) return;
    const amount = el.clientWidth * 0.9 * direction;
    el.scrollBy({ left: amount, behavior: 'smooth' });
  };

  return (
    <section className="relative py-4">
      <h2 className="text-lg md:text-xl font-semibold px-4 md:px-8 mb-3">{title}</h2>

      <div className="relative group/row">
        {/* Left arrow */}
        {canScrollLeft && (
          <button
            onClick={() => scrollBy(-1)}
            aria-label={`Scroll ${title} left`}
            className="hidden md:flex absolute left-0 top-0 bottom-0 z-20 w-12 items-center justify-center bg-gradient-to-r from-base to-transparent opacity-0 group-hover/row:opacity-100 transition-opacity"
          >
            <span className="glass rounded-full p-2">
              <ChevronLeft size={20} />
            </span>
          </button>
        )}

        <div
          ref={scrollerRef}
          onScroll={updateArrows}
          className="flex gap-3 md:gap-4 overflow-x-auto no-scrollbar px-4 md:px-8 scroll-px-4 snap-x snap-mandatory"
        >
          {loading
            ? Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="snap-start">
                  <SkeletonCard />
                </div>
              ))
            : movies.map((movie, i) => (
                <div key={movie.id} className="snap-start">
                  <MovieCard movie={movie} priority={i < 4} />
                </div>
              ))}

          {!loading && movies.length === 0 && (
            <p className="text-slate-400 text-sm py-8">No movies found in this category.</p>
          )}
        </div>

        {/* Right arrow */}
        {canScrollRight && (
          <button
            onClick={() => scrollBy(1)}
            aria-label={`Scroll ${title} right`}
            className="hidden md:flex absolute right-0 top-0 bottom-0 z-20 w-12 items-center justify-center bg-gradient-to-l from-base to-transparent opacity-0 group-hover/row:opacity-100 transition-opacity"
          >
            <span className="glass rounded-full p-2">
              <ChevronRight size={20} />
            </span>
          </button>
        )}
      </div>
    </section>
  );
}
