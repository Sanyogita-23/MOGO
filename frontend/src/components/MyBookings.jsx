
import './MyBookings.css';

function MyBookings({ bookings = [], onBack, onCancel }) {

  return (
    <div className="my-bookings-page">
      <div className="my-bookings-container">

        <button className="my-bookings-back" onClick={onBack}>
          ← Back to MOGO
        </button>

        <a className="my-bookings-logo" href="#">
          MO<span>GO</span>
        </a>

        <span className="my-bookings-tag">YOUR EXPERIENCES</span>

        <h1>My Bookings</h1>

        <p className="my-bookings-description">
          All your event bookings in one place.
        </p>

        {bookings.length === 0 ? (
          <div className="empty-bookings">
            <div className="empty-icon">🎟️</div>
            <h2>No bookings yet!</h2>
            <p>
              Your next unforgettable experience is waiting for you.
            </p>
            <button onClick={onBack}>
              Explore Events
            </button>
          </div>
        ) : (

          <div className="my-bookings-list">

            {bookings.map((booking) => (

              <div className="my-booking-card" key={booking.id}>

                <div className="my-booking-top">

                  <span className="my-booking-category">
                    {booking.event?.category || 'MOGO EVENT'}
                  </span>

                  <span
                    className={`booking-status ${
                      booking.status === 'Cancelled'
                        ? 'cancelled'
                        : 'confirmed'
                    }`}
                  >
                    {booking.status}
                  </span>

                </div>

                <h2>
                  {booking.eventName ||
                   booking.event?.title ||
                   booking.event?.name ||
                   'Event'}
                </h2>

                {booking.event?.city && (
                  <p>📍 {booking.event.city}</p>
                )}

                {booking.event?.date && (
                  <p>📅 {booking.event.date}</p>
                )}

                {booking.bookingDate && (
                  <p>
                    🗓️ Booked on:{' '}
                    {new Date(booking.bookingDate).toLocaleString()}
                  </p>
                )}

                <div className="my-booking-details">

                  <div>
                    <span>Booking ID</span>
                    <strong>{booking.id}</strong>
                  </div>

                  <div>
                    <span>Customer</span>
                    <strong>
                      {booking.customerName || booking.name}
                    </strong>
                  </div>

                  <div>
                    <span>Tickets</span>
                    <strong>{booking.tickets}</strong>
                  </div>

                  <div>
                    <span>Total Amount</span>
                    <strong>₹{booking.total}</strong>
                  </div>

                </div>

                {booking.status !== 'Cancelled' && (
                  <button
                    className="cancel-booking-btn"
                    onClick={() => {
                      const confirmed = window.confirm(
                        'Are you sure you want to cancel this booking?'
                      );

                      if (confirmed && onCancel) {
                        onCancel(booking.id);
                      }
                    }}
                  >
                    Cancel Booking
                  </button>
                )}

              </div>

            ))}

          </div>
        )}

      </div>
    </div>
  );
}

export default MyBookings;
