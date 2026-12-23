import { Schema, type Node, type Mark } from "prosemirror-model";
import { inlineTokens, safeHref } from "./markup";

// The notebook remains plain text in progress files. Only the editing view uses nodes.
export const noteSchema = new Schema({
  nodes: {
    doc: { content: "block+" },
    paragraph: {
      content: "inline*",
      group: "block",
      attrs: { list: { default: "" } },
      toDOM: (n) => ["p", { "data-list": n.attrs.list }, 0],
      parseDOM: [{ tag: "p" }],
    },
    heading: {
      content: "inline*",
      group: "block",
      defining: true,
      attrs: { level: { default: 2 } },
      toDOM: (n) => ["h" + (n.attrs.level + 1), 0],
      parseDOM: [1, 2, 3].map((level) => ({
        tag: "h" + (level + 1),
        attrs: { level },
      })),
    },
    text: { group: "inline" },
    formula: {
      inline: true,
      group: "inline",
      atom: true,
      attrs: { latex: {} },
      toDOM: (n) => ["span", "$" + n.attrs.latex + "$"],
    },
    equation: {
      group: "block",
      atom: true,
      attrs: { latex: {} },
      toDOM: (n) => ["div", "$$" + n.attrs.latex + "$$"],
    },
  },
  marks: {
    strong: {
      toDOM: () => ["strong", 0],
      parseDOM: [{ tag: "strong" }, { tag: "b" }],
    },
    em: { toDOM: () => ["em", 0], parseDOM: [{ tag: "em" }, { tag: "i" }] },
    code: {
      excludes: "_",
      toDOM: () => ["code", 0],
      parseDOM: [{ tag: "code" }],
    },
    link: {
      attrs: { href: {} },
      inclusive: false,
      excludes: "_",
      toDOM: (m) => [
        "a",
        {
          href: safeHref(m.attrs.href) ?? "",
          target: "_blank",
          rel: "noopener noreferrer",
        },
        0,
      ],
    },
  },
});

const s = noteSchema;
function readLine(text: string) {
  return inlineTokens(text).map((token) => {
    if (token.kind === "math") return s.node("formula", { latex: token.text });
    const marks: Mark[] = [];
    if (token.kind === "bold" || token.kind === "boldItalic")
      marks.push(s.mark("strong"));
    if (token.kind === "italic" || token.kind === "boldItalic")
      marks.push(s.mark("em"));
    if (token.kind === "code") marks.push(s.mark("code"));
    if (token.kind === "link") marks.push(s.mark("link", { href: token.href }));
    return s.text(
      token.text.replace(/&#(38|42|36|91|93|96|35|45|46);/g, (_, n) =>
        String.fromCharCode(+n),
      ),
      marks,
    );
  });
}

export function readNote(source: string) {
  const blocks: Node[] = [];
  const lines = source.replace(/\r\n?/g, "\n").split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim().startsWith("$$")) {
      let math = line.trim().slice(2),
        end = i;
      while (!math.trimEnd().endsWith("$$") && end + 1 < lines.length)
        math += "\n" + lines[++end];
      if (math.trimEnd().endsWith("$$")) {
        blocks.push(
          s.node("equation", { latex: math.trimEnd().slice(0, -2).trim() }),
        );
        i = end;
        continue;
      }
    }
    const heading = /^(#{1,3})\s(.*)$/.exec(line);
    const list = /^\s*([-*]|\d+\.)\s(.*)$/.exec(line);
    if (heading)
      blocks.push(
        s.node("heading", { level: heading[1].length }, readLine(heading[2])),
      );
    else if (list)
      blocks.push(s.node("paragraph", { list: list[1] }, readLine(list[2])));
    else blocks.push(s.node("paragraph", null, readLine(line)));
  }
  if (blocks.at(-1)?.type === s.nodes.equation)
    blocks.push(s.node("paragraph"));
  return s.node("doc", null, blocks);
}

const escapeChar = (ch: string) => "&#" + ch.charCodeAt(0) + ";";
function writeInline(n: Node) {
  if (n.type === s.nodes.formula) return "$" + n.attrs.latex + "$";
  const text = (n.text ?? "").replace(/&(?=#\d+;)|[*$[\]\x60]/g, escapeChar);
  const link = s.marks.link.isInSet(n.marks);
  if (link)
    return "[" + text + "](" + link.attrs.href.replace(/\)/g, "%29") + ")";
  if (s.marks.code.isInSet(n.marks)) return "\x60" + text + "\x60";
  const stars =
    (s.marks.strong.isInSet(n.marks) ? "**" : "") +
    (s.marks.em.isInSet(n.marks) ? "*" : "");
  return stars + text + stars;
}

export function writeNote(doc: Node) {
  const lines: string[] = [];
  doc.forEach((block) => {
    if (block.type === s.nodes.equation) {
      lines.push("$$\n" + block.attrs.latex + "\n$$");
      return;
    }
    let line = "";
    block.forEach((n) => {
      line += writeInline(n);
    });
    if (block.type === s.nodes.heading)
      line = "#".repeat(block.attrs.level) + " " + line;
    else if (block.attrs.list) line = block.attrs.list + " " + line;
    else
      line = line
        .replace(/^(\s*\d+)\.(?=\s)/, "$1&#46;")
        .replace(
          /^(\s*)(-|#)(?=\s|#{1,2}\s)/,
          (_, ws, ch) => ws + escapeChar(ch),
        );
    lines.push(line);
  });
  return lines.join("\n");
}
