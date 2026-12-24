import { StrictMode, startTransition } from "react";
import { hydrateRoot } from "react-dom/client";
import { HydratedRouter } from "react-router/dom";

import { restoreScenes } from "~/scene/store";
import { restoreLocale } from "~/stores/locale";

// The saved language is ready before the first screen, so the text does not flash in Russian.
await restoreLocale();
restoreScenes();

startTransition(() => {
  hydrateRoot(
    document,
    <StrictMode>
      <HydratedRouter />
    </StrictMode>,
  );
});
