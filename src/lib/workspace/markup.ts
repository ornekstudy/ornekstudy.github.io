export type InlineToken = {
  kind: "text" | "math" | "bold" | "italic" | "boldItalic" | "code" | "link";
  text: string;
  href?: string;
};
export function safeHref(value: string): string | null {
  const url = value.trim();
  if (/[\u0000-\u0020\u007f\\]/.test(url)) return null;
  if (url.startsWith("/") && !url.startsWith("//")) return url;
  try {
    const parsed = new URL(url);
    return ["https:", "http:"].includes(parsed.protocol) ? parsed.href : null;
  } catch {
    return null;
  }
}
export function inlineTokens(text: string): InlineToken[] {
  const pattern =
    /\$([^$\n]+)\$|\*\*\*([^*\n]+)\*\*\*|\*\*([^*\n]+)\*\*|\*([^*\n]+)\*|`([^`\n]+)`|\[([^\]\n]+)\]\(([^)\n]+)\)/g;
  const tokens: InlineToken[] = [];
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    if (match.index! > last)
      tokens.push({ kind: "text", text: text.slice(last, match.index) });
    if (match[1]) tokens.push({ kind: "math", text: match[1] });
    else if (match[2]) tokens.push({ kind: "boldItalic", text: match[2] });
    else if (match[3]) tokens.push({ kind: "bold", text: match[3] });
    else if (match[4]) tokens.push({ kind: "italic", text: match[4] });
    else if (match[5]) tokens.push({ kind: "code", text: match[5] });
    else {
      const href = safeHref(match[7]);
      tokens.push(
        href
          ? { kind: "link", text: match[6], href }
          : { kind: "text", text: match[0] },
      );
    }
    last = match.index! + match[0].length;
  }
  if (last < text.length) tokens.push({ kind: "text", text: text.slice(last) });
  return tokens;
}
export type TextBlock = {
  kind: "paragraph" | "heading" | "list" | "math";
  text?: string;
  level?: number;
  ordered?: boolean;
  items?: string[];
};
export function textBlocks(source: string): TextBlock[] {
  const lines = source.replace(/\r\n/g, "\n").split("\n"),
    blocks: TextBlock[] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) continue;
    if (line.trim().startsWith("$$")) {
      let formula = line.trim().slice(2);
      let closed = formula.endsWith("$$");
      if (closed) formula = formula.slice(0, -2);
      else {
        while (i + 1 < lines.length) {
          const next = lines[++i];
          if (next.trim().endsWith("$$")) {
            formula += "\n" + next.trim().slice(0, -2);
            closed = true;
            break;
          }
          formula += "\n" + next;
        }
      }
      blocks.push(
        closed
          ? { kind: "math", text: formula.trim() }
          : { kind: "paragraph", text: "$$" + formula },
      );
      continue;
    }
    const heading = /^(#{1,3})\s+(.+)$/.exec(line);
    if (heading) {
      blocks.push({
        kind: "heading",
        level: heading[1].length,
        text: heading[2],
      });
      continue;
    }
    const list = /^\s*(?:([-*])|\d+\.)\s+(.+)$/.exec(line);
    if (list) {
      const ordered = !list[1],
        items = [list[2]];
      while (i + 1 < lines.length) {
        const next = /^\s*(?:([-*])|\d+\.)\s+(.+)$/.exec(lines[i + 1]);
        if (!next || !next[1] !== ordered) break;
        items.push(next[2]);
        i++;
      }
      blocks.push({ kind: "list", ordered, items });
      continue;
    }
    const paragraph = [line];
    while (
      i + 1 < lines.length &&
      lines[i + 1].trim() &&
      !/^(?:#{1,3}\s|\s*[-*]\s|\s*\d+\.\s|\s*\$\$)/.test(lines[i + 1])
    )
      paragraph.push(lines[++i]);
    blocks.push({ kind: "paragraph", text: paragraph.join("\n") });
  }
  return blocks;
}
export function insertMarkup(
  value: string,
  start: number,
  end: number,
  before: string,
  after = "",
  placeholder = "",
) {
  const selected = value.slice(start, end) || placeholder;
  return {
    value: value.slice(0, start) + before + selected + after + value.slice(end),
    start: start + before.length,
    end: start + before.length + selected.length,
  };
}
