import { create } from "zustand";
import { t } from "~/i18n/translate";

interface Toast {
  id: number;
  message: string;
  action?: { label: string; onClick: () => void };
}

interface ToastState {
  toast: Toast | null;
  show: (message: string, action?: Toast["action"]) => void;
  hide: () => void;
}

export const useToast = create<ToastState>()((set) => ({
  toast: null,
  show: (message, action) =>
    set((state) => ({ toast: { id: (state.toast?.id ?? 0) + 1, message, action } })),
  hide: () => set({ toast: null }),
}));

/** Honest answer for controls whose feature is not built yet. */
export function showSoon() {
  useToast.getState().show(t("Скоро появится"));
}
