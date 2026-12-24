import { useEffect } from "react";
import { useLocation } from "react-router";

import { useToast } from "~/stores/toast";

const PLAIN_MS = 4000;
/** Longer when there is something to press. */
const WITH_ACTION_MS = 8000;

export function Toaster() {
  const toast = useToast((state) => state.toast);
  const hide = useToast((state) => state.hide);

  const { pathname } = useLocation();

  // A message about the previous screen makes no sense on the next one.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs on navigation only
  useEffect(() => hide, [pathname]);

  useEffect(() => {
    if (!toast) {
      return;
    }

    const timer = setTimeout(hide, toast.action ? WITH_ACTION_MS : PLAIN_MS);
    return () => clearTimeout(timer);
  }, [toast, hide]);

  return (
    // Phones show it at the top: the bottom edge belongs to the main action.
    <div
      role="status"
      className="pointer-events-none fixed inset-x-0 top-[calc(var(--bar)+0.5rem)] z-60 flex justify-center px-4 lg:top-auto lg:bottom-8"
    >
      {toast ? (
        <div
          key={toast.id}
          className="pointer-events-auto flex min-h-12 max-w-md items-center gap-2 rounded-xl bg-foreground px-4 text-canvas shadow-lg motion-safe:animate-sheet-in"
        >
          <span className="py-2">{toast.message}</span>
          {toast.action ? (
            <button
              type="button"
              className="min-h-11 px-2 font-semibold underline underline-offset-4"
              onClick={() => {
                toast.action?.onClick();
                hide();
              }}
            >
              {toast.action.label}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
