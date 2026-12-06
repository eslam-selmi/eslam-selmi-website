// Readable public URLs. The pages still read their old query params internally; the router rewrites both ways,
// so /tools/needs-analysis shows in the address bar and old /tools?t=tna links keep working (and get cleaned).
const TOOLS: Record<string, string> = { tna: "needs-analysis", perf: "pre-training-performance", exam: "trainer-license-practice" };
const GAMES: Record<string, string> = { play: "first-day-on-the-floor", race: "team-race", cards: "printable-team-cards" };
const inv = (m: Record<string, string>) => Object.fromEntries(Object.entries(m).map(([k, v]) => [v, k]));
const TOOLS_INV = inv(TOOLS);
const GAMES_INV = inv(GAMES);

export const TOOL_SLUG = TOOLS;
export const GAME_SLUG = GAMES;

function withSearch(url: URL, path: string, key?: string, val?: string): URL {
  const u = new URL(url.href);
  u.pathname = path;
  if (key && val) u.searchParams.set(key, val);
  return u;
}

/** public (clean) URL -> internal URL the routes understand */
export function cleanToInternal(url: URL): URL | undefined {
  const m = url.pathname.replace(/\/+$/, "").split("/").filter(Boolean);
  if (m[0] === "tools" && m.length === 2 && TOOLS_INV[m[1]]) return withSearch(url, "/tools", "t", TOOLS_INV[m[1]]);
  if (m[0] === "games" && m.length === 2 && GAMES_INV[m[1]]) return withSearch(url, "/games", "g", GAMES_INV[m[1]]);
  if (m[0] === "quiz" && m[1] === "join" && m.length === 3 && /^[1-9]\d{5}$/.test(m[2])) return withSearch(url, "/quiz", "play", m[2]);
  if (m[0] === "auth" && m.length === 2 && m[1] === "admin") return withSearch(url, "/auth", "role", "admin");
  if (m[0] === "auth" && m.length === 2 && m[1] === "signup") return withSearch(url, "/auth", "mode", "signup");
  return undefined;
}

/** internal URL -> public (clean) URL */
export function internalToClean(url: URL): URL | undefined {
  const p = url.pathname.replace(/\/+$/, "");
  const sp = url.searchParams;
  const take = (key: string, path: string) => { const u = new URL(url.href); u.pathname = path; u.searchParams.delete(key); return u; };
  if (p === "/tools" && TOOLS[sp.get("t") ?? ""]) return take("t", `/tools/${TOOLS[sp.get("t")!]}`);
  if (p === "/games" && GAMES[sp.get("g") ?? ""]) return take("g", `/games/${GAMES[sp.get("g")!]}`);
  if (p === "/quiz" && /^[1-9]\d{5}$/.test(sp.get("play") ?? "")) return take("play", `/quiz/join/${sp.get("play")}`);
  if (p === "/auth" && sp.get("role") === "trainee" && !sp.get("mode")) return take("role", "/auth");
  if (p === "/auth" && sp.get("role") === "admin" && !sp.get("mode")) return take("role", "/auth/admin");
  if (p === "/auth" && sp.get("mode") === "signup" && (!sp.get("role") || sp.get("role") === "trainee")) { const u = take("mode", "/auth/signup"); u.searchParams.delete("role"); return u; }
  return undefined;
}
