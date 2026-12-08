import type { MediaType } from "@/lib/config";
import type { SwitchOption } from "@/lib/types";

// How much time you have. `null` = no limit.
export const TIME_OPTIONS: SwitchOption<number | null>[] = [
  { label: "30 min", value: 30 },
  { label: "90 min", value: 90 },
  { label: "2 hours", value: 120 },
  { label: "Hit me", value: null },
];

// Anything shorter than this only fits an episode, so it forces Series.
export const SERIES_ONLY_UNDER = 60;

export const MEDIA_TYPE_OPTIONS: SwitchOption<MediaType>[] = [
  { label: "Series", value: "tv" },
  { label: "Movie", value: "movie" },
];
