/** Turns a plain-text card or summary (lines like "Label: value") into two-column sheet rows. Lines without a label keep their text in the first column. */
export function textRows(text: string): string[][] {
  return text.split("\n").filter((l) => l.trim()).map((l) => {
    const i = l.indexOf(": ");
    return i > 0 && i < 40 ? [l.slice(0, i).trim(), l.slice(i + 2).trim()] : [l.trim(), ""];
  });
}
