import { useState, useEffect, useCallback } from "react";

// Usage:
//   const { data, isLoading, error, refetch } = useApi(getHomeData);
//   const { data, isLoading, error } = useApi(() => getItemById(id), [id]);
//
// ⚠️ CANONICAL KEY NAME IS `isLoading`, NOT `loading`.
// Every page built from here on must destructure `isLoading`. If you type
// `const { loading } = useApi(...)` it will be `undefined` (always falsy),
// so `if (loading) return <Skeleton />` silently never fires — no error,
// no warning, just a page that skips its loading state forever.

const useApi = (fetchFn, deps = []) => {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const execute = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await fetchFn();
      setData(result);
    } catch (err) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setIsLoading(false);
    }
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    execute();
  }, [execute]);

  return { data, isLoading, error, refetch: execute };
};

export default useApi;