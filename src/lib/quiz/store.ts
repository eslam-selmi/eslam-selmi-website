// DEMO STORE. Everything lives in this browser (localStorage + the storage event), so a host tab and
// player tabs on the SAME browser can play together. Nothing touches the live database.
import { useEffect, useState } from "react";
import type { PlayerRecord, QuizGame, SessionState } from "./types";
import { sampleGame } from "./sample";
import { liveMode, liveSaveSession, liveSnap, subscribeLive } from "./live";

const P = "quiz-demo:";
const read = <T,>(k: string): T | null => {
  try {
    const v = localStorage.getItem(P + k);
    return v ? (JSON.parse(v) as T) : null;
  } catch {
    return null;
  }
};
const write = (k: string, v: unknown) => {
  localStorage.setItem(P + k, JSON.stringify(v));
  window.dispatchEvent(new CustomEvent("quiz-demo", { detail: k }));
};

export function useStoreValue<T>(key: string, init: () => T | null): [T | null, (v: T) => void] {
  const [val, setVal] = useState<T | null>(null);
  useEffect(() => {
    const load = () => setVal(read<T>(key) ?? init());
    load();
    const on = (e: Event) => {
      const k = e instanceof StorageEvent ? e.key?.replace(P, "") : (e as CustomEvent).detail;
      if (!k || k === key || k.startsWith(key)) load();
    };
    window.addEventListener("storage", on);
    window.addEventListener("quiz-demo", on);
    return () => {
      window.removeEventListener("storage", on);
      window.removeEventListener("quiz-demo", on);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return [val, (v) => write(key, v)];
}

export const loadGames = (): QuizGame[] => {
  const g = read<QuizGame[]>("games");
  if (g && g.length) return g;
  const seeded = [sampleGame()];
  write("games", seeded);
  return seeded;
};
export const saveGames = (g: QuizGame[]) => write("games", g);

export const newCode = () => String(Math.floor(100000 + Math.random() * 900000));

export function createSession(game: QuizGame): SessionState {
  const s: SessionState = { code: newCode(), game, phase: "lobby", qIndex: 0, startedAt: 0, removed: [] };
  write(`s:${s.code}`, s);
  return s;
}
export const getSession = (code: string) => (liveMode.has(code) ? liveSnap(code)?.session ?? null : read<SessionState>(`s:${code}`));
export const saveSession = (s: SessionState) => (liveMode.has(s.code) ? void liveSaveSession(s.code, s) : write(`s:${s.code}`, s));

export const getPlayer = (code: string, id: string) => read<PlayerRecord>(`p:${code}:${id}`);
export const savePlayer = (code: string, p: PlayerRecord) => write(`p:${code}:${p.id}`, p);

export function listPlayers(code: string): PlayerRecord[] {
  const out: PlayerRecord[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)!;
    if (k.startsWith(`${P}p:${code}:`)) {
      try {
        out.push(JSON.parse(localStorage.getItem(k)!));
      } catch {
        /* ignore */
      }
    }
  }
  return out;
}

export function useSession(code: string) {
  const [s, setS] = useState<SessionState | null>(null);
  useEffect(() => {
    if (liveMode.has(code)) return subscribeLive(code, () => setS(liveSnap(code)?.session ?? null));
    const load = () => setS(getSession(code));
    load();
    const on = () => load();
    window.addEventListener("storage", on);
    window.addEventListener("quiz-demo", on);
    return () => {
      window.removeEventListener("storage", on);
      window.removeEventListener("quiz-demo", on);
    };
  }, [code]);
  return s;
}

export function usePlayers(code: string) {
  const [ps, setPs] = useState<PlayerRecord[]>([]);
  useEffect(() => {
    if (liveMode.has(code)) return subscribeLive(code, () => setPs(liveSnap(code)?.players ?? []));
    const load = () => setPs(listPlayers(code));
    load();
    const on = () => load();
    window.addEventListener("storage", on);
    window.addEventListener("quiz-demo", on);
    return () => {
      window.removeEventListener("storage", on);
      window.removeEventListener("quiz-demo", on);
    };
  }, [code]);
  return ps;
}
