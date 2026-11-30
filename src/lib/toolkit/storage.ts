/**
 * Tools that keep the user's entries on this device (localStorage) or read entries another tool kept there.
 * Audited 30 Nov 2026 from the code (usePersisted, tracker.ts) and by rendering each tool. Every tool NOT listed saves nothing.
 * Nothing in this list uses an account or sends data. The older platform tools (tna, perf, exam) are separate and need an account.
 */
export const DEVICE_SAVING_TOOLS = ["t2", "t3", "t4", "t5", "t6", "t9", "t12", "t13", "t19", "t20", "t22", "t24", "t28", "t29", "t30", "t34", "t35", "t36", "t39"] as const;
export const savesOnDevice = (id: string) => (DEVICE_SAVING_TOOLS as readonly string[]).includes(id);
/** Tools that save nothing and do not say so in their own text (found by the audit); the page shell adds one line for them. t13 is special: it reads t12 data. */
export const SHELL_NOTICE_TOOLS = ["t11", "t13", "t25", "t31", "t41", "t42"] as const;
export const needsShellNotice = (id: string) => (SHELL_NOTICE_TOOLS as readonly string[]).includes(id);
