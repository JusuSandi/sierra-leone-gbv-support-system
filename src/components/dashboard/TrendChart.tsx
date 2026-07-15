interface TrendChartProps {
  data: { label: string; count: number }[];
}

export function TrendChart({ data }: TrendChartProps) {
  const width = 520;
  const height = 140;
  const padding = 24;
  const max = Math.max(...data.map((d) => d.count), 1);
  const stepX = (width - padding * 2) / Math.max(data.length - 1, 1);

  const points = data.map((d, i) => {
    const x = padding + i * stepX;
    const y = height - padding - (d.count / max) * (height - padding * 2);
    return { x, y, ...d };
  });

  const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
  const areaPath = `${linePath} L${points[points.length - 1].x},${height - padding} L${points[0].x},${height - padding} Z`;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full" preserveAspectRatio="none">
      <defs>
        <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--color-dawn-gold)" stopOpacity="0.35" />
          <stop offset="100%" stopColor="var(--color-dawn-gold)" stopOpacity="0" />
        </linearGradient>
      </defs>

      {[0.25, 0.5, 0.75].map((f) => (
        <line
          key={f}
          x1={padding}
          x2={width - padding}
          y1={padding + f * (height - padding * 2)}
          y2={padding + f * (height - padding * 2)}
          stroke="var(--color-ink)"
          strokeOpacity={0.06}
        />
      ))}

      <path d={areaPath} fill="url(#trendFill)" />
      <path d={linePath} fill="none" stroke="var(--color-dawn-gold)" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />

      {points.map((p) => (
        <g key={p.label}>
          <circle cx={p.x} cy={p.y} r={3.5} fill="var(--color-mist)" stroke="var(--color-dawn-gold)" strokeWidth={2} />
          <text x={p.x} y={height - 4} textAnchor="middle" fontSize="10" fill="var(--color-ink)" opacity={0.4}>
            {p.label}
          </text>
        </g>
      ))}
    </svg>
  );
}
