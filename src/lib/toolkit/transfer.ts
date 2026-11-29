/** Tool 19. Learning transfer climate check. A before, during and after checklist for one training program.
 * Source read: Brion (2020), "The Role of Culture in the Transfer of Training", University of Dayton eCommons
 * https://ecommons.udayton.edu/cgi/viewcontent.cgi?article=1254&context=eda_fac_pub , Table 2, which lists the 16 constructs of the Learning Transfer System Inventory
 * (Holton, Bates and Ruona, 2000) in capability, motivation and work environment groups. The original paper and the LTSI items were NOT read and are not reproduced.
 * Each item below is written for this tool and tagged with the LTSI construct it relates to. Grouping into before, during and after, the Yes / Partly / No answers
 * and the lack of any pass mark are this tool's own. Pure logic, no I/O. */
export type Phase = "before" | "during" | "after";
export type Ans = "" | "yes" | "partly" | "no";
export type Item = { id: string; phase: Phase; ar: string; en: string; tagAr: string; tagEn: string };
export const PHASES: { id: Phase; ar: string; en: string }[] = [{ id: "before", ar: "قبل التدريب", en: "Before training" }, { id: "during", ar: "أثناء التدريب", en: "During training" }, { id: "after", ar: "بعد التدريب", en: "After training" }];
export const ITEMS: Item[] = [
  { id: "b1", phase: "before", ar: "تحدث المدير مع المتدرب قبل البرنامج عمّا يُتوقع أن يتغير في عمله.", en: "The manager talked with the participant before the program about what should change in their work.", tagAr: "توقعات الأداء", tagEn: "Performance expectations" },
  { id: "b2", phase: "before", ar: "المتدرب يعرف لماذا اختير لهذا البرنامج وما صلته بعمله.", en: "The participant knows why they were chosen and how the program relates to their job.", tagAr: "جاهزية المتعلم", tagEn: "Learner readiness" },
  { id: "b3", phase: "before", ar: "المحتوى يطابق مهام العمل الفعلية التي سيؤديها المتدرب.", en: "The content matches the real tasks the participant will do.", tagAr: "صلاحية المحتوى", tagEn: "Content validity" },
  { id: "b4", phase: "before", ar: "لدى المتدرب وقت وعبء عمل يسمحان له بالحضور والتركيز.", en: "The participant has the time and workload to attend and focus.", tagAr: "القدرة الشخصية", tagEn: "Personal capacity for transfer" },
  { id: "d1", phase: "during", ar: "يتمرّن المتدرب على المهارة بمواقف قريبة من عمله.", en: "The participant practices the skill in situations close to their job.", tagAr: "تصميم النقل", tagEn: "Transfer design" },
  { id: "d2", phase: "during", ar: "يكتب المتدرب خطة تطبيق محددة قبل نهاية البرنامج.", en: "The participant writes a specific application plan before the program ends.", tagAr: "تصميم النقل", tagEn: "Transfer design" },
  { id: "d3", phase: "during", ar: "يشعر المتدرب أنه قادر على تطبيق ما تعلمه.", en: "The participant feels able to apply what was learned.", tagAr: "الكفاءة الذاتية في الأداء", tagEn: "Performance self-efficacy" },
  { id: "a1", phase: "after", ar: "يتيح المدير فرصة فعلية لتطبيق المهارة في أول أسبوعين.", en: "The manager gives a real chance to apply the skill in the first two weeks.", tagAr: "فرصة الاستخدام", tagEn: "Opportunity to use" },
  { id: "a2", phase: "after", ar: "يدعم المدير التطبيق ولا يعاقب على المحاولات الأولى.", en: "The manager supports applying the skill and does not punish first attempts.", tagAr: "دعم المشرف وعقوباته", tagEn: "Supervisor support and sanctions" },
  { id: "a3", phase: "after", ar: "يجد المتدرب من زملائه تشجيعًا على استخدام الأساليب الجديدة.", en: "Colleagues encourage the participant to use the new methods.", tagAr: "دعم الزملاء", tagEn: "Peer support" },
  { id: "a4", phase: "after", ar: "يحصل المتدرب على رأي أو توجيه محدد عن أدائه بعد التطبيق.", en: "The participant gets specific feedback or coaching on their performance after applying.", tagAr: "التوجيه على الأداء", tagEn: "Performance coaching" },
  { id: "a5", phase: "after", ar: "تطبيق المهارة يعود على المتدرب بنتيجة إيجابية في عمله.", en: "Applying the skill brings the participant a positive result at work.", tagAr: "النتائج الشخصية الإيجابية", tagEn: "Personal outcomes: positive" },
];
export type Summary = { answered: number; total: number; yes: number; partly: number; no: number; gaps: Item[]; partlyItems: Item[]; byPhase: Record<Phase, { yes: number; partly: number; no: number; total: number }> };
export function summarize(a: Record<string, Ans>): Summary {
  const byPhase = { before: { yes: 0, partly: 0, no: 0, total: 0 }, during: { yes: 0, partly: 0, no: 0, total: 0 }, after: { yes: 0, partly: 0, no: 0, total: 0 } };
  let yes = 0, partly = 0, no = 0;
  for (const i of ITEMS) { byPhase[i.phase].total++; const v = a[i.id]; if (v === "yes") { yes++; byPhase[i.phase].yes++; } else if (v === "partly") { partly++; byPhase[i.phase].partly++; } else if (v === "no") { no++; byPhase[i.phase].no++; } }
  return { answered: yes + partly + no, total: ITEMS.length, yes, partly, no, gaps: ITEMS.filter((i) => a[i.id] === "no"), partlyItems: ITEMS.filter((i) => a[i.id] === "partly"), byPhase };
}
export const TRANSFER_SAMPLE: Record<string, Ans> = { b1: "no", b2: "yes", b3: "yes", b4: "partly", d1: "yes", d2: "yes", d3: "yes", a1: "no", a2: "partly", a3: "yes", a4: "no", a5: "" };
