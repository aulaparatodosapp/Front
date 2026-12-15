import { useCallback, useEffect, useState } from "react";

/**
 * Carga datos cada vez que cambia `load` (memorizarla con useCallback; `null` = todavía no).
 * `reload` vuelve a pedirlos sin borrar lo que ya se muestra.
 */
export function useLoad<T>(load: (() => Promise<T>) | null) {
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState<{ load: () => Promise<T>; data?: T; error?: string } | null>(null);

  useEffect(() => {
    if (!load) return;

    let active = true;

    load()
      .then((data) => {
        if (active) setResult({ load, data });
      })
      .catch((error: unknown) => {
        if (active) setResult({ load, error: error instanceof Error ? error.message : "No se pudieron cargar los datos." });
      });

    return () => {
      active = false;
    };
  }, [load, version]);

  const current = result && result.load === load ? result : null;
  const reload = useCallback(() => setVersion((value) => value + 1), []);

  return { data: current?.data, error: current?.error, loading: !current, reload };
}
