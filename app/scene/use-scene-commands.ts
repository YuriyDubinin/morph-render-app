import { useQueryClient } from "@tanstack/react-query";
import { useLocation, useNavigate } from "react-router";
import { t } from "~/i18n/translate";
import { plural } from "~/lib/format";
import { keepTyping } from "~/scene/bar-focus";
import { collapseScene, prepareBar, prepareFlight, revealScreen, sendWave } from "~/scene/effects";
import type { RemovableCondition } from "~/scene/planner";
import type { Scene } from "~/scene/scene";
import { addMessage, addScene, updateScenes, useScenes } from "~/scene/store";

/** The phrase being understood now. A new one takes its place. */
let current: AbortController | null = null;

const historyPosition = (): number => {
  const state: unknown = window.history.state;
  return typeof state === "object" && state !== null && "idx" in state ? Number(state.idx) : 0;
};

export const isLivePath = (pathname: string) => /^\/live(?:\/|$)/.test(pathname);

function announce(scene: Scene) {
  const count = scene.blocks.length;
  useScenes.setState({
    status:
      count > 0
        ? t("Экран собран: {0}", plural(count, ["блок", "блока", "блоков"]))
        : t("Ничего не нашлось"),
  });
}

/** Every change of the assembled screen goes through these commands. */
export function useSceneCommands() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const location = useLocation();

  /** Remembers the ordinary screen to come back to. */
  function rememberOrigin() {
    if (!isLivePath(location.pathname)) {
      const origin = {
        href: location.pathname + location.search,
        position: historyPosition(),
      };
      updateScenes(() => ({ origin }));
    }
  }

  async function show(scene: Scene) {
    addScene(scene);
    announce(scene);
    prepareFlight();
    keepTyping();
    await navigate(`/live/${scene.id}`);
    useScenes.setState({ isChatOpen: false });
    sendWave();
  }

  /** Assembles a screen for a phrase. */
  async function send(text: string) {
    const phrase = text.trim();
    if (!phrase) {
      return;
    }

    current?.abort();
    const controller = new AbortController();
    current = controller;
    const startedAt = window.location.pathname;
    rememberOrigin();
    addMessage(phrase);
    useScenes.setState({ phase: "thinking", status: "" });

    try {
      const { composeFromText } = await import("~/scene/compose");
      const previous = useScenes.getState().scenes.at(-1)?.intent;
      const scene = await composeFromText(phrase, previous, queryClient, controller.signal);
      if (window.location.pathname === startedAt) {
        await show(scene);
      } else {
        // The user went somewhere else meanwhile: do not pull them away, only offer.
        addScene(scene);
        announce(scene);
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        useScenes.setState({ status: t("Не удалось собрать экран, попробуйте ещё раз") });
        console.error(error);
      }
    } finally {
      if (current === controller) {
        current = null;
        useScenes.setState({ phase: "idle" });
      }
    }
  }

  /** The same wish without one condition. */
  async function removeCondition(scene: Scene, position: number, condition: RemovableCondition) {
    const [{ composeFromIntent }, { withoutCondition }] = await Promise.all([
      import("~/scene/compose"),
      import("~/scene/planner"),
    ]);
    const intent = withoutCondition(scene.intent, position, condition);
    const next = await composeFromIntent(scene.text, intent, queryClient);
    addScene(next);
    announce(next);
    void navigate(`/live/${next.id}`, { preventScrollReset: true });
  }

  /** Back to the ordinary screen: the same address, filters and scroll position. */
  async function openOrdinary() {
    current?.abort();
    await collapseScene();
    prepareBar();
    const { origin } = useScenes.getState();
    const steps = origin ? origin.position - historyPosition() : 0;
    if (steps < 0) {
      void navigate(steps);
    } else {
      void navigate(origin?.href ?? "/", { replace: true });
    }
    revealScreen();
  }

  /** From an ordinary screen to the last assembled one. */
  async function returnToScene() {
    const last = useScenes.getState().scenes.at(-1);
    if (last) {
      rememberOrigin();
      await navigate(`/live/${last.id}`);
      sendWave();
    }
  }

  return { send, removeCondition, openOrdinary, returnToScene };
}
