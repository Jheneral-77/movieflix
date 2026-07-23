/**
 * tmdb.js — thin wrapper around The Movie Database (TMDB) v3 API.
 *
 * Every network call in the app goes through here. This keeps:
 *   - the API key in one place
 *   - image URL construction consistent
 *   - error handling consistent
 *
 * SETUP: get a free key at https://www.themoviedb.org/settings/api,
 * then put it in `.env` as VITE_TMDB_API_KEY (see .env.example).
 *
 * PRODUCTION NOTE: the v3 key-in-query-string approach below is fine for a
 * demo/prototype, but it ships your key to the browser. For production,
 * swap to a v4 Bearer token sent from a serverless proxy (e.g. a Next.js
 * route handler) so the key never reaches the client. The function
 * signatures below stay identical either way.
 */

const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE = 'https://image.tmdb.org/t/p';

// ---- Image helpers -------------------------------------------------------

/** TMDB poster/backdrop sizes, smallest to largest. Pick per breakpoint. */
export const IMAGE_SIZES = {
  poster: { sm: 'w185', md: 'w342', lg: 'w500', xl: 'original' },
  backdrop: { sm: 'w780', md: 'w1280', xl: 'original' },
  profile: { sm: 'w185', lg: 'h632' },
};

/**
 * Build a full image URL from a TMDB relative path (e.g. "/abc123.jpg").
 * Returns null if no path is available, so callers can render a fallback.
 */
export function getImageUrl(path, size = 'w500') {
  if (!path) return null;
  return `${IMAGE_BASE}/${size}${path}`;
}

// ---- Core fetch wrapper ---------------------------------------------------

async function tmdbFetch(endpoint, params = {}) {
  if (!API_KEY) {
    throw new Error(
      'Missing VITE_TMDB_API_KEY. Copy .env.example to .env and add your TMDB key.'
    );
  }

  const url = new URL(`${BASE_URL}${endpoint}`);
  url.searchParams.set('api_key', API_KEY);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, value);
    }
  });

  const res = await fetch(url.toString());
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.status_message || `TMDB request failed (${res.status})`);
  }
  return res.json();
}

// ---- Discovery / lists -----------------------------------------------------

export const tmdb = {
  /** Trending movies this week — used to seed the hero carousel. */
  getTrending: (timeWindow = 'week') =>
    tmdbFetch(`/trending/movie/${timeWindow}`),

  getTopRated: (page = 1) => tmdbFetch('/movie/top_rated', { page }),

  getPopular: (page = 1) => tmdbFetch('/movie/popular', { page }),

  getUpcoming: (page = 1) => tmdbFetch('/movie/upcoming', { page }),

  getNowPlaying: (page = 1) => tmdbFetch('/movie/now_playing', { page }),

  /** Genre-filtered discover, e.g. Action = 28, Sci-Fi = 878. */
  getByGenre: (genreId, page = 1) =>
    tmdbFetch('/discover/movie', { with_genres: genreId, page }),

  /** Full canonical genre list — used to build category rows + filter UI. */
  getGenres: () => tmdbFetch('/genre/movie/list'),

  // ---- Search ---------------------------------------------------------

  /** Instant/predictive search. Debounce the caller (see useDebounce). */
  searchMovies: (query, page = 1) =>
    tmdbFetch('/search/movie', { query, page, include_adult: false }),

  // ---- Multi-facet discover (Filter & Search page) ----------------------

  /**
   * Powers the Discover/Filter page: genre + year + min rating + sort.
   * sortBy: 'popularity.desc' | 'release_date.desc' | 'vote_average.desc' ...
   */
  discover: ({ genre, year, minRating, sortBy = 'popularity.desc', page = 1 }) =>
    tmdbFetch('/discover/movie', {
      with_genres: genre,
      primary_release_year: year,
      'vote_average.gte': minRating,
      sort_by: sortBy,
      page,
    }),

  // ---- Single movie -----------------------------------------------------

  getMovieDetails: (id) =>
    tmdbFetch(`/movie/${id}`, { append_to_response: 'release_dates' }),

  getMovieVideos: (id) => tmdbFetch(`/movie/${id}/videos`),

  getMovieCredits: (id) => tmdbFetch(`/movie/${id}/credits`),

  getSimilarMovies: (id) => tmdbFetch(`/movie/${id}/similar`),

  getRecommendations: (id) => tmdbFetch(`/movie/${id}/recommendations`),
};

/** Pull the first YouTube trailer/teaser out of a /videos response. */
export function pickTrailer(videosResponse) {
  const results = videosResponse?.results ?? [];
  return (
    results.find((v) => v.site === 'YouTube' && v.type === 'Trailer') ||
    results.find((v) => v.site === 'YouTube' && v.type === 'Teaser') ||
    null
  );
}

/** Extract a US-style age rating (e.g. "PG-13") from release_dates. */
export function pickCertification(movieDetails) {
  const usRelease = movieDetails?.release_dates?.results?.find(
    (r) => r.iso_3166_1 === 'US'
  );
  const cert = usRelease?.release_dates?.find((rd) => rd.certification);
  return cert?.certification || null;
}
