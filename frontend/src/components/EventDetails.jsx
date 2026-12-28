
import { useState } from 'react';
import './EventDetails.css';

function EventDetails({ event, onBack, onContinue }) {
  const [tickets, setTickets] = useState(1);

  const price = Number(
    event.price.replace('₹', '').replace(',', '')
  );

  const total = price * tickets;

  // Available tickets (default 100)
  const availableTickets = Number(event.tickets ?? 100);

  const maxTickets = Math.min(10, availableTickets);

  return (
    <div className="event-details-page">

      {/* BACK BUTTON */}
      <button className="back-button" onClick={onBack}>
        ← Back to Events
      </button>

      {/* EVENT INFORMATION */}
      <div className="event-details-card">

        <h1>{event.title || event.name}</h1>

        <p>📍 {event.city}</p>
        <p>📅 {event.date}</p>
        <p>🕒 {event.time}</p>

        <h2>{event.price}</h2>

        {/* AVAILABLE TICKETS */}
        <p className="available-tickets">
          🎟️ Available Tickets: {availableTickets}
        </p>

        {/* TICKET SELECTION */}
        <h3>Select Tickets</h3>

        <div className="ticket-counter">

          <button
            onClick={() =>
              setTickets(Math.max(1, tickets - 1))
            }
            disabled={tickets <= 1}
          >
            −
          </button>

          <strong>{tickets}</strong>

          <button
            onClick={() =>
              setTickets(Math.min(maxTickets, tickets + 1))
            }
            disabled={tickets >= maxTickets}
          >
            +
          </button>

        </div>

        {/* TOTAL PRICE */}
        <h3>Total Amount: ₹{total.toLocaleString('en-IN')}</h3>

        {/* CONTINUE BUTTON */}
        <button
          className="confirm-booking"
          onClick={() => onContinue(tickets)}
          disabled={availableTickets <= 0}
        >
          {availableTickets <= 0
            ? 'Sold Out'
            : 'Continue to Booking'}
        </button>

      </div>
    </div>
  );
}

export default EventDetails;
