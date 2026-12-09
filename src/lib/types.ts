export type Provider = {
  provider_id: number;
  provider_name: string;
  logo_path: string | null;
  display_priority: number;
};

export type Genre = { id: number; name: string };

export type Title = {
  id: number;
  title: string;
  year: string;
  overview: string;
  poster: string | null;
  rating: number;
};

// A title on its detail page: the basics plus a wide header image and its genres.
export type TitleDetail = Title & {
  backdrop: string | null;
  genres: Genre[];
};

// An AI suggestion: a normal title plus why it fits the watch history.
export type Suggestion = Title & { reason: string };

// Static definition of one <Switch> choice. Active/disabled state is derived at render time.
export type SwitchOption<T extends string | number | null> = {
  label: string;
  value: T;
}

// Static definition of one <Chips> choice.
export type Chip = {
  name: string;
  id: number;
}

// What the form submits: everything needed to pick a title or ask for suggestions.
export type Criteria = {
  mediaType: "movie" | "tv";
  region: string;
  providers: number[];
  genres: number[];
  minRating: number;
  maxRuntime: number | null;
}
