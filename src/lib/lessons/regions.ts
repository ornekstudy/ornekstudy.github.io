export type Sign = ">" | "≥" | "<" | "≤";

export function describeRegion(sign: Sign) {
  const above = sign === ">" || sign === "≥";
  const inclusive = sign === "≥" || sign === "≤";
  return {
    above, inclusive,
    side: above ? "выше" : "ниже",
    line: inclusive ? "сплошная" : "пунктирная",
  };
}

export function integerHeights(x: number, radius: number, includeEnds: boolean) {
  const values: number[] = [];
  for (let y = -radius; y <= radius; y++) {
    const distanceSquared = x * x + y * y;
    if (includeEnds ? distanceSquared <= radius * radius : distanceSquared < radius * radius) values.push(y);
  }
  return values;
}
