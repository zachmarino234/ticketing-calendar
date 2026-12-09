import { useEffect, useState } from "react";
import type { Performance } from "../core/types";

export function usePerformances(load: () => Promise<Performance[]>) {
  const [performances, setPerformances] = useState<Performance[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let ignore = false;

    const fetchData = async () => {
      try {
        const performances = await load();
        if (!ignore) {
          setPerformances(performances);
          setLoading(false);
        }
      } catch (err) {
        if (!ignore) {
          setError(err as Error);
          setLoading(false);
        }
      }
    };
    fetchData();
    return () => {
      ignore = true;
    };
  }, []);

  return { performances, loading, error };
}
