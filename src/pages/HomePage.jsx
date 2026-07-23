import { useState } from 'react';
import HeroBanner from '../components/HeroBanner';
import MovieRow from '../components/MovieRow';
import TrailerModal from '../components/TrailerModal';
import { useFetch } from '../hooks/useFetch';
import { tmdb, pickTrailer } from '../lib/tmdb';

// TMDB genre IDs for the fixed category rows requested in the spec.
const GENRE_ROWS = [
  { label: 'Action', id: 28 },
  { label: 'Sci-Fi', id: 878 },
];

export default function HomePage() {
  const [trailerVideo, setTrailerVideo] = useState(null);

  const trending = useFetch(() => tmdb.getTrending('week'), []);
  const topRated = useFetch(() => tmdb.getTopRated(), []);
  const upcoming = useFetch(() => tmdb.getUpcoming(), []);
  const action = useFetch(() => tmdb.getByGenre(GENRE_ROWS[0].id), []);
  const scifi = useFetch(() => tmdb.getByGenre(GENRE_ROWS[1].id), []);

  const handleWatchTrailer = async (movie) => {
    const videos = await tmdb.getMovieVideos(movie.id);
    const trailer = pickTrailer(videos);
    if (trailer) setTrailerVideo(trailer);
  };

  return (
    <>
      <HeroBanner movies={trending.data?.results} onWatchTrailer={handleWatchTrailer} />

      <div className="relative z-10 -mt-8 md:-mt-16 pb-16">
        <MovieRow title="Trending Now" movies={trending.data?.results} loading={trending.loading} />
        <MovieRow title="Top Rated" movies={topRated.data?.results} loading={topRated.loading} />
        <MovieRow title="Action" movies={action.data?.results} loading={action.loading} />
        <MovieRow title="Sci-Fi" movies={scifi.data?.results} loading={scifi.loading} />
        <MovieRow title="Upcoming" movies={upcoming.data?.results} loading={upcoming.loading} />
      </div>

      <TrailerModal video={trailerVideo} onClose={() => setTrailerVideo(null)} />
    </>
  );
}
