export const paperWidth = 900;
export const paperHeight = 600;
export const maxPaperHeight = 3_000;
export const maxInkPoints = 20_000;
export const maxInkStrokes = 500;
export const maxScratchpadText = 6_000;

export type InkPoint = [x: number, y: number];
export type InkStroke = { tool: "pen" | "eraser"; points: InkPoint[] };
export type ScratchpadDrawing = { height: number; strokes: InkStroke[] };

export function scratchpadKey(userId: string | undefined, questionId: string, attempt: string) {
  const owner = userId === undefined ? "guest" : `account:${encodeURIComponent(userId)}`;
  return `ornek:scratchpad:v2:${owner}:${encodeURIComponent(attempt)}:${encodeURIComponent(questionId)}`;
}

export function readScratchpadDrawing(raw: string | null): ScratchpadDrawing {
  const empty = { height: paperHeight, strokes: [] };
  if (raw === null || raw.length > 350_000) return empty;
  try {
    const value = JSON.parse(raw);
    const height = Array.isArray(value) ? paperHeight : value?.height;
    const strokes: unknown = Array.isArray(value) ? value : value?.strokes;
    if (!Number.isInteger(height) || height < paperHeight || height > maxPaperHeight || height % paperHeight !== 0
      || !Array.isArray(strokes) || strokes.length > maxInkStrokes) return empty;
    let total = 0;
    for (const stroke of strokes) {
      if (!stroke || !["pen", "eraser"].includes(stroke.tool) || !Array.isArray(stroke.points) || !stroke.points.length)
        return empty;
      total += stroke.points.length;
      if (total > maxInkPoints) return empty;
      for (const point of stroke.points) {
        if (!Array.isArray(point) || point.length !== 2 || !Number.isInteger(point[0]) || !Number.isInteger(point[1])
          || point[0] < 0 || point[0] > paperWidth || point[1] < 0 || point[1] > height) return empty;
      }
    }
    return { height, strokes };
  } catch {
    return empty;
  }
}
