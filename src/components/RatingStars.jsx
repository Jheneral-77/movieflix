import { useState } from 'react';
import { Star } from 'lucide-react';

/**
 * RatingStars — interactive 5-star control representing a 1-10 TMDB-style
 * scale (each star = 2 points, half-stars supported via click position).
 *
 * Props:
 *   value: current rating, 0-10
 *   onChange: (rating: number) => void
 *   readOnly: display-only mode (e.g. showing average rating)
 */
export default function RatingStars({ value = 0, onChange, readOnly = false, size = 22 }) {
  const [hover, setHover] = useState(null);
  const display = hover ?? value;

  const handleClick = (starIndex, e) => {
    if (readOnly) return;
    const { left, width } = e.currentTarget.getBoundingClientRect();
    const isHalf = e.clientX - left < width / 2;
    const rating = starIndex * 2 - (isHalf ? 1 : 0);
    onChange?.(rating);
  };

  const handleMove = (starIndex, e) => {
    if (readOnly) return;
    const { left, width } = e.currentTarget.getBoundingClientRect();
    const isHalf = e.clientX - left < width / 2;
    setHover(starIndex * 2 - (isHalf ? 1 : 0));
  };

  return (
    <div
      className="flex items-center gap-1"
      onMouseLeave={() => setHover(null)}
      role={readOnly ? undefined : 'slider'}
      aria-label="Rating"
      aria-valuemin={0}
      aria-valuemax={10}
      aria-valuenow={value}
    >
      {[1, 2, 3, 4, 5].map((starIndex) => {
        const filled = display >= starIndex * 2;
        const half = !filled && display >= starIndex * 2 - 1;
        return (
          <button
            key={starIndex}
            type="button"
            disabled={readOnly}
            onClick={(e) => handleClick(starIndex, e)}
            onMouseMove={(e) => handleMove(starIndex, e)}
            className={`relative ${readOnly ? 'cursor-default' : 'cursor-pointer'}`}
            aria-label={`Rate ${starIndex * 2} out of 10`}
          >
            <Star size={size} className="text-slate-600" />
            <span
              className="absolute inset-0 overflow-hidden"
              style={{ width: filled ? '100%' : half ? '50%' : '0%' }}
            >
              <Star size={size} className="fill-accent-red text-accent-red" />
            </span>
          </button>
        );
      })}
      {value > 0 && <span className="ml-2 text-sm text-slate-300 font-medium">{value}/10</span>}
    </div>
  );
}
