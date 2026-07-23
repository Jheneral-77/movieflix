import { SlidersHorizontal } from 'lucide-react';

const SORT_OPTIONS = [
  { value: 'popularity.desc', label: 'Most Popular' },
  { value: 'release_date.desc', label: 'Newest First' },
  { value: 'vote_average.desc', label: 'Highest Rated' },
  { value: 'revenue.desc', label: 'Box Office' },
];

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 60 }, (_, i) => CURRENT_YEAR - i);

/**
 * FilterBar — genre / year / minimum rating / sort controls for the
 * Discover page. Fully controlled: parent owns `filters` state and passes
 * `onChange(nextFilters)`.
 *
 * Props:
 *   genres: [{ id, name }] from tmdb.getGenres()
 *   filters: { genre, year, minRating, sortBy }
 *   onChange: (patch) => void
 */
export default function FilterBar({ genres = [], filters, onChange }) {
  const update = (key, value) => onChange({ ...filters, [key]: value });

  return (
    <div className="glass rounded-xl p-4 md:p-5 flex flex-col md:flex-row md:items-center gap-4 md:gap-6">
      <div className="flex items-center gap-2 text-slate-300 font-medium shrink-0">
        <SlidersHorizontal size={18} />
        Filters
      </div>

      <div className="grid grid-cols-2 md:flex md:flex-1 gap-3 md:gap-4">
        <Select
          label="Genre"
          value={filters.genre ?? ''}
          onChange={(v) => update('genre', v || undefined)}
          options={[{ value: '', label: 'All genres' }, ...genres.map((g) => ({ value: g.id, label: g.name }))]}
        />

        <Select
          label="Year"
          value={filters.year ?? ''}
          onChange={(v) => update('year', v || undefined)}
          options={[{ value: '', label: 'Any year' }, ...YEARS.map((y) => ({ value: y, label: y }))]}
        />

        <div className="flex flex-col gap-1.5">
          <label className="text-xs text-slate-400" htmlFor="min-rating">
            Min rating: {filters.minRating ?? 0}
          </label>
          <input
            id="min-rating"
            type="range"
            min={0}
            max={9}
            step={1}
            value={filters.minRating ?? 0}
            onChange={(e) => update('minRating', Number(e.target.value))}
            className="accent-accent-red"
          />
        </div>

        <Select
          label="Sort by"
          value={filters.sortBy ?? SORT_OPTIONS[0].value}
          onChange={(v) => update('sortBy', v)}
          options={SORT_OPTIONS}
        />
      </div>
    </div>
  );
}

function Select({ label, value, onChange, options }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs text-slate-400">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-elevated border border-muted rounded-md px-3 py-2 text-sm focus:border-accent-blue outline-none"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
