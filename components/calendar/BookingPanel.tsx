type Props = {
  bookings: any[];
};

export default function BookingPanel({ bookings }: Props) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
      <h3 className="text-sm font-semibold text-slate-700 mb-4">
        Bookings
        {bookings.length > 0 && (
          <span className="ml-2 text-xs font-medium bg-indigo-50 text-indigo-600 border border-indigo-200 px-1.5 py-0.5 rounded-full">
            {bookings.length}
          </span>
        )}
      </h3>

      <div className="space-y-2">
        {bookings.length === 0 ? (
          <p className="text-sm text-slate-400 py-2">No bookings</p>
        ) : (
          bookings.map((booking) => (
            <div
              key={booking.id}
              className="bg-slate-50 rounded-xl p-3 border border-slate-200 hover:bg-white hover:shadow-sm transition-all"
            >
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-semibold text-slate-800 text-sm">
                    {booking.guestName}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Room {booking.roomNumber}
                  </p>
                </div>
                <span className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                  {booking.roomType}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
