import { create } from "zustand";
import { isScene, SCENE_VERSION, type Scene } from "~/scene/scene";

const STORAGE_KEY = "morph-render:scenes";
const MAX_SCENES = 12;
const MAX_RECENT = 5;

/** The ordinary screen the user came from. */
export interface Origin {
  href: string;
  /** Position in the browser history. */
  position: number;
}

interface SceneState {
  /** The newest is the last one. */
  scenes: Scene[];
  /** Finished phrases, the newest first. */
  recent: string[];
  origin: Origin | null;
  /** Whether an ordinary screen offers to return to the assembled one. */
  isOffered: boolean;
  isChatOpen: boolean;
  /** Whether the page has the line and whether it is on the screen now. */
  bar: "none" | "visible" | "hidden";
  /** What is written in the field now. The screen follows it. */
  text: string;
  /** The assembled screen that follows the text. Null on ordinary pages. */
  liveId: string | null;
  phase: "idle" | "thinking";
  /** For screen readers: what has just happened. */
  status: string;
}

export const useScenes = create<SceneState>()(() => ({
  scenes: [],
  recent: [],
  origin: null,
  isOffered: false,
  isChatOpen: false,
  bar: "none",
  text: "",
  liveId: null,
  phase: "idle",
  status: "",
}));

type SavedState = Pick<SceneState, "scenes" | "recent" | "origin" | "isOffered">;

function save() {
  const { scenes, recent, origin, isOffered } = useScenes.getState();
  const saved: SavedState & { version: number } = {
    version: SCENE_VERSION,
    scenes,
    recent,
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
    const { version, scenes, recent, origin, isOffered } = saved as Partial<
      SavedState & { version: number }
    >;
    if (version !== SCENE_VERSION || !Array.isArray(scenes) || !Array.isArray(recent)) {
      return;
    }
    useScenes.setState({
      scenes: scenes.filter(isScene),
      recent: recent.filter((phrase) => typeof phrase === "string"),
      // Only an address inside the app.
      origin: origin && /^\/(?!\/)/.test(origin.href) ? origin : null,
      isOffered: isOffered === true,
    });
  } catch {
    // Broken data must not stop the app: it starts from the beginning.
  }
}

/** A longer version of a phrase takes the place of the shorter one. */
export function rememberPhrase(text: string) {
  const phrase = text.trim();
  updateScenes(({ recent }) => ({
    recent: [phrase, ...recent.filter((other) => !phrase.startsWith(other))].slice(0, MAX_RECENT),
  }));
}

export function addScene(scene: Scene) {
  updateScenes(({ scenes }) => ({
    scenes: [...scenes, scene].slice(-MAX_SCENES),
    isOffered: true,
  }));
}

export function changeScene(id: string, change: (scene: Scene) => Scene) {
  updateScenes(({ scenes }) => ({
    scenes: scenes.map((scene) => (scene.id === id ? change(scene) : scene)),
  }));
}

export const setBlockView = (sceneId: string, blockId: string, value: string) =>
  changeScene(sceneId, (scene) => ({ ...scene, view: { ...scene.view, [blockId]: value } }));
