export type Generation = {
  id: string;
  userId: string;
  storagePath: string;
  hash: string;
  url: string | null;

  prompt: string;
  charPrompts: string[];
  negative: string;
  model: string;
  sampler: string;
  steps: number | null;
  guidance: number | null;
  scheduler: string;
  seed: number | null;
  width: number | null;
  height: number | null;
  tags: string[];
  favorite: boolean;

  takenAt: string;
  /** "YYYY-MM-DD" — drives the sidebar tree and scope filtering. */
  dateKey: string;
  dateLabel: string;
  timeLabel: string;
  /** "HHMM" — secondary sort key within a day. */
  time: string;
};

export type Member = {
  id: string;
  displayName: string;
  avatarUrl: string;
};

/** `'all'` | `'fav'` | a date key: `'2026'`, `'2026-04'`, `'2026-04-06'`. */
export type Scope = string;

export type Density = "278px" | "188px";

export type CopyChoice = "main" | "char" | "all";
