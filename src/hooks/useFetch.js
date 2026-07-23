import { useEffect, useState, useCallback } from 'react';

/**
 * Generic async-fetch hook: runs `fetcher` whenever `deps` change,
 * exposing { data, loading, error }. Guards against setting state on an
 * unmounted component (fast tab switches, route changes).
 *
 * Usage:
 *   const { data, loading, error } = useFetch(() => tmdb.getTrending(), []);
 */
export function useFetch(fetcher, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: null });

  const run = useCallback(() => {
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: null }));

    fetcher()
      .then((data) => {
        if (!cancelled) setState({ data, loading: false, error: null });
      })
      .catch((error) => {
        if (!cancelled) setState({ data: null, loading: false, error });
      });

    return () => {
      cancelled = true;
    };
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => run(), [run]);

  return state;
}
