/** Priority matrix (tool 31). Quadrants follow the Eisenhower urgent/important method. Pure logic, no I/O. */
export type Quadrant = "do" | "schedule" | "delegate" | "drop";
export type Task = { id: string; title: string; urgent: boolean; important: boolean };
export const QUADRANTS: { id: Quadrant; ar: string; en: string; adviceAr: string; adviceEn: string }[] = [
  { id: "do", ar: "افعلها الآن", en: "Do now", adviceAr: "عاجلة ومهمة", adviceEn: "Urgent and important" },
  { id: "schedule", ar: "جدولها", en: "Schedule", adviceAr: "مهمة وغير عاجلة: احجز لها وقتًا", adviceEn: "Important, not urgent: book time" },
  { id: "delegate", ar: "فوّضها", en: "Delegate", adviceAr: "عاجلة وغير مهمة", adviceEn: "Urgent, not important" },
  { id: "drop", ar: "أجّلها أو احذفها", en: "Drop or defer", adviceAr: "غير عاجلة وغير مهمة", adviceEn: "Neither urgent nor important" },
];
export const quadrantOf = (t: Pick<Task, "urgent" | "important">): Quadrant => (t.urgent ? (t.important ? "do" : "delegate") : t.important ? "schedule" : "drop");
export function groupTasks(tasks: Task[]): Record<Quadrant, Task[]> {
  const out: Record<Quadrant, Task[]> = { do: [], schedule: [], delegate: [], drop: [] };
  for (const t of tasks) if (t.title.trim()) out[quadrantOf(t)].push(t);
  return out;
}
