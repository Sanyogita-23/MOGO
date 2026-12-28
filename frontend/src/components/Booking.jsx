
import { useState } from 'react';
import './Booking.css';

const API_URL = 'http://localhost:8080/api/bookings';

function Booking({ event, tickets = 1, onBack, onConfirm }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [bookingId, setBookingId] = useState(null);

  const price = Number(
    String(event.price).replace('₹', '').replace(/,/g, '')
  );

  const total = price * tickets;

  async function handleBooking(e) {
    e.preventDefault();
    setError('');
    
    if (loading) return;

    const token = localStorage.getItem('token');

    if (!token) {
      setError('Please login before booking!');
      return;
    }

    if (!event.id) {
      setError('Event ID is missing. Please select the event again.');
      return;
    }

    setLoading(true);

    const bookingData = {
      eventId: Number(event.id),
      customerName: name,
      email: email,
      mobile: mobile,
      eventName: event.title || event.name,
      tickets: Number(tickets),
      total: total,
      status: 'Confirmed'
    };

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(bookingData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || 'Booking failed. Please try again.'
        );
      }

      setBookingId(data.id);

      // Refresh the bookings list in App.jsx.
      // The POST request has already been completed here.
      if (onConfirm) {
        await onConfirm(data);
      }

      setConfirmed(true);

    } catch (err) {
      console.error('Booking error:', err);
      setError(err.message || 'Unable to save booking.');

    } finally {
      setLoading(false);
    }
  }

  if (confirmed) {
    return (
      <div className="booking-page">
        <div className="booking-card success-card">
          <div className="success-icon">✓</div>

          <h1>Booking Confirmed!</h1>

          <p>Thank you, {name}. Your booking was saved successfully.</p>

          <p><strong>Booking ID: {bookingId}</strong></p>

          <p><strong>{event.title || event.name}</strong></p>

          <p>{tickets} ticket(s) · ₹{total}</p>

          <p className="booking-note">
            Your tickets have been recorded in the MOGO database.
          </p>

          <button className="booking-submit" onClick={onBack}>
            View My Bookings
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="booking-page">
      <div className="booking-card">

        <button className="booking-back" onClick={onBack}>
          ← Back
        </button>

        <a className="booking-logo" href="#">
          MO<span>GO</span>
        </a>

        <span className="booking-tag">ALMOST THERE!</span>

        <h1>Complete Your Booking</h1>

        <p className="booking-description">
          Enter your details and review your event tickets.
        </p>

        <div className="booking-event">
          <span className="booking-category">{event.category}</span>
          <h2>{event.title || event.name}</h2>
          <p>📍 {event.city}</p>
          <p>📅 {event.date}</p>
        </div>

        <form onSubmit={handleBooking}>
          <h3>Customer Details</h3>

          <label>Full Name</label>
          <input
            type="text"
            placeholder="Enter your full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Mobile Number</label>
          <input
            type="tel"
            placeholder="Enter 10-digit mobile number"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            pattern="[0-9]{10}"
            maxLength="10"
            required
          />

          <div className="booking-summary">
            <h3>Booking Summary</h3>

            <div>
              <span>Ticket price</span>
              <strong>₹{price}</strong>
            </div>

            <div>
              <span>Number of tickets</span>
              <strong>{tickets}</strong>
            </div>

            <div className="booking-total">
              <span>Total Amount</span>
              <strong>₹{total}</strong>
            </div>
          </div>

          {error && (
            <p style={{ color: 'red' }}>{error}</p>
          )}

          <button
            type="submit"
            className="booking-submit"
            disabled={loading}
          >
            {loading ? 'Saving Booking...' : 'Confirm Booking'}
          </button>
        </form>

        <p className="booking-footer">
          Discover. Book. Experience.
        </p>

      </div>
    </div>
  );
}

export default Booking;
