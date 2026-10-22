export type BarDatum = {
  label: string;
  value: number;
};

type BarChartProps = {
  data: BarDatum[];
  /** Label of the bar to highlight, e.g. today */
  highlight?: string;
  /** Number of horizontal grid lines */
  gridLines?: number;
  height?: number;
  /** Accessible summary, e.g. "Loads posted per day this week" */
  label: string;
  formatValue?: (value: number) => string;
};

/** Simple CSS bar chart, styled for a neutral (dark sage) Card. */
export function BarChart({
  data,
  highlight,
  gridLines = 5,
  height = 200,
  label,
  formatValue = (v) => String(v),
}: BarChartProps) {
  const max = Math.max(1, ...data.map((d) => d.value));
  const step = Math.ceil(max / gridLines);
  const top = step * gridLines;
  const ticks = Array.from({ length: gridLines + 1 }, (_, i) => top - i * step);

  return (
    <figure aria-label={label}>
      <div className="flex gap-3">
        {/* Y axis */}
        <div
          className="flex flex-col justify-between text-[10px] opacity-70"
          style={{ height }}
          aria-hidden
        >
          {ticks.map((tick) => (
            <span key={tick}>{formatValue(tick)}</span>
          ))}
        </div>

        <div className="relative flex-1" style={{ height }}>
          {/* Grid lines */}
          <div className="absolute inset-0 flex flex-col justify-between" aria-hidden>
            {ticks.map((tick) => (
              <div key={tick} className="border-t border-current opacity-15" />
            ))}
          </div>

          {/* Bars */}
          <ul className="relative flex h-full items-end justify-around gap-2">
            {data.map((d) => {
              const isHighlighted = d.label === highlight;
              return (
                <li
                  key={d.label}
                  className="group relative flex h-full max-w-14 flex-1 items-end"
                >
                  <span
                    className={`pointer-events-none absolute left-1/2 -translate-x-1/2 rounded-full bg-base-content/40 px-2 py-0.5 text-[10px] text-neutral-content ${
                      isHighlighted ? "" : "opacity-0 group-hover:opacity-100"
                    }`}
                    style={{ bottom: `calc(${(d.value / top) * 100}% + 6px)` }}
                  >
                    {formatValue(d.value)}
                  </span>
                  <span
                    className={`w-full rounded-2xl ${isHighlighted ? "bg-primary" : "bg-base-100/90"}`}
                    style={{ height: `${(d.value / top) * 100}%` }}
                    aria-label={`${d.label}: ${formatValue(d.value)}`}
                  />
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* X axis */}
      <div className="mt-2 flex gap-3 pl-6 text-[10px] opacity-70" aria-hidden>
        <div className="flex flex-1 justify-around gap-2">
          {data.map((d) => (
            <span key={d.label} className="max-w-14 flex-1 text-center">
              {d.label}
            </span>
          ))}
        </div>
      </div>
    </figure>
  );
}
