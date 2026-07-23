import { useWatchlist } from '../context/WatchlistContext';
import MovieCard from '../components/MovieCard';

export default function WatchlistPage() {
  const { watchlist, favorites } = useWatchlist();

  return (
    <div className="pt-24 md:pt-28 px-4 md:px-8 pb-16 space-y-12">
      <Section title="My Watchlist" movies={watchlist} emptyText="Nothing saved yet — add movies from any poster's hover menu." />
      <Section title="Favorites" movies={favorites} emptyText="No favorites yet — tap the heart icon on a movie to add one." />
    </div>
  );
}

function Section({ title, movies, emptyText }) {
  return (
    <section>
      <h2 className="text-xl md:text-2xl font-display tracking-wide mb-5">{title}</h2>
      {movies.length === 0 ? (
        <p className="text-slate-400 text-sm">{emptyText}</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 md:gap-6">
          {movies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      )}
    </section>
  );
}
