export function buildOccupancyMap(bookings: any[]) {
  const map: Record<string, number> = {};

  bookings.forEach((booking) => {
    const current = new Date(booking.checkIn);

    while (current < booking.checkOut) {
      const key = toLocalDateKey(current); 
      map[key] = (map[key] || 0) + 1;
      current.setDate(current.getDate() + 1);
    }
  });

  return map;
}

function toLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
