import { useEffect, useRef, useState } from "react";

function read<T>(key: string, valid: (v: unknown) => v is T): T | null {
  try { const raw = localStorage.getItem(key); if (raw) { const p = JSON.parse(raw); if (valid(p)) return p; } } catch { /* blocked or damaged: start fresh */ }
  return null;
}

/** Keeps a value on this device (localStorage). Same pattern as the KPI tracker. Not an account save. */
export function usePersisted<T>(key: string, initial: () => T, valid: (v: unknown) => v is T, skip = false): [T, (v: T | ((p: T) => T)) => void, () => void, boolean] {
  const first = useRef<T | null | undefined>(undefined);
  if (first.current === undefined) first.current = read(key, valid);
  const [val, setVal] = useState<T>(() => first.current ?? initial());
  const restored = first.current !== null;
  useEffect(() => { if (skip) return; try { localStorage.setItem(key, JSON.stringify(val)); } catch { /* storage blocked */ } }, [key, val, skip]);
  const clear = () => { try { localStorage.removeItem(key); } catch { /* ignore */ } setVal(initial()); };
  return [val, setVal, clear, restored];
}
