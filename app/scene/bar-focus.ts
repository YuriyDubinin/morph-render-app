export const YUKA_INPUT_ID = "yuka-input";

/** Puts the cursor into the line without opening the panel over the screen. */
export function focusBar() {
  const input = document.getElementById(YUKA_INPUT_ID);
  if (input) {
    input.dataset.quiet = "";
    input.focus({ preventScroll: true });
    delete input.dataset.quiet;
  }
}

let isTyping = false;

/** The field is replaced together with the page, and the user may go on typing. */
export function keepTyping() {
  const active = document.activeElement;
  isTyping = active instanceof HTMLInputElement && active.closest("[data-yuka-field]") !== null;
}

/** Called by the line of the new page. */
export function resumeTyping() {
  if (isTyping) {
    isTyping = false;
    focusBar();
  }
}

export const isFocusedQuietly = (input: HTMLElement) => input.dataset.quiet !== undefined;
