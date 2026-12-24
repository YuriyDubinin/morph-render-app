/** The model runs in Ollama on the computer that serves the app. */
export const MODEL = "qwen2.5:7b";

/** Our own address: the dev and preview servers pass it on to Ollama, see vite.config.ts. */
export const CHAT_PATH = "/yuka/chat";

/** Later than this the screen is built by rules, and the late answer is thrown away. */
export const ANSWER_TIMEOUT_MS = 2500;

export const MODEL_OPTIONS = { temperature: 0, num_ctx: 2048, num_predict: 160 };

/** Keeps the model in memory between phrases: loading it takes several seconds. */
export const KEEP_ALIVE = "30m";
