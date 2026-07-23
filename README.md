# MovieFlix — Movie Discovery & Streaming UI

A Netflix/Letterboxd/TMDB-inspired movie discovery front end.
Vite + React + Tailwind CSS + Framer Motion + Lucide icons, backed by the
TMDB (The Movie Database) API.

This is a **blueprint**: it's fully wired up and runnable, but the tech
choices (Vite vs Next.js, Context vs Redux/Zustand) are deliberately the
simplest option that satisfies the spec, so you can swap pieces out as your
app grows.

---

## 1. Quick start

```bash
# 1. Install dependencies
npm install

# 2. Get a free TMDB API key (v3 auth) at:
#    https://www.themoviedb.org/settings/api

# 3. Copy the env template and paste your key in
cp .env.example .env
# .env
# VITE_TMDB_API_KEY=your_key_here

# 4. Run the dev server
npm run dev
```

The app runs at `http://localhost:5173`.

---

## 2. Folder structure

```
movieflix/
├── .env.example                 # Template for the TMDB API key
├── index.html
├── package.json
├── tailwind.config.js           # Custom color tokens, fonts, animations
├── postcss.config.js
├── vite.config.js
├── src/
│   ├── main.jsx                 # App entry point
│   ├── App.jsx                  # Router + global providers
│   ├── index.css                # Tailwind directives + base styles
│   │
│   ├── lib/
│   │   └── tmdb.js              # Single API client wrapper (fetch, cache, image URLs)
│   │
│   ├── context/
│   │   └── WatchlistContext.jsx # Global state: watchlist, favorites, ratings (localStorage-backed)
│   │
│   ├── hooks/
│   │   ├── useDebounce.js       # Debounce for the search bar
│   │   └── useFetch.js          # Generic data-fetching hook (loading/error/data)
│   │
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Navbar.jsx       # Sticky glass navbar + search
│   │   │   └── Footer.jsx
│   │   ├── HeroBanner.jsx       # Hero carousel for trending/featured movies
│   │   ├── MovieCard.jsx        # Poster card: hover, rating badge, watchlist toggle
│   │   ├── MovieRow.jsx         # Horizontal scroll carousel of MovieCards
│   │   ├── SkeletonCard.jsx     # Loading placeholder matching MovieCard's shape
│   │   ├── SearchOverlay.jsx    # Full-screen instant/predictive search
│   │   ├── RatingStars.jsx      # Interactive 1–10 (5-star, half-step) rating control
│   │   └── FilterBar.jsx        # Genre / year / min-rating / sort filter panel
│   │
│   └── pages/
│       ├── HomePage.jsx         # Hero + categorized rows
│       ├── MovieDetailsPage.jsx # Backdrop hero, trailer modal, cast, similar movies
│       ├── DiscoverPage.jsx     # Filter + search results grid
│       └── WatchlistPage.jsx    # User's saved watchlist/favorites
│
└── README.md
```

**Why this shape:** `lib/` owns all network access (nothing else calls
`fetch` directly), `context/` owns cross-page state, `components/` are pure
and reusable, `pages/` compose components + hooks into routes. This keeps
any single file small and testable, and mirrors 1:1 onto a Next.js App
Router structure if you migrate later (`pages/HomePage.jsx` → `app/page.jsx`,
`pages/MovieDetailsPage.jsx` → `app/movie/[id]/page.jsx`, etc.) — just move
data-fetching from `useFetch` into server components.

---

## 3. Design tokens (see `tailwind.config.js`)

| Token | Value | Use |
|---|---|---|
| `bg-base` | `#0f172a` (slate-900) | Page background |
| `bg-elevated` | `#1e293b` (slate-800) | Cards, modals |
| `accent-red` | `#e50914` | Primary CTA, "Watch Trailer", ratings |
| `accent-blue` | `#3b82f6` | Secondary actions, links, focus rings |
| `glass` | `rgba(30,41,59,0.6)` + `backdrop-blur` | Navbar, filter panel, modals |

Dark mode is the *only* mode for v1 (`class="dark"` on `<html>` is set
permanently in `index.html`) — flip to `next-themes` or a toggle later if
you want light mode.

---

## 4. Where each spec requirement lives

- **Hero Carousel** → `components/HeroBanner.jsx`
- **Categorized rows** → `components/MovieRow.jsx`, composed in `pages/HomePage.jsx`
- **Instant search** → `components/layout/Navbar.jsx` + `components/SearchOverlay.jsx` + `hooks/useDebounce.js`
- **Movie details + trailer modal** → `pages/MovieDetailsPage.jsx`
- **Cast/crew, similar movies** → same page, fetched via `tmdb.getMovieCredits` / `tmdb.getSimilarMovies`
- **Watchlist/Favorite toggle** → `context/WatchlistContext.jsx`, consumed by `MovieCard.jsx`
- **Rating system** → `components/RatingStars.jsx`
- **Filters** → `components/FilterBar.jsx` + `pages/DiscoverPage.jsx`
- **Skeleton loading** → `components/SkeletonCard.jsx`, shown while `useFetch` is loading

---

## 5. Notes on the TMDB API

- All image paths from TMDB are *relative* (e.g. `/abc123.jpg`) — always
  build the full URL through `tmdb.getImageUrl()` rather than hardcoding
  `image.tmdb.org`, so the size can be swapped per breakpoint.
- The v3 API key goes in the query string; for production, prefer a v4 Bearer
  token in an `Authorization` header (swap this in `lib/tmdb.js` — the field
  is called out with a comment) and proxy requests through a serverless
  function so the key isn't shipped to the browser.
- Rate limit is generous (~50 req/s) but still debounce search input.
