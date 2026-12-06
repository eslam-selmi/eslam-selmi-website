// Owner's instruction (Nov 26): the copyright year is 2027 everywhere.
export const COPYRIGHT_YEAR = 2027;
/** Footer text from the site profile may still say 2026; show the owner's year without touching stored data. */
export const withCopyrightYear = (s: string) => s.replace(/\b2026\b/g, String(COPYRIGHT_YEAR));
