import fs from "node:fs";
import path from "node:path";

// Minimal Markdown reader for docs/guia-de-usuario.md. Supports headings,
// one-line paragraphs, lists, tables, **bold** and `code`.

export type GuideBlock =
  | { type: "heading"; level: 1 | 2 | 3; text: string; id: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; ordered: boolean; items: string[] }
  | { type: "table"; head: string[]; rows: string[][] };

function slug(text: string) {
  return text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function cells(line: string) {
  return line
    .replace(/^\||\|$/g, "")
    .split("|")
    .map((cell) => cell.trim());
}

export function parseGuide(source: string): GuideBlock[] {
  const blocks: GuideBlock[] = [];
  const lines = source.split(/\r?\n/).map((line) => line.trim());

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    if (!line) continue;

    const heading = /^(#{1,3}) (.+)$/.exec(line);
    if (heading) {
      blocks.push({
        type: "heading",
        level: heading[1].length as 1 | 2 | 3,
        text: heading[2],
        id: slug(heading[2]),
      });
      continue;
    }

    if (line.startsWith("|")) {
      const rows: string[][] = [];
      while (lines[index]?.startsWith("|")) rows.push(cells(lines[index++]));
      index -= 1;
      blocks.push({ type: "table", head: rows[0], rows: rows.slice(2) });
      continue;
    }

    const ordered = /^\d+\. /.test(line);
    if (ordered || line.startsWith("- ")) {
      const marker = ordered ? /^\d+\. / : /^- /;
      const items: string[] = [];
      while (marker.test(lines[index] || "")) items.push(lines[index++].replace(marker, ""));
      index -= 1;
      blocks.push({ type: "list", ordered, items });
      continue;
    }

    blocks.push({ type: "paragraph", text: line });
  }

  return blocks;
}

export function readGuide() {
  const file = path.join(process.cwd(), "docs", "guia-de-usuario.md");
  return parseGuide(fs.readFileSync(file, "utf8"));
}
