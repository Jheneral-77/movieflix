import { useState, useEffect } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Search, Film, Bookmark } from 'lucide-react';
import SearchOverlay from '../SearchOverlay';

/**
 * Navbar — sticky, glassmorphic. Becomes fully opaque after scrolling past
 * the hero so nav text stays legible over any backdrop image.
 */
export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-colors duration-300 ${
          scrolled ? 'bg-base/90 backdrop-blur-md border-b border-white/5' : 'bg-gradient-to-b from-base/80 to-transparent'
        }`}
      >
        <nav className="flex items-center justify-between px-4 md:px-8 h-16">
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2 font-display text-2xl tracking-wide text-accent-red">
              <Film size={24} />
              MovieFlix
            </Link>
            <div className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
              <NavLink to="/" end className={({ isActive }) => (isActive ? 'text-white' : 'hover:text-white transition-colors')}>
                Home
              </NavLink>
              <NavLink to="/discover" className={({ isActive }) => (isActive ? 'text-white' : 'hover:text-white transition-colors')}>
                Discover
              </NavLink>
              <NavLink to="/watchlist" className={({ isActive }) => (isActive ? 'text-white' : 'hover:text-white transition-colors')}>
                My List
              </NavLink>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setSearchOpen(true)}
              aria-label="Search movies"
              className="p-2 rounded-full hover:bg-white/10 transition-colors"
            >
              <Search size={20} />
            </button>
            <Link
              to="/watchlist"
              aria-label="My watchlist"
              className="p-2 rounded-full hover:bg-white/10 transition-colors md:hidden"
            >
              <Bookmark size={20} />
            </Link>
          </div>
        </nav>
      </header>

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
