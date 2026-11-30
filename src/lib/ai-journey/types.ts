export type Beat = { who: "narrator" | "sara" | "omar" | "you"; text: string };

export type ChoiceAct = {
  t: "choice";
  title: string;
  q: string;
  opts: { x: string; ok: boolean; why: string }[];
};
export type FlawAct = {
  t: "flaw";
  title: string;
  intro: string;
  /** Text split into clickable segments. A segment with `flaw` is a real problem. */
  segs: { s: string; flaw?: string }[];
};
export type SortAct = {
  t: "sort";
  title: string;
  intro: string;
  buckets: { id: string; label: string }[];
  items: { x: string; b: string; why: string }[];
};
export type PromptAct = {
  t: "prompt";
  title: string;
  intro: string;
  scenario: string;
  rubric: { id: string; label: string; any: string[]; tip: string }[];
  model: string;
};
export type PickAct = {
  t: "pick";
  title: string;
  intro: string;
  /** pick the supported conclusions only */
  items: { x: string; ok: boolean; why: string }[];
};
export type BudgetAct = {
  t: "budget";
  title: string;
  intro: string;
  cap: number;
  unit: string;
  /** need: every tag in `need` must be covered, and no `bad` item selected */
  need: { tag: string; label: string }[];
  items: { id: string; name: string; cost: number; tags: string[]; note: string; bad?: string }[];
};
export type OrderAct = {
  t: "order";
  title: string;
  intro: string;
  /** listed in the CORRECT order; UI shuffles */
  steps: { x: string; why: string }[];
};
export type RoiAct = {
  t: "roi";
  title: string;
  intro: string;
};
export type Act = ChoiceAct | FlawAct | SortAct | PromptAct | PickAct | BudgetAct | OrderAct | RoiAct;

export type FileRef = { name: string; href: string; what: string };
export type ToolCard = { name: string; free: string; paid: string; ar: string; src: string };

export type Unit = {
  id: number;
  key: string;
  title: string;
  place: string;
  hook: string;
  scene: Beat[];
  learn: { h: string; p: string }[];
  acts: Act[];
  files: FileRef[];
  tools: ToolCard[];
  closing: Beat[];
};
