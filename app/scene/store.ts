import { create } from "zustand";
import { isScene, SCENE_VERSION, type Scene } from "~/scene/scene";

const STORAGE_KEY = "morph-render:scenes";
const MAX_SCENES = 12;
const MAX_MESSAGES = 30;

export interface ChatMessage {
  id: number;
  text: string;
}

/** The ordinary screen the user came from. */
export interface Origin {
  href: string;
  /** Position in the browser history. */
  position: number;
}

interface SceneState {
  /** The newest is the last one. */
  scenes: Scene[];
  messages: ChatMessage[];
  origin: Origin | null;
  /** Whether an ordinary screen offers to return to the assembled one. */
  isOffered: boolean;
  isChatOpen: boolean;
  /** Whether the page has the line and whether it is on the screen now. */
  bar: "none" | "visible" | "hidden";
  phase: "idle" | "thinking";
  /** For screen readers: what has just happened. */
  status: string;
}

export const useScenes = create<SceneState>()(() => ({
  scenes: [],
  messages: [],
  origin: null,
  isOffered: false,
  isChatOpen: false,
  bar: "none",
  phase: "idle",
  status: "",
}));

type SavedState = Pick<SceneState, "scenes" | "messages" | "origin" | "isOffered">;

function save() {
  const { scenes, messages, origin, isOffered } = useScenes.getState();
  const saved: SavedState & { version: number } = {
    version: SCENE_VERSION,
    scenes,
    messages,
    origin,
    isOffered,
  };
  try {
    // Until the tab is closed: phrases are nobody else's business.
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  } catch {
    // Storage can be blocked or full; the screens then last until a reload.
  }
}

/** Changes what survives a reload. */
export function updateScenes(change: (state: SceneState) => Partial<SavedState>) {
  useScenes.setState(change);
  save();
}

/** Brings back the screens after a reload. Runs in the browser before the first render. */
export function restoreScenes() {
  try {
    const saved: unknown = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "null");
    if (typeof saved !== "object" || saved === null) {
      return;
    }
    const { version, scenes, messages, origin, isOffered } = saved as Partial<
      SavedState & { version: number }
    >;
    if (version !== SCENE_VERSION || !Array.isArray(scenes) || !Array.isArray(messages)) {
      return;
    }
    useScenes.setState({
      scenes: scenes.filter(isScene),
      messages: messages.filter(
        (item) => typeof item?.id === "number" && typeof item.text === "string",
      ),
      // Only an address inside the app.
      origin: origin && /^\/(?!\/)/.test(origin.href) ? origin : null,
      isOffered: isOffered === true,
    });
  } catch {
    // Broken data must not stop the app: it starts with an empty chat.
  }
}

export function addMessage(text: string) {
  updateScenes(({ messages }) => ({
    messages: [...messages, { id: (messages.at(-1)?.id ?? 0) + 1, text }].slice(-MAX_MESSAGES),
  }));
}

export function addScene(scene: Scene) {
  updateScenes(({ scenes }) => ({
    scenes: [...scenes, scene].slice(-MAX_SCENES),
    isOffered: true,
  }));
}

export function setBlockView(sceneId: string, blockId: string, value: string) {
  updateScenes(({ scenes }) => ({
    scenes: scenes.map((scene) =>
      scene.id === sceneId ? { ...scene, view: { ...scene.view, [blockId]: value } } : scene,
    ),
  }));
}
