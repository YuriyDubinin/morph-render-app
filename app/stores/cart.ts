import { create } from "zustand";
import { addLines, type CartLine, promoPercent, setQuantity } from "~/features/cart/cart";
import { localize, toSource, useI18n } from "~/i18n/translate";

/*
 * Stores live at module level. That is safe for future SSR as long as they are
 * changed only from event handlers and effects, never while rendering.
 */

interface CartState {
  lines: CartLine[];
  promoCode: string;
  add: (lines: CartLine[]) => void;
  setQuantity: (key: string, quantity: number) => void;
  setSelected: (key: string, selected: boolean) => void;
  /** Leaves only one line selected, for "buy now". */
  selectOnly: (key: string) => void;
  remove: (keys: string[]) => void;
  /** Puts the lines back exactly as they were, for "undo". */
  restore: (lines: CartLine[]) => void;
  /** Returns false when the code is unknown. */
  applyPromo: (code: string) => boolean;
}

export const useCart = create<CartState>()((set) => ({
  lines: [],
  promoCode: "",
  add: (lines) => set((state) => ({ lines: addLines(state.lines, toSource(lines)) })),
  setQuantity: (key, quantity) =>
    set((state) => ({ lines: setQuantity(state.lines, key, quantity) })),
  setSelected: (key, selected) =>
    set((state) => ({
      lines: state.lines.map((line) => (line.key === key ? { ...line, selected } : line)),
    })),
  selectOnly: (key) =>
    set((state) => ({
      lines: state.lines.map((line) => ({ ...line, selected: line.key === key })),
    })),
  remove: (keys) =>
    set((state) => ({ lines: state.lines.filter((line) => !keys.includes(line.key)) })),
  restore: (lines) => set({ lines }),
  applyPromo: (code) => {
    const isValid = promoPercent(code) > 0;
    set({ promoCode: isValid ? code.trim().toUpperCase() : "" });
    return isValid;
  },
}));

/** Lines in the current language. The store itself keeps the source text. */
export function useCartLines(): CartLine[] {
  useI18n();
  return localize(useCart((state) => state.lines));
}
