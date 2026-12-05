/** Parse a decimal, scientific notation or a fraction without evaluating code. */
export function parseNumericAnswer(raw: string): number | null {
  const normalized = raw.trim().replaceAll("−", "-").replaceAll(",", ".");
  if (!normalized || normalized.length > 128) return null;

  const numberPattern = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/;
  const parts = normalized.split("/").map(part => {
    const value = part.trim();
    // Only remove correctly grouped thousands in the integer part.
    return /^[+-]?\d{1,3}(?:[ \u00a0\u202f]\d{3})+(?:\.\d+)?(?:[eE][+-]?\d+)?$/.test(value)
      ? value.replace(/[ \u00a0\u202f]/g, "") : value;
  });
  if (parts.length > 2 || parts.some((part) => !numberPattern.test(part)))
    return null;

  const numerator = Number(parts[0]);
  const denominator = parts.length === 2 ? Number(parts[1]) : 1;
  if (
    !Number.isFinite(numerator) ||
    !Number.isFinite(denominator) ||
    denominator === 0
  )
    return null;

  const value = numerator / denominator;
  return Number.isFinite(value) ? value : null;
}

export function isCorrectAnswer(raw: string, expected: number, tolerance = 0): boolean {
  const actual = parseNumericAnswer(raw);
  return (
    actual !== null &&
    Number.isFinite(expected) &&
    Math.abs(actual - expected) <= tolerance + 2 * Number.EPSILON * Math.abs(expected)
  );
}
