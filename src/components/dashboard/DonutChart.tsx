import type { CaseStage } from "@/lib/case-store";
import { stageLabels } from "@/lib/dashboard-data";

const stageColors: Record<CaseStage, string> = {
  received: "var(--color-dusk-light)",
  "in-review": "var(--color-dawn-gold)",
  "in-progress": "var(--color-safe-teal)",
  resolved: "var(--color-ink)",
};

interface DonutChartProps {
  data: { stage: CaseStage; count: number; pct: number }[];
  total: number;
}

type Segment = DonutChartProps["data"][number] & {
  dashArray: string;
  dashOffset: number;
};

export function DonutChart({ data, total }: DonutChartProps) {
  const size = 168;
  const stroke = 22;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;

  const { segments } = data
    .filter((d) => d.count > 0)
    .reduce<{ offset: number; segments: Segment[] }>(
      (state, d) => {
      const length = (d.count / Math.max(total, 1)) * circumference;
        return {
          offset: state.offset + length,
          segments: [
            ...state.segments,
            { ...d, dashArray: `${length} ${circumference - length}`, dashOffset: -state.offset },
          ],
        };
      },
      { offset: 0, segments: [] },
    );

  return (
    <div className="flex items-center gap-6">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--color-ink)"
            strokeOpacity={0.06}
            strokeWidth={stroke}
          />
          {segments.map((s) => (
            <circle
              key={s.stage}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={stageColors[s.stage]}
              strokeWidth={stroke}
              strokeDasharray={s.dashArray}
              strokeDashoffset={s.dashOffset}
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
              strokeLinecap="butt"
              style={{ transition: "stroke-dasharray 0.6s ease" }}
            />
          ))}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-[26px] font-semibold text-midnight">{total}</span>
          <span className="text-[11px] font-medium text-ink/45">cases</span>
        </div>
      </div>

      <ul className="flex flex-1 flex-col gap-2.5">
        {data.map((d) => (
          <li key={d.stage} className="flex items-center justify-between gap-3 text-[13px]">
            <span className="flex items-center gap-2 text-ink/65">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: stageColors[d.stage] }}
              />
              {stageLabels[d.stage]}
            </span>
            <span className="font-semibold text-midnight">
              {d.count}
              <span className="ml-1 font-normal text-ink/35">{d.pct}%</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
