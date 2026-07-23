export default function Footer() {
  return (
    <footer className="border-t border-white/5 mt-16 px-4 md:px-8 py-8 text-sm text-slate-400">
      <p>
        Data and images provided by{' '}
        <a
          href="https://www.themoviedb.org/"
          target="_blank"
          rel="noreferrer"
          className="text-accent-blue hover:underline"
        >
          The Movie Database (TMDB)
        </a>
        . This product is not endorsed or certified by TMDB.
      </p>
    </footer>
  );
}
