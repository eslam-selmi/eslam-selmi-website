/** Which learning games show on /games. Stored in the existing site_content rows (section_key "games.<id>",
 *  is_visible), read through the same isVisible() the homepage sections use. No row means the default below,
 *  so nothing has to exist in the database: the interactive quiz is on, every other game is hidden. */
export const GAME_ITEMS = [
  { id: "quiz", ar: "المسابقة التفاعلية", en: "Interactive quiz", def: true },
  { id: "classroom", ar: "أزمة القاعة", en: "Classroom crisis", def: false },
  { id: "market", ar: "سوق المعلومات", en: "Information market", def: false },
  { id: "points", ar: "اقتصاد النقاط", en: "Points economy", def: false },
  { id: "project", ar: "الأسبوع الأخير", en: "The last week", def: false },
  { id: "choice", ar: "مفترق الطرق", en: "Crossroads", def: false },
  { id: "plan", ar: "خطتك في ٣٠ يوما", en: "Your 30-day plan", def: false },
] as const;
export type GameId = (typeof GAME_ITEMS)[number]["id"];
export const gameKey = (id: string) => `games.${id}`;
export const gameDefault = (id: string) => GAME_ITEMS.find((g) => g.id === id)?.def ?? false;
export function gameVisible(isVisible: (k: string, d?: boolean) => boolean, id: string) {
  return isVisible(gameKey(id), gameDefault(id));
}
