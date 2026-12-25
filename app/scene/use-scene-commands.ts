import { type QueryClient, useQueryClient } from "@tanstack/react-query";
import { useLayoutEffect } from "react";
import { type Location, matchPath, useLocation, useNavigate } from "react-router";
import { t } from "~/i18n/translate";
import { plural } from "~/lib/format";
import type { Service } from "~/lib/yuka-agent";
import { collapseScene, prepareBar, revealScreen, scrollToTop, sendWave } from "~/scene/effects";
import type { RemovableCondition } from "~/scene/planner";
import { isSameScreen, keepChoice, type Scene } from "~/scene/scene";
import {
  addScene,
  changeScene,
  type Origin,
  rememberPhrase,
  updateScenes,
  useScenes,
} from "~/scene/store";
import { LONG_PAUSE, QUICK_PAUSE } from "~/scene/timing";

/*
 * The screen always shows what is written in the field. There is one field and one screen at a
 * time, so the loop is shared by everybody who uses the commands.
 */

let timers: ReturnType<typeof setTimeout>[] = [];
/** The question that is being answered now. Any new letter cancels it. */
let question: AbortController | null = null;
const isWordEnded = (text: string) => /\S[\s,;!?]$/.test(text);

/** The part of the text that the screen already shows. */
let shownText = "";
/** The last finished phrase, in case the user erases it letter by letter. */
let finishedText = "";
/** The page on the screen. */
let here: Pick<Location, "pathname" | "search"> = { pathname: "/", search: "" };

const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

const historyPosition = (): number => {
  const state: unknown = window.history.state;
  return typeof state === "object" && state !== null && "idx" in state ? Number(state.idx) : 0;
};

export const isLivePath = (pathname: string) => /^\/live(?:\/|$)/.test(pathname);

/** Pages with the line of Yuka. The others have the floating orb. */
export const hasBar = (pathname: string) => pathname === "/" || isLivePath(pathname);

function stop() {
  for (const timer of timers) {
    clearTimeout(timer);
  }
  timers = [];
  question?.abort();
  question = null;
  useScenes.setState({ phase: "idle" });
}

function forget() {
  shownText = "";
  finishedText = "";
}

function liveScene(): Scene | undefined {
  const { scenes, liveId } = useScenes.getState();
  return scenes.find((scene) => scene.id === liveId);
}

/** Keeps the phrase for later when the user is done with it. */
function finishPhrase(phrase = useScenes.getState().text) {
  if (phrase.trim() && liveScene()?.blocks.length) {
    rememberPhrase(phrase);
  }
}

/** Only for finished phrases: a screen reader must not talk over every letter. */
function announce({ blocks }: Scene) {
  useScenes.setState({
    status:
      blocks.length > 0
        ? t("Экран собран: {0}", plural(blocks.length, ["блок", "блока", "блоков"]))
        : t("Ничего не нашлось"),
  });
}

/** Remembers the ordinary screen to come back to. */
function rememberOrigin() {
  if (!isLivePath(here.pathname)) {
    const origin: Origin = { href: here.pathname + here.search, position: historyPosition() };
    updateScenes(() => ({ origin }));
  }
}

/** Follows the browser: the text in the field belongs to the page that is open. */
export function useSceneRoute() {
  const { pathname, search } = useLocation();

  useLayoutEffect(() => {
    here = { pathname, search };
  }, [pathname, search]);

  useLayoutEffect(() => {
    const { sceneId } = matchPath("/live/:sceneId", pathname)?.params ?? {};
    const { scenes, liveId } = useScenes.getState();
    const scene = scenes.find(({ id }) => id === sceneId);
    // The same when the page was opened for the text: the user may have typed more since then.
    if ((scene?.id ?? null) !== liveId) {
      stop();
      finishPhrase();
      forget();
      shownText = scene?.text ?? "";
      useScenes.setState({ text: shownText, liveId: scene?.id ?? null, status: "" });
      if (liveId && !scene) {
        useScenes.setState({ isChatOpen: false });
      }
    }
    if (pathname === "/") {
      useScenes.setState({ isChatOpen: false });
    }
  }, [pathname]);
}

/** Every change of the assembled screen goes through these commands. */
export function useSceneCommands() {
  const queryClient: QueryClient = useQueryClient();
  const navigate = useNavigate();

  /** Opens the screen the first time, then changes it in place. */
  async function show(scene: Scene) {
    const { text } = useScenes.getState();
    const shown = liveScene();
    if (shown) {
      const isSame = isSameScreen(shown, scene);
      const isBestSame = shown.blocks[0]?.id === scene.blocks[0]?.id;
      changeScene(shown.id, (old) => ({ ...(isSame ? old : keepChoice(old, scene)), text }));
      if (!isBestSame) {
        scrollToTop();
      }
      return;
    }

    rememberOrigin();
    addScene({ ...scene, text });
    useScenes.setState({ liveId: scene.id });
    prepareBar();
    await navigate(`/live/${scene.id}`, { replace: isLivePath(here.pathname) });
    sendWave();
  }

  /** A short pause: only what is already clear. */
  async function lookQuickly(text: string) {
    const { glance } = await import("~/scene/compose");
    const seen = await glance(text, useScenes.getState().liveId ?? newId(), queryClient);
    if (!seen || text !== useScenes.getState().text) {
      return;
    }
    // "до 700 п" is understood worse than "до 700": the screen does not step back.
    const isStepBack = text.startsWith(shownText)
      ? seen.used <= shownText.length
      : // The same when the end is being erased.
        shownText.startsWith(text) && seen.used < text.length;
    if (!isStepBack) {
      shownText = text.slice(0, seen.used);
      await show(seen.scene);
    }
  }

  /** A long pause: everything that can be understood, with the help of the model. */
  async function lookCarefully(text: string) {
    const controller = new AbortController();
    question = controller;
    useScenes.setState({ phase: "thinking" });

    try {
      const { compose } = await import("~/scene/compose");
      const id = useScenes.getState().liveId ?? newId();
      const scene = await compose(text, id, queryClient, controller.signal);
      controller.signal.throwIfAborted();
      const shown = liveScene();
      if (scene && (scene.blocks.length > 0 || !shown?.blocks.length)) {
        // Another phrase was written over the previous one.
        if (finishedText && finishedText.slice(0, 3) !== text.slice(0, 3)) {
          finishPhrase(finishedText);
        }
        if (scene.blocks.length > 0 && !finishedText.startsWith(text)) {
          finishedText = text;
        }
        shownText = text;
        void show(scene);
      } else if (shown) {
        // Nothing better is found, so the last good screen stays.
        changeScene(shown.id, (old) => ({ ...old, text }));
      }
      if (scene) {
        announce(scene);
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        useScenes.setState({ status: t("Не удалось собрать экран, попробуйте ещё раз") });
        console.error(error);
      }
    } finally {
      if (question === controller) {
        question = null;
        useScenes.setState({ phase: "idle" });
      }
    }
  }

  /** Changes the text, and the screen follows. With `isFinished` it does not wait for a pause. */
  function write(text: string, isFinished = false) {
    stop();
    useScenes.setState({ text });
    if (!text.trim()) {
      timers = [setTimeout(() => void leave(), isFinished ? 0 : LONG_PAUSE)];
    } else if (isFinished) {
      void lookCarefully(text);
    } else {
      timers = [
        setTimeout(() => void lookQuickly(text), isWordEnded(text) ? 0 : QUICK_PAUSE),
        setTimeout(() => void lookCarefully(text), LONG_PAUSE),
      ];
    }
  }

  /** Takes the words of the condition out of the text. */
  async function removeCondition(service: Service | null, condition: RemovableCondition) {
    const { withoutWordsOf } = await import("~/scene/compose");
    const { text } = useScenes.getState();
    write(await withoutWordsOf(text, service, condition, queryClient), true);
  }

  /** Back to the ordinary screen: the same address, filters and scroll position. */
  function closeScene(isOffered: boolean) {
    stop();
    forget();
    prepareBar();
    updateScenes(() => ({ isOffered }));
    useScenes.setState({ text: "", liveId: null, status: "" });
    const { origin } = useScenes.getState();
    const steps = origin ? origin.position - historyPosition() : 0;
    if (steps < 0) {
      void navigate(steps);
    } else {
      void navigate(origin?.href ?? "/", { replace: true });
    }
    revealScreen();
  }

  /** The user has erased everything and may go on typing. */
  async function leave() {
    if (!liveScene()) {
      return;
    }
    finishPhrase(finishedText);
    const { origin } = useScenes.getState();
    const isTyping = document.activeElement?.closest("[data-yuka-field]");
    if (isTyping && !hasBar(origin?.href.split("?")[0] ?? "/")) {
      // That page has no line, so the chat takes the field over.
      useScenes.setState({ isChatOpen: true });
    }
    closeScene(false);
  }

  async function openOrdinary() {
    stop();
    finishPhrase();
    await collapseScene();
    useScenes.setState({ isChatOpen: false });
    closeScene(true);
  }

  /** From an ordinary screen to the last assembled one. */
  async function returnToScene() {
    const last = useScenes.getState().scenes.at(-1);
    if (last) {
      rememberOrigin();
      prepareBar();
      await navigate(`/live/${last.id}`);
      sendWave();
    }
  }

  return { write, finishPhrase, removeCondition, openOrdinary, returnToScene };
}
