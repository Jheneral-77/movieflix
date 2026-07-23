import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { WatchlistProvider } from './context/WatchlistContext';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import HomePage from './pages/HomePage';
import MovieDetailsPage from './pages/MovieDetailsPage';
import DiscoverPage from './pages/DiscoverPage';
import WatchlistPage from './pages/WatchlistPage';

/**
 * App — top-level composition: global providers wrap the router, the
 * router wraps a persistent Navbar/Footer shell around each page.
 */
export default function App() {
  return (
    <WatchlistProvider>
      <BrowserRouter>
        <Navbar />
        <main className="min-h-screen bg-base">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/movie/:id" element={<MovieDetailsPage />} />
            <Route path="/discover" element={<DiscoverPage />} />
            <Route path="/watchlist" element={<WatchlistPage />} />
          </Routes>
        </main>
        <Footer />
      </BrowserRouter>
    </WatchlistProvider>
  );
}
