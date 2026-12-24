import { createContext, type ReactNode, use } from "react";
import { useSearchParams } from "react-router";

interface UrlState {
  params: URLSearchParams;
  /** Null removes a parameter. */
  set: (changes: Record<string, string | null>) => void;
}

const LocalState = createContext<UrlState | null>(null);

function withChanges(previous: URLSearchParams, changes: Record<string, string | null>) {
  const next = new URLSearchParams(previous);
  for (const [name, value] of Object.entries(changes)) {
    if (value) {
      next.set(name, value);
    } else {
      next.delete(name);
    }
  }
  return next;
}

/**
 * Filters and tabs live in the URL: they survive reloads, sharing and the back button.
 * Inside `LocalUrlState` the same component keeps them to itself and does not notice it.
 */
export function useUrlState(): UrlState {
  const [params, setParams] = useSearchParams();
  const local = use(LocalState);

  return (
    local ?? {
      params,
      set: (changes) =>
        setParams((previous) => withChanges(previous, changes), {
          replace: true,
          preventScrollReset: true,
        }),
    }
  );
}

interface LocalUrlStateProps {
  /** Written like a query string: "in=2030-05-09&guests=2". */
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
}

/** Gives a part of the screen its own filters, so two lists do not share one URL. */
export function LocalUrlState({ value, onChange, children }: LocalUrlStateProps) {
  const params = new URLSearchParams(value);

  return (
    <LocalState
      value={{ params, set: (changes) => onChange(withChanges(params, changes).toString()) }}
    >
      {children}
    </LocalState>
  );
}
