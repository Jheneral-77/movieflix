import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Play, Plus, Check, Heart, Clock, Calendar } from 'lucide-react';
import { useFetch } from '../hooks/useFetch';
import { tmdb, getImageUrl, pickTrailer, pickCertification } from '../lib/tmdb';
import { useWatchlist } from '../context/WatchlistContext';
import MovieRow from '../components/MovieRow';
import RatingStars from '../components/RatingStars';
import TrailerModal from '../components/TrailerModal';

function formatRuntime(minutes) {
  if (!minutes) return null;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}h ${m}m`;
}

export default function MovieDetailsPage() {
  const { id } = useParams();
  const movieId = Number(id);
  const [trailerVideo, setTrailerVideo] = useState(null);

  const details = useFetch(() => tmdb.getMovieDetails(movieId), [movieId]);
  const credits = useFetch(() => tmdb.getMovieCredits(movieId), [movieId]);
  const similar = useFetch(() => tmdb.getSimilarMovies(movieId), [movieId]);
  const recommended = useFetch(() => tmdb.getRecommendations(movieId), [movieId]);

  const { isInWatchlist, isFavorite, toggleWatchlist, toggleFavorite, getRating, setRating } =
    useWatchlist();

  if (details.loading) return <DetailsSkeleton />;
  if (details.error) {
    return (
      <div className="pt-32 px-4 md:px-8 text-center text-slate-400">
        Couldn't load this movie: {details.error.message}
      </div>
    );
  }

  const movie = details.data;
  const backdrop = getImageUrl(movie.backdrop_path, 'original');
  const poster = getImageUrl(movie.poster_path, 'w500');
  const certification = pickCertification(movie);
  const cast = (credits.data?.cast ?? []).slice(0, 10);
  const minimalMovie = { id: movie.id, title: movie.title, poster_path: movie.poster_path };

  const handleWatchTrailer = async () => {
    const videos = await tmdb.getMovieVideos(movie.id);
    const trailer = pickTrailer(videos);
    if (trailer) setTrailerVideo(trailer);
  };

  return (
    <>
      {/* Backdrop hero */}
      <section className="relative h-[60vh] md:h-[75vh] w-full overflow-hidden">
        {backdrop && <img src={backdrop} alt="" className="w-full h-full object-cover object-top" />}
        <div className="absolute inset-0 bg-gradient-to-t from-base via-base/70 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-base/95 via-base/40 to-transparent" />

        <div className="relative z-10 h-full flex items-end px-4 md:px-8 pb-8 md:pb-12 gap-6 md:gap-8">
          {/* Poster artwork */}
          {poster && (
            <img
              src={poster}
              alt={movie.title}
              className="hidden sm:block w-36 md:w-56 rounded-xl shadow-glass flex-shrink-0 -mb-16 md:-mb-24 border border-white/10"
            />
          )}

          <div className="max-w-2xl pb-2">
            <h1 className="font-display text-4xl md:text-6xl tracking-wide mb-3">{movie.title}</h1>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-300 mb-4">
              {movie.release_date && (
                <span className="flex items-center gap-1">
                  <Calendar size={14} /> {movie.release_date.slice(0, 4)}
                </span>
              )}
              {movie.runtime && (
                <span className="flex items-center gap-1">
                  <Clock size={14} /> {formatRuntime(movie.runtime)}
                </span>
              )}
              {certification && (
                <span className="glass rounded px-2 py-0.5 text-xs font-semibold">{certification}</span>
              )}
              {movie.vote_average > 0 && (
                <span className="flex items-center gap-1 text-yellow-400 font-semibold">
                  ★ {movie.vote_average.toFixed(1)}
                </span>
              )}
            </div>

            <div className="flex flex-wrap gap-2 mb-5">
              {movie.genres?.map((g) => (
                <span key={g.id} className="text-xs glass rounded-full px-3 py-1">
                  {g.name}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={handleWatchTrailer}
                className="flex items-center gap-2 bg-white text-black font-semibold px-5 py-2.5 rounded-md hover:bg-white/85 transition-colors"
              >
                <Play size={18} className="fill-black" />
                Watch Trailer
              </button>
              <button
                onClick={() => toggleWatchlist(minimalMovie)}
                className={`flex items-center gap-2 font-semibold px-5 py-2.5 rounded-md transition-colors ${
                  isInWatchlist(movie.id) ? 'bg-accent-blue' : 'glass hover:bg-white/20'
                }`}
              >
                {isInWatchlist(movie.id) ? <Check size={18} /> : <Plus size={18} />}
                {isInWatchlist(movie.id) ? 'In Watchlist' : 'Add to Watchlist'}
              </button>
              <button
                onClick={() => toggleFavorite(minimalMovie)}
                aria-label="Toggle favorite"
                className="glass rounded-md p-2.5 hover:bg-white/20 transition-colors"
              >
                <Heart size={18} className={isFavorite(movie.id) ? 'fill-accent-red text-accent-red' : ''} />
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="px-4 md:px-8 mt-16 md:mt-28 max-w-4xl">
        <h2 className="text-lg font-semibold mb-2">Overview</h2>
        <p className="text-slate-300 leading-relaxed mb-6">{movie.overview}</p>

        <h2 className="text-lg font-semibold mb-2">Your Rating</h2>
        <RatingStars value={getRating(movie.id)} onChange={(r) => setRating(movie.id, r)} />
      </div>

      {/* Cast & crew */}
      {cast.length > 0 && (
        <section className="px-4 md:px-8 mt-10">
          <h2 className="text-lg md:text-xl font-semibold mb-4">Cast</h2>
          <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
            {cast.map((person) => (
              <div key={person.cast_id ?? person.id} className="flex-shrink-0 w-24 text-center">
                <div className="w-20 h-20 mx-auto rounded-full overflow-hidden bg-elevated mb-2">
                  {person.profile_path ? (
                    <img
                      src={getImageUrl(person.profile_path, 'w185')}
                      alt={person.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-slate-500">
                      {person.name.slice(0, 1)}
                    </div>
                  )}
                </div>
                <p className="text-xs font-medium truncate">{person.name}</p>
                <p className="text-xs text-slate-500 truncate">{person.character}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <MovieRow title="Similar Movies" movies={similar.data?.results} loading={similar.loading} />
      <MovieRow title="Recommended For You" movies={recommended.data?.results} loading={recommended.loading} />

      <TrailerModal video={trailerVideo} onClose={() => setTrailerVideo(null)} />
    </>
  );
}

function DetailsSkeleton() {
  return (
    <div className="pt-16">
      <div className="h-[60vh] md:h-[75vh] skeleton animate-shimmer" />
      <div className="px-4 md:px-8 mt-8 space-y-3 max-w-2xl">
        <div className="skeleton animate-shimmer h-8 w-2/3 rounded" />
        <div className="skeleton animate-shimmer h-4 w-full rounded" />
        <div className="skeleton animate-shimmer h-4 w-5/6 rounded" />
      </div>
    </div>
  );
}
