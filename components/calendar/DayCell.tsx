"use client";

import { useState, useRef } from "react";

type Props = {
  date: Date;
  currentMonth: Date;
  occupancyCount: number;
  occupancyBookings?: any[];
  selectedRange: { start: Date; end: Date } | null;
  setActiveRange: any;
  activeRange: { start: Date; end: Date } | null;
  setSelectedRange: any;
  dragStart: Date | null;
  setDragStart: any;
  isDragging: boolean;
  setIsDragging: any;
};

const getIntensity = (count: number): { bg: string; text: string } => {
  if (count === 0) return { bg: "bg-white", text: "text-slate-400" };
  if (count <= 2) return { bg: "bg-slate-100", text: "text-slate-500" };
  if (count <= 4) return { bg: "bg-slate-200", text: "text-slate-600" };
  if (count <= 6) return { bg: "bg-slate-300", text: "text-slate-700" };
  if (count <= 9) return { bg: "bg-slate-400", text: "text-slate-800" };
  return { bg: "bg-slate-600", text: "text-white" };
};

const isToday = (date: Date) => {
  const today = new Date();
  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  );
};

const statusDot: Record<string, string> = {
  confirmed: "bg-emerald-400",
  pending: "bg-amber-400",
  checked_in: "bg-blue-400",
  checked_out: "bg-slate-400",
  cancelled: "bg-red-400",
};

export default function DayCell({
  date,
  currentMonth,
  occupancyCount,
  occupancyBookings = [],
  selectedRange,
  setSelectedRange,
  activeRange,
  setActiveRange,
  dragStart,
  setDragStart,
  isDragging,
  setIsDragging,
}: Props) {
  const [tooltipVisible, setTooltipVisible] = useState(false);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isCurrentMonth = date.getMonth() === currentMonth.getMonth();
  const currentRange = activeRange || selectedRange;
  const today = isToday(date);

  const isInRange =
    currentRange && date >= currentRange.start && date <= currentRange.end;

  const { bg, text } = getIntensity(isCurrentMonth ? occupancyCount : 0);

  const showTooltip = () => {
    if (isDragging) return;
    hoverTimer.current = setTimeout(() => setTooltipVisible(true), 350);
  };

  const hideTooltip = () => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    setTooltipVisible(false);
  };

  const dayRevenue = occupancyBookings.reduce((sum, b) => {
    const nights = Math.max(
      1,
      Math.ceil(
        (b.checkOut.getTime() - b.checkIn.getTime()) / (1000 * 60 * 60 * 24),
      ),
    );
    return sum + b.totalAmount / nights;
  }, 0);

  return (
    <div className="relative">
      <div
        onMouseDown={() => {
          setIsDragging(true);
          setDragStart(date);
          setActiveRange({ start: date, end: date });
          hideTooltip();
        }}
        onMouseEnter={() => {
          if (isDragging && dragStart) {
            const start = dragStart < date ? dragStart : date;
            const end = dragStart > date ? dragStart : date;
            setActiveRange({ start, end });
          } else {
            showTooltip();
          }
        }}
        onMouseLeave={hideTooltip}
        className={`
          relative h-20 rounded-xl p-2 flex flex-col justify-between
          cursor-pointer select-none transition-all duration-150
          border
          ${
            isInRange
              ? "bg-blue-50 border-blue-200 ring-1 ring-blue-300"
              : isCurrentMonth
                ? `${bg} border-slate-200 hover:border-slate-300 hover:brightness-95`
                : "bg-slate-50 border-slate-100"
          }
          ${today && !isInRange ? "ring-2 ring-indigo-400 border-indigo-300" : ""}
        `}
      >
        <div className="flex items-center justify-between">
          <span
            className={`
              text-sm font-semibold leading-none
              ${
                today
                  ? "w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs"
                  : isInRange
                    ? "text-blue-700"
                    : isCurrentMonth
                      ? "text-slate-700"
                      : "text-slate-300"
              }
            `}
          >
            {date.getDate()}
          </span>
        </div>

        {isCurrentMonth && occupancyCount > 0 && (
          <div className="flex items-end justify-between">
            <span
              className={`text-xs font-medium leading-none ${isInRange ? "text-blue-600" : text}`}
            >
              {occupancyCount} {occupancyCount === 1 ? "booking" : "bookings"}
            </span>
            <div className="flex gap-0.5">
              {Array.from({ length: Math.min(occupancyCount, 5) }).map(
                (_, i) => (
                  <span
                    key={i}
                    className={`w-1 h-1 rounded-full ${isInRange ? "bg-blue-400" : "bg-slate-400"}`}
                  />
                ),
              )}
            </div>
          </div>
        )}
      </div>

      {/* Tooltip — only shows after 350ms hover, hidden during drag */}
      {tooltipVisible &&
        isCurrentMonth &&
        occupancyCount > 0 &&
        !isDragging && (
          <div className="absolute bottom-[calc(100%+8px)] left-1/2 -translate-x-1/2 z-50 w-56 bg-white border border-slate-200 rounded-xl shadow-xl p-3 pointer-events-none">
            {/* CSS arrow */}
            <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[6px] border-t-slate-200" />
            <div className="absolute top-full left-1/2 -translate-x-1/2 translate-y-[-1px] w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-t-[5px] border-t-white" />

            {/* Header */}
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-700">
                {date.toLocaleDateString("en-US", {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                })}
              </span>
              <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded-md">
                {occupancyCount} booked
              </span>
            </div>

            {/* Est. revenue */}
            {dayRevenue > 0 && (
              <div className="text-xs text-slate-500 mb-2 pb-2 border-b border-slate-100">
                Est. revenue:{" "}
                <span className="font-semibold text-slate-700">
                  {occupancyBookings[0]?.currency ?? ""}{" "}
                  {Math.round(dayRevenue).toLocaleString()}
                </span>
              </div>
            )}

            {/* Guest list (max 4) */}
            <div className="space-y-1.5">
              {occupancyBookings.slice(0, 4).map((b) => (
                <div key={b.id} className="flex items-center gap-2">
                  <span
                    className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${statusDot[b.status] ?? "bg-slate-300"}`}
                  />
                  <span className="text-xs text-slate-700 font-medium truncate flex-1">
                    {b.guestName}
                  </span>
                  <span className="text-xs text-slate-400 flex-shrink-0">
                    Rm {b.roomNumber}
                  </span>
                </div>
              ))}
              {occupancyBookings.length > 4 && (
                <p className="text-xs text-slate-400 pt-0.5">
                  +{occupancyBookings.length - 4} more · click to see all
                </p>
              )}
            </div>
          </div>
        )}
    </div>
  );
}
