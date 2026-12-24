import { create } from "zustand";

const RECENT_LIMIT = 5;

interface PreferencesState {
  addressId: string;
  paymentId: string;
  /** Keys like "product:p1". */
  favorites: string[];
  recentSearches: string[];
  setAddress: (id: string) => void;
  setPayment: (id: string) => void;
  toggleFavorite: (key: string) => void;
  rememberSearch: (query: string) => void;
}

export const usePreferences = create<PreferencesState>()((set) => ({
  addressId: "home",
  paymentId: "demo-card",
  favorites: [],
  recentSearches: [],
  setAddress: (addressId) => set({ addressId }),
  setPayment: (paymentId) => set({ paymentId }),
  toggleFavorite: (key) =>
    set((state) => ({
      favorites: state.favorites.includes(key)
        ? state.favorites.filter((item) => item !== key)
        : [...state.favorites, key],
    })),
  rememberSearch: (query) =>
    set((state) => ({
      recentSearches: [query, ...state.recentSearches.filter((item) => item !== query)].slice(
        0,
        RECENT_LIMIT,
      ),
    })),
}));
