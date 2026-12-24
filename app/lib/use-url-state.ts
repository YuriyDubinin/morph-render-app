import { useSearchParams } from "react-router";

/** Filters and tabs live in the URL: they survive reloads, sharing and the back button. */
export function useUrlState() {
  const [params, setParams] = useSearchParams();

  function set(changes: Record<string, string | null>) {
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        for (const [name, value] of Object.entries(changes)) {
          if (value) {
            next.set(name, value);
          } else {
            next.delete(name);
          }
        }
        return next;
      },
      { replace: true, preventScrollReset: true },
    );
  }

  return { params, set };
}
