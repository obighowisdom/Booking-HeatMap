"use client";

import { useState, useEffect } from "react";
import CalendarHeader from "./CalendarHeader";
import CalendarGrid from "./CalendarGrid";
import { generateCalendarDays } from "@/utils/calendar";
import { buildOccupancyMap } from "@/utils/booking";
import BookingModal from "../booking/BookingModal";

function parseLocalDate(dateStr: string): Date {
  const [year, month, day] = dateStr.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function toLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Returns a map of dateKey → bookings active on that date */
function buildBookingsByDay(bookings: any[]): Record<string, any[]> {
  const map: Record<string, any[]> = {};
  bookings.forEach((booking) => {
    const current = new Date(booking.checkIn);
    while (current < booking.checkOut) {
      const key = toLocalDateKey(current);
      if (!map[key]) map[key] = [];
      map[key].push(booking);
      current.setDate(current.getDate() + 1);
    }
  });
  return map;
}

export default function BookingCalendar() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [selectedRange, setSelectedRange] = useState<{ start: Date; end: Date } | null>(null);
  const [activeRange, setActiveRange] = useState<{ start: Date; end: Date } | null>(null);
  const [dragStart, setDragStart] = useState<Date | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Filters
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterSource, setFilterSource] = useState<string>("all");
  const [filterRoomType, setFilterRoomType] = useState<string>("all");
  const [filterDateFrom, setFilterDateFrom] = useState<string>("");
  const [filterDateTo, setFilterDateTo] = useState<string>("");

  const days = generateCalendarDays(currentMonth);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const res = await fetch("/booking.json");
        const data = await res.json();
        setBookings(data);
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, []);

  useEffect(() => {
    const confirmSelection = () => {
      if (activeRange) {
        setSelectedRange({ ...activeRange });
        setActiveRange(null);
      }
      setIsDragging(false);
    };
    window.addEventListener("mouseup", confirmSelection);
    return () => window.removeEventListener("mouseup", confirmSelection);
  }, [activeRange]);

  const normalizedBookings = bookings
    .filter((b) => b.status !== "cancelled")
    .map((b) => ({
      ...b,
      checkIn: parseLocalDate(b.checkIn),
      checkOut: parseLocalDate(b.checkOut),
    }));

  const filteredBookings = normalizedBookings.filter((b) => {
    if (filterStatus !== "all" && b.status !== filterStatus) return false;
    if (filterSource !== "all" && b.source !== filterSource) return false;
    if (filterRoomType !== "all" && b.roomType !== filterRoomType) return false;
    if (filterDateFrom && b.checkOut < parseLocalDate(filterDateFrom)) return false;
    if (filterDateTo && b.checkIn > parseLocalDate(filterDateTo)) return false;
    return true;
  });

  const selectedBookings = filteredBookings.filter((booking) => {
    if (!selectedRange) return false;
    const rangeStart = new Date(selectedRange.start);
    rangeStart.setHours(0, 0, 0, 0);
    const rangeEnd = new Date(selectedRange.end);
    rangeEnd.setHours(23, 59, 59, 999);
    return booking.checkIn <= rangeEnd && booking.checkOut >= rangeStart;
  });

  const occupancyMap  = buildOccupancyMap(filteredBookings);
  const bookingsByDay = buildBookingsByDay(filteredBookings);

  const allStatuses   = Array.from(new Set(bookings.map((b) => b.status)));
  const allSources    = Array.from(new Set(bookings.map((b) => b.source)));
  const allRoomTypes  = Array.from(new Set(bookings.map((b) => b.roomType)));

  const hasFilters = filterStatus !== "all" || filterSource !== "all" || filterRoomType !== "all" || filterDateFrom || filterDateTo;
  const clearFilters = () => {
    setFilterStatus("all");
    setFilterSource("all");
    setFilterRoomType("all");
    setFilterDateFrom("");
    setFilterDateTo("");
  };

  if (loading)
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px] gap-3">
        <div className="w-7 h-7 rounded-full border-2 border-slate-200 border-t-indigo-500 animate-spin" />
        <p className="text-xs text-slate-400 animate-pulse">Loading bookings…</p>
      </div>
    );

  if (error)
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px] gap-2">
        <p className="text-sm text-red-500">Failed to load bookings</p>
        <button onClick={() => window.location.reload()} className="text-xs text-indigo-600 hover:underline">Retry</button>
      </div>
    );

  return (
    <div className="max-w-5xl mx-auto">
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-5">

        {/* Filter bar */}
        <div className="flex flex-wrap items-center gap-3 pb-4 border-b border-slate-100">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Filters</span>

          <select
            value={filterRoomType}
            onChange={(e) => setFilterRoomType(e.target.value)}
            className="text-sm border border-slate-200 rounded-lg px-3 py-1.5 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-300"
          >
            <option value="all">All room types</option>
            {allRoomTypes.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="text-sm border border-slate-200 rounded-lg px-3 py-1.5 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-300"
          >
            <option value="all">All statuses</option>
            {allStatuses.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>

          <select
            value={filterSource}
            onChange={(e) => setFilterSource(e.target.value)}
            className="text-sm border border-slate-200 rounded-lg px-3 py-1.5 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-300"
          >
            <option value="all">All sources</option>
            {allSources.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>

          <div className="flex items-center gap-2 text-sm text-slate-500">
            <span>From</span>
            <input
              type="date"
              value={filterDateFrom}
              onChange={(e) => setFilterDateFrom(e.target.value)}
              className="border border-slate-200 rounded-lg px-3 py-1.5 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-300"
            />
            <span>To</span>
            <input
              type="date"
              value={filterDateTo}
              onChange={(e) => setFilterDateTo(e.target.value)}
              className="border border-slate-200 rounded-lg px-3 py-1.5 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-300"
            />
          </div>

          {hasFilters && (
            <button onClick={clearFilters} className="text-xs text-indigo-600 hover:text-indigo-800 font-medium">
              Clear filters
            </button>
          )}

          {hasFilters && (
            <span className="text-xs text-slate-400">
              {filteredBookings.length} of {normalizedBookings.length} bookings
            </span>
          )}
        </div>

        <CalendarHeader
          currentMonth={currentMonth}
          onNext={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1))}
          onPrev={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1))}
          onToday={() => setCurrentMonth(new Date())}
        />

        <CalendarGrid
          days={days}
          currentMonth={currentMonth}
          occupancyMap={occupancyMap}
          bookingsByDay={bookingsByDay}
          selectedRange={selectedRange}
          setSelectedRange={setSelectedRange}
          activeRange={activeRange}
          setActiveRange={setActiveRange}
          dragStart={dragStart}
          setDragStart={setDragStart}
          isDragging={isDragging}
          setIsDragging={setIsDragging}
        />

        <BookingModal
          open={!!selectedRange}
          onClose={() => setSelectedRange(null)}
          bookings={selectedBookings}
          selectedRange={selectedRange}
        />
      </div>
    </div>
  );
}