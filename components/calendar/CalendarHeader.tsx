type Props = {
  currentMonth: Date;
  onNext: () => void;
  onPrev: () => void;
  onToday: () => void;
};

export default function CalendarHeader({
  currentMonth,
  onNext,
  onPrev,
  onToday,
}: Props) {
  const monthLabel = currentMonth.toLocaleString("default", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="flex items-center justify-between">
      <h2 className="text-xl font-bold text-slate-800 tracking-tight">
        {monthLabel}
      </h2>

      <div className="flex items-center gap-2">
        <button
          onClick={onToday}
          className="text-sm px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-800 transition-colors font-medium"
        >
          Today
        </button>
        <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden">
          <button
            onClick={onPrev}
            className="px-3 py-1.5 text-slate-500 hover:bg-slate-50 hover:text-slate-800 transition-colors border-r border-slate-200"
            aria-label="Previous month"
          >
            ‹
          </button>
          <button
            onClick={onNext}
            className="px-3 py-1.5 text-slate-500 hover:bg-slate-50 hover:text-slate-800 transition-colors"
            aria-label="Next month"
          >
            ›
          </button>
        </div>
      </div>
    </div>
  );
}
