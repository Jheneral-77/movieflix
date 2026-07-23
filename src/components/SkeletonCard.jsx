/**
 * SkeletonCard — shimmering placeholder shown while a MovieRow/grid is
 * loading. Matches MovieCard's aspect ratio exactly so layout doesn't shift
 * when real data arrives.
 */
export default function SkeletonCard({ className = '' }) {
  return (
    <div className={`flex-shrink-0 w-[160px] sm:w-[180px] md:w-[200px] ${className}`}>
      <div className="skeleton animate-shimmer aspect-[2/3] rounded-lg" />
      <div className="skeleton animate-shimmer h-3 w-3/4 rounded mt-2" />
      <div className="skeleton animate-shimmer h-3 w-1/2 rounded mt-1.5" />
    </div>
  );
}
