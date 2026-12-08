// UI-only state: which requests are running, so components can disable or block what depends on them.
import { create } from "zustand";

export type LoadingKey = "pick" | "providers" | "genres" | "suggest";

type UiState = {
  // A counter per key, not a boolean: two overlapping requests must both finish before it is idle again.
  pending: Partial<Record<LoadingKey, number>>;
  track: <T>(key: LoadingKey, work: Promise<T>) => Promise<T>;
  // Call it inside the selector, so the component re-renders when it changes:
  //   const picking = useUi((s) => s.isLoading("pick"));
  isLoading: (key: LoadingKey) => boolean;
};

export const useUi = create<UiState>()((set, get) => ({
  pending: {},
  // Wrap a request: counts up when it starts and down when it ends, also when it fails.
  track: async (key, work) => {
    set((s) => ({ pending: { ...s.pending, [key]: (s.pending[key] ?? 0) + 1 } }));
    try {
      return await work;
    } finally {
      set((s) => ({ pending: { ...s.pending, [key]: Math.max(0, (s.pending[key] ?? 1) - 1) } }));
    }
  },
  isLoading: (key) => (get().pending[key] ?? 0) > 0,
}));
