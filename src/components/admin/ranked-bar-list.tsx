type RankedBar = {
  key: string;
  label: string;
  value: number;
};

type RankedBarListProps = {
  title: string;
  description: string;
  bars: RankedBar[];
  emptyMessage: string;
};

export function RankedBarList({ title, description, bars, emptyMessage }: RankedBarListProps) {
  const largestValue = Math.max(...bars.map((bar) => bar.value), 1);

  return (
    <section className="space-y-4 rounded-2xl bg-background p-4 shadow-xs ring-1 ring-foreground/5 sm:p-5">
      <div>
        <h3 className="font-semibold">{title}</h3>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      {bars.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">{emptyMessage}</p>
      ) : (
        <ol className="space-y-2.5">
          {bars.map((bar) => (
            <li key={bar.key} className="grid grid-cols-[minmax(0,9rem)_minmax(0,1fr)_2.5rem] items-center gap-3 text-sm">
              <span className="truncate" title={bar.label}>
                {bar.label}
              </span>
              <span aria-hidden className="h-2.5">
                <span
                  className="block h-full rounded-r-[4px] bg-primary"
                  style={{ width: `${(bar.value / largestValue) * 100}%` }}
                />
              </span>
              <span className="text-right font-medium tabular-nums">{bar.value}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
