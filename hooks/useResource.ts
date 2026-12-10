import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';

import { readableError } from '../lib/format';

export function useResource<T>(loader: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const request = useRef(0);
  const reload = useCallback(async () => {
    const id = ++request.current;
    setLoading(true);
    setError(null);
    try {
      const result = await loader();
      if (id === request.current) setData(result);
    } catch (cause) {
      if (id === request.current) setError(readableError(cause));
    } finally {
      if (id === request.current) setLoading(false);
    }
  }, [loader]);

  useFocusEffect(useCallback(() => {
    void reload();
    return () => { request.current += 1; };
  }, [reload]));

  return { data, loading, error, reload };
}
