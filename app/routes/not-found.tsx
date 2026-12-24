import { data } from "react-router";

/**
 * Catches unknown URLs. Without a matching route the client would render the
 * error page immediately and mismatch the prerendered loading screen.
 * The page itself is drawn by ErrorBoundary in root.tsx.
 */
export function clientLoader() {
  throw data(null, { status: 404 });
}

export default function NotFound() {
  return null;
}
