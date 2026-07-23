import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import FilterBar from '../components/FilterBar';
import MovieCard from '../components/MovieCard';
import SkeletonCard from '../components/SkeletonCard';
import { useFetch } from '../hooks/useFetch';
import { tmdb } from '../lib/tmdb';

/**
 * DiscoverPage — the Filter & Search page from the spec. If a `?q=` query
 * param is present (arrives from SearchOverlay), it runs a text search;
 * otherwise it runs the multi-facet `discover` endpoint driven by FilterBar.
 */
export default function DiscoverPage() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';

  const [filters, setFilters] = useState({
    genre: undefined,
    year: undefined,
    minRating: 0,
    sortBy: 'popularity.desc',
  });

  const genresQuery = useFetch(() => tmdb.getGenres(), []);
  const genres = genresQuery.data?.genres ?? [];

  const results = useFetch(
    () => (query ? tmdb.searchMovies(query) : tmdb.discover(filters)),
    [query, filters.genre, filters.year, filters.minRating, filters.sortBy]
  );

  const movies = useMemo(() => results.data?.results ?? [], [results.data]);

  return (
    <div className="pt-24 md:pt-28 px-4 md:px-8 pb-16">
      <h1 className="text-2xl md:text-3xl font-display tracking-wide mb-6">
        {query ? `Results for "${query}"` : 'Discover Movies'}
      </h1>

      {!query && <FilterBar genres={genres} filters={filters} onChange={setFilters} />}

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 md:gap-6 mt-8">
        {results.loading
          ? Array.from({ length: 12 }).map((_, i) => <SkeletonCard key={i} className="w-full" />)
          : movies.map((movie) => <MovieCard key={movie.id} movie={movie} />)}
      </div>

      {!results.loading && movies.length === 0 && (
        <p className="text-slate-400 mt-10 text-center">
          No movies matched your filters. Try widening the search.
        </p>
      )}
    </div>
  );
}
