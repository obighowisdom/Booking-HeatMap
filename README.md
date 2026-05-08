# Hotel Booking Calendar

A interactive booking calendar built with Next.js, React, and Tailwind CSS. It lets hotel staff view, filter, and explore reservations on a drag-selectable monthly calendar with tooltips, a detail modal, and a live heatmap that reflects occupancy intensity at a glance.

---

## Features

- **Monthly calendar** with a colour-coded occupancy heatmap (light → dark slate based on booking count per day)
- **Drag-to-select** date ranges — drag across multiple days to see all overlapping bookings in one modal
- **Hover tooltips** — hover any day cell to preview guest names, room numbers, and estimated daily revenue without clicking
- **Booking detail modal** — click or drag to open a full breakdown of every booking active in the selected range, with check-in/out dates, duration, guest count, amount, source, and status badge
- **Filters** — filter by room type, booking status, and booking source; the heatmap and modal both update instantly
- **Date range filter** — narrow the dataset to a specific window using from/to date pickers
- **Filter count indicator** — shows "X of Y bookings" when any filter is active so the impact is always visible

---

## Project Structure

```
components/
├── calendar/
│   ├── BookingCalendar.tsx   # Root component — fetches data, holds all state, renders layout
│   ├── CalendarHeader.tsx    # Month title + prev/next/today navigation buttons
│   ├── CalendarGrid.tsx      # 7-column grid of day cells + weekday labels
│   └── DayCell.tsx           # Individual day — heatmap colour, booking count, hover tooltip
└── booking/
    ├── BookingModal.tsx       # Slide-up modal showing bookings for selected date range
    └── BookingPanel.tsx       # Compact sidebar booking list (optional secondary view)

utils/
├── calendar.ts               # generateCalendarDays(month) → Date[]
└── booking.ts                # buildOccupancyMap(bookings) → Record<dateKey, count>

public/
└── booking.json              # Static booking data (swap for an API call as needed)
```

---

## Data Format

Bookings are loaded from `/public/booking.json`. Each entry should follow this shape:

```json
{
  "id": "BK1200",
  "guestName": "Sophia Wang",
  "roomNumber": "302",
  "roomType": "Suite",
  "checkIn": "2026-04-29",
  "checkOut": "2026-05-02",
  "guests": 2,
  "totalAmount": 36000,
  "currency": "INR",
  "status": "checked_out",
  "source": "Expedia"
}
```

**Accepted status values:** `confirmed`, `pending`, `checked_in`, `checked_out`, `cancelled`

Cancelled bookings are excluded from the heatmap and all counts automatically.

---

## Date Handling

All dates are parsed as **local midnight** using a `parseLocalDate` helper rather than `new Date(dateStr)`, which parses ISO strings as UTC and causes off-by-one errors in timezones east of UTC (e.g. WAT UTC+1, IST UTC+5:30).

```ts
function parseLocalDate(dateStr: string): Date {
  const [year, month, day] = dateStr.split("-").map(Number);
  return new Date(year, month - 1, day);
}
```

Similarly, date keys for the occupancy map are generated using local date parts rather than `toISOString()`:

```ts
function toLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
```

If your server returns UTC timestamps instead of plain date strings, adjust `parseLocalDate` accordingly.

---

## Occupancy Heatmap

The heatmap intensity is calculated per day by `buildOccupancyMap`. A booking contributes to every day from `checkIn` up to but **not including** `checkOut` (standard hotel convention — checkout day is free for the next guest).

| Bookings on day | Cell colour      |
|-----------------|-----------------|
| 0               | White            |
| 1–2             | Slate 100        |
| 3–4             | Slate 200        |
| 5–6             | Slate 300        |
| 7–9             | Slate 400        |
| 10+             | Slate 600        |

Applying a filter (e.g. room type = Suite) recalculates the map for only the matching bookings, so the heatmap always reflects the filtered view.

---

## Filtering

Filters live in `BookingCalendar` state and are applied before the occupancy map and `bookingsByDay` map are built, so every downstream component (heatmap, tooltip, modal) reflects the same filtered dataset.

| Filter     | Source values              |
|------------|----------------------------|
| Room type  | Derived from booking data  |
| Status     | Derived from booking data  |
| Source     | Derived from booking data  |
| Date range | Manual from/to date inputs |

All filter dropdowns are populated dynamically from the loaded data — no hardcoded values.

---

## Drag Selection

Selection is handled entirely with mouse events on `DayCell`:

1. `onMouseDown` — records drag start, sets `activeRange` to a single day
2. `onMouseEnter` — while dragging, updates `activeRange` to span from drag start to current cell
3. `window mouseup` (listener in `BookingCalendar`) — commits `activeRange` to `selectedRange`, clears `activeRange`

Using a `window` listener for `mouseup` ensures the selection is captured even if the user releases the mouse outside the calendar grid.

---

## Tooltip

The hover tooltip in `DayCell` appears after a **350ms delay** to avoid flickering during normal mouse movement. It shows:

- Date label and booking count
- Estimated daily revenue (each booking's `totalAmount ÷ nights`, summed)
- Up to 4 guests with status colour dot and room number
- "+N more" overflow label if there are more than 4

The tooltip is suppressed during drag so it never interferes with range selection.

---

## Getting Started

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

To use real booking data, replace the `fetch("/booking.json")` call in `BookingCalendar.tsx` with your API endpoint. The rest of the component expects the same shape described above.

---

## Tech Stack

- [Next.js](https://nextjs.org/) (App Router)
- [React](https://react.dev/) 18+
- [Tailwind CSS](https://tailwindcss.com/) v3
- TypeScript