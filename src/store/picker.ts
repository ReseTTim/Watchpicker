// App state shared between the form, the results, the suggestions and the watch history.
import { create } from "zustand";

import type { Criteria } from "@/lib/types";
import type { MediaType } from "@/lib/config";
import {
  loadHistory, saveHistory, upsert, removeEntry, type HistoryEntry,
} from "@/lib/history";

type PickerState = {
  // Set when the form is submitted; null until the first "Pick for me".
  criteria: Criteria | null;
  // Bumped on every submit, so picking again with the same criteria still triggers a new pick.
  pickRequest: number;
  submit: (criteria: Criteria) => void;
  repick: () => void;

  // Watch history, kept in localStorage under its existing key (see lib/history.ts).
  history: HistoryEntry[];
  historyLoaded: boolean;
  loadHistory: () => void;
  mark: (entry: HistoryEntry) => void;
  unmark: (e: { id: number; type: MediaType }) => void;
};

export const usePicker = create<PickerState>()((set) => ({
  criteria: null,
  pickRequest: 0,
  submit: (criteria) => set((s) => ({ criteria, pickRequest: s.pickRequest + 1 })),
  repick: () => set((s) => (s.criteria ? { pickRequest: s.pickRequest + 1 } : s)),

  // Starts empty and is loaded from an effect, so the server render and the first client render match.
  history: [],
  historyLoaded: false,
  loadHistory: () => set({ history: loadHistory(), historyLoaded: true }),
  mark: (entry) => set((s) => ({ history: upsert(s.history, entry) })),
  unmark: (e) => set((s) => ({ history: removeEntry(s.history, e) })),
}));

// Save the history whenever it changes, but never before it was loaded (that would wipe it).
usePicker.subscribe((state, prev) => {
  if (state.historyLoaded && state.history !== prev.history) saveHistory(state.history);
});
