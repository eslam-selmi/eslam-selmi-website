export type QType = "single" | "multi" | "tf" | "text" | "order" | "poll";

export interface QuizQuestion {
  id: string;
  type: QType;
  text: string;
  imageUrl?: string;
  /** options for single/multi/order/poll. For tf the options are fixed. */
  options: string[];
  /** indexes of correct options (single/multi/tf). Order uses options as the correct order. */
  correct: number[];
  /** accepted answers for "text" */
  accepted: string[];
  seconds: number;
  points: number;
}

export interface QuizGame {
  id: string;
  title: string;
  questions: QuizQuestion[];
  updatedAt: number;
}

export type Phase = "lobby" | "question" | "reveal" | "final";

export interface SessionState {
  code: string;
  game: QuizGame;
  phase: Phase;
  qIndex: number;
  startedAt: number;
  /** ids of players who left / were removed by the host */
  removed: string[];
  /** live mode only */
  pausedAt?: number;
  locked?: boolean;
  live?: "host" | "player";
}

export interface PlayerAnswer {
  value: number[] | string;
  ms: number;
  points: number;
  correct: boolean | null;
}

export interface PlayerRecord {
  id: string;
  name: string;
  joinedAt: number;
  answers: Record<string, PlayerAnswer>;
  bot?: boolean;
  /** live mode: server-side total */
  score?: number;
}
