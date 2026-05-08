import DayCell from "./DayCell";

type Props = {
  days: Date[];
  currentMonth: Date;
  occupancyMap: Record<string, number>;
  bookingsByDay: Record<string, any[]>;
  selectedRange: { start: Date; end: Date } | null;
  setSelectedRange: any;
  activeRange: { start: Date; end: Date } | null;
  setActiveRange: any;
  dragStart: Date | null;
  setDragStart: any;
  isDragging: boolean;
  setIsDragging: any;
};

const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function toLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export default function CalendarGrid({
  days,
  currentMonth,
  occupancyMap,
  bookingsByDay,
  selectedRange,
  setSelectedRange,
  activeRange,
  setActiveRange,
  dragStart,
  setDragStart,
  isDragging,
  setIsDragging,
}: Props) {
  return (
    <div className="space-y-2">
      <div className="grid grid-cols-7 px-1 mb-1">
        {weekDays.map((day) => (
          <div
            key={day}
            className="text-xs font-semibold text-slate-400 uppercase tracking-wider text-center py-1"
          >
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {days.map((day, index) => {
          const key = toLocalDateKey(day);
          return (
            <DayCell
              key={index}
              date={day}
              currentMonth={currentMonth}
              occupancyCount={occupancyMap[key] || 0}
              occupancyBookings={bookingsByDay[key] || []}
              selectedRange={selectedRange}
              setSelectedRange={setSelectedRange}
              setActiveRange={setActiveRange}
              activeRange={activeRange}
              dragStart={dragStart}
              setDragStart={setDragStart}
              isDragging={isDragging}
              setIsDragging={setIsDragging}
            />
          );
        })}
      </div>
    </div>
  );
}
