type Props = {
  open: boolean;
  onClose: () => void;
  bookings: any[];
  selectedRange: { start: Date; end: Date } | null;
};

function formatDate(date: Date) {
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatDateShort(date: Date) {
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

const statusStyles: Record<string, string> = {
  confirmed: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  pending: "bg-amber-50 text-amber-700 border border-amber-200",
  checked_in: "bg-blue-50 text-blue-700 border border-blue-200",
  checked_out: "bg-slate-100 text-slate-600 border border-slate-200",
  cancelled: "bg-red-50 text-red-600 border border-red-200",
};

export default function BookingModal({
  open,
  onClose,
  bookings,
  selectedRange,
}: Props) {
  if (!open || !selectedRange) return null;

  const isSingleDay =
    selectedRange.start.toDateString() === selectedRange.end.toDateString();

  const headingDate = isSingleDay
    ? formatDate(selectedRange.start)
    : `${formatDateShort(selectedRange.start)} – ${formatDate(selectedRange.end)}`;

  const nightsInRange = isSingleDay
    ? null
    : Math.round(
        (selectedRange.end.getTime() - selectedRange.start.getTime()) /
          (1000 * 60 * 60 * 24),
      ) + 1;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/30 backdrop-blur-sm"
      />

      {/* Modal */}
      <div className="relative z-10 w-full max-w-2xl max-h-[85vh] overflow-y-auto scrollbar-hide rounded-2xl bg-white border border-slate-200 shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-slate-100 px-6 py-4 flex items-start justify-between z-10">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg font-bold text-slate-800">
                {headingDate}
              </h2>
              {!isSingleDay && nightsInRange && (
                <span className="text-xs font-medium bg-blue-50 text-blue-600 border border-blue-200 px-2 py-0.5 rounded-full">
                  {nightsInRange} days
                </span>
              )}
            </div>
            <p className="text-sm text-slate-400 mt-0.5">
              {bookings.length === 0
                ? "No bookings in this period"
                : `${bookings.length} booking${bookings.length !== 1 ? "s" : ""}`}
            </p>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors text-lg leading-none"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-3">
          {bookings.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              
              <p className="text-sm">No bookings found for this date(s) </p>
            </div>
          ) : (
            bookings.map((booking) => {
              const nights = Math.ceil(
                (booking.checkOut.getTime() - booking.checkIn.getTime()) /
                  (1000 * 60 * 60 * 24),
              );
              const statusClass =
                statusStyles[booking.status] ??
                "bg-slate-100 text-slate-600 border border-slate-200";

              return (
                <div
                  key={booking.id}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-4 hover:bg-white hover:shadow-sm transition-all"
                >
                  {/* Top row */}
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-semibold text-slate-800">
                        {booking.guestName}
                      </h3>
                      <p className="text-sm text-slate-500 mt-0.5">
                        Room {booking.roomNumber} · {booking.roomType}
                      </p>
                    </div>
                    <span
                      className={`text-xs font-medium px-2.5 py-1 rounded-full capitalize ${statusClass}`}
                    >
                      {booking.status.replace("_", " ")}
                    </span>
                  </div>

                  {/* Details grid */}
                  <div className="grid grid-cols-3 gap-3 text-sm">
                    <div>
                      <p className="text-xs text-slate-400 mb-0.5">Check in</p>
                      <p className="font-medium text-slate-700">
                        {formatDateShort(booking.checkIn)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400 mb-0.5">Check out</p>
                      <p className="font-medium text-slate-700">
                        {formatDateShort(booking.checkOut)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400 mb-0.5">Duration</p>
                      <p className="font-medium text-slate-700">
                        {nights} night{nights !== 1 ? "s" : ""}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400 mb-0.5">Guests</p>
                      <p className="font-medium text-slate-700">
                        {booking.guests}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400 mb-0.5">Amount</p>
                      <p className="font-medium text-slate-700">
                        {booking.currency}{" "}
                        {booking.totalAmount.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400 mb-0.5">Source</p>
                      <p className="font-medium text-slate-700">
                        {booking.source}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
