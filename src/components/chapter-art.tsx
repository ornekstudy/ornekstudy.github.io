export function ChapterArt({ sequence = false }: { sequence?: boolean }) {
  return <svg viewBox="0 0 120 72" width="100" fill="currentColor" aria-hidden="true">
    {sequence ? [1, 2, 3, 4, 5].map(n => (
      <g key={n}>{Array.from({ length: n }, (_, j) => (
        <rect key={j} x={n * 21 - 16} y={58 - j * 13} width="17" height="10" rx="3"
          opacity={j + 1 === n ? 1 : 0.2 + 0.1 * j} />
      ))}</g>
    )) : <>
      <path d="M60 8 12 62H108L60 8M44 26H76M28 44H92M28 44L44 62 76 26M44 26L76 62 92 44"
        stroke="currentColor" opacity=".45" strokeWidth="1.8" fill="none"/>
      {[0,1,2,3].map(n => Array.from({ length:n+1 }, (_, j) => (
        <circle key={n + "-" + j} cx={60 - n * 16 + j * 32} cy={8 + n * 18} r={6}
          fill={j && j < n ? "var(--plan-ink)" : "currentColor"} />
      )))}
    </>}
  </svg>;
}
