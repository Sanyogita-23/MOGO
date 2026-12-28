
import { useState, useEffect } from 'react';
import './AdminDashboard.css';

const API_URL = 'http://localhost:8080/api/events';
const BOOKING_API_URL = 'http://localhost:8080/api/bookings';
const USER_API_URL = 'http://localhost:8080/api/users';

const DEFAULT_IMAGE =
  'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=900';

// FORMAT EVENT DATA
const formatEvent = (item) => ({
  ...item,
  title: item.name || item.title,
  type: item.category,
  date: item.date,
  price: item.price,
  image:
    item.imageUrl ||
    item.image ||
    DEFAULT_IMAGE,
});

// CONVERT DATE
const toInputDate = (date) => {
  if (!date) return '';

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return '';

  const year = parsedDate.getFullYear();
  const month = String(parsedDate.getMonth() + 1).padStart(2, '0');
  const day = String(parsedDate.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

function AdminDashboard({
  onBack,
  bookings = [],
  users = [],
  events = [],
  setEvents,
}) {

  // STATES
  const [databaseBookings, setDatabaseBookings] = useState([]);
  const [databaseUsers, setDatabaseUsers] = useState([]);

  const [bookingLoading, setBookingLoading] = useState(true);
  const [userLoading, setUserLoading] = useState(true);

  const [bookingError, setBookingError] = useState('');
  const [userError, setUserError] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const [event, setEvent] = useState({
    name: '',
    category: '',
    city: '',
    date: '',
    price: '',
    tickets: '',
    image: '',
  });

  // GET TOKEN
  const getToken = () => localStorage.getItem('token');

  // FETCH BOOKINGS
  const fetchBookings = async () => {
    try {
      setBookingLoading(true);
      setBookingError('');

      const token = getToken();

      if (!token) {
        throw new Error('Please login to view bookings.');
      }

      const response = await fetch(BOOKING_API_URL, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error(
          `Unable to fetch bookings. Status: ${response.status}`
        );
      }

      const data = await response.json();
      setDatabaseBookings(data);

    } catch (error) {
      console.error('Booking fetch error:', error);
      setBookingError(error.message);

    } finally {
      setBookingLoading(false);
    }
  };

  // FETCH USERS
  const fetchUsers = async () => {
    try {
      setUserLoading(true);
      setUserError('');

      const token = getToken();

      if (!token) {
        throw new Error('Please login to view users.');
      }

      const response = await fetch(USER_API_URL, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error(
          `Unable to fetch users. Status: ${response.status}`
        );
      }

      const data = await response.json();
      setDatabaseUsers(data);

    } catch (error) {
      console.error('User fetch error:', error);
      setUserError(error.message);

    } finally {
      setUserLoading(false);
    }
  };

  // LOAD DATABASE DATA
  useEffect(() => {
    fetchBookings();
    fetchUsers();
  }, []);

  // RESET FORM
  const resetForm = () => {
    setEvent({
      name: '',
      category: '',
      city: '',
      date: '',
      price: '',
      tickets: '',
      image: '',
    });

    setEditingId(null);
    setShowForm(false);
  };

  // HANDLE INPUT
  const handleChange = (e) => {
    const { name, value } = e.target;

    setEvent((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ADD OR UPDATE EVENT
  const handleAddEvent = async (e) => {
    e.preventDefault();

    if (saving) return;

    const eventData = {
      name: event.name.trim(),
      category: event.category,
      city: event.city.trim(),
      date: event.date,
      price: Number(event.price),
      tickets: Number(event.tickets),
      imageUrl: event.image.trim(),
    };

    console.log('EVENT DATA BEING SENT:', eventData);

    try {
      setSaving(true);

      let response;

      if (editingId !== null) {
        response = await fetch(`${API_URL}/${editingId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(eventData),
        });
      } else {
        response = await fetch(API_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(eventData),
        });
      }

      if (!response.ok) {
        throw new Error(
          `Could not save event. Status: ${response.status}`
        );
      }

      const savedEvent = await response.json();
      const formattedEvent = formatEvent(savedEvent);

      if (editingId !== null) {
        setEvents((previousEvents) =>
          previousEvents.map((item) =>
            item.id === editingId ? formattedEvent : item
          )
        );

        alert('Event updated successfully!');
      } else {
        setEvents((previousEvents) => [
          ...previousEvents,
          formattedEvent,
        ]);

        alert('Event added successfully!');
      }

      resetForm();

    } catch (error) {
      console.error('Event save error:', error);
      alert(error.message);

    } finally {
      setSaving(false);
    }
  };

  // EDIT EVENT
  const handleEdit = (item) => {
    setEvent({
      name: item.name || item.title || '',
      category: item.category || '',
      city: item.city || '',
      date: toInputDate(item.date),
      price: String(item.price ?? '').replace('₹', ''),
      tickets: String(item.tickets ?? ''),
      image: item.imageUrl || item.image || '',
    });

    setEditingId(item.id);
    setShowForm(true);
  };

  // DELETE EVENT
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this event?')) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error(
          `Could not delete event. Status: ${response.status}`
        );
      }

      setEvents((previousEvents) =>
        previousEvents.filter((item) => item.id !== id)
      );

      if (editingId === id) {
        resetForm();
      }

      alert('Event deleted successfully!');

    } catch (error) {
      console.error('Event delete error:', error);
      alert(error.message);
    }
  };

  // OPEN NEW EVENT FORM
  const handleNewEvent = () => {
    resetForm();
    setShowForm(true);
  };

  // BOOKING STATISTICS
  const totalBookings = databaseBookings.length;

  const activeBookings = databaseBookings.filter(
    (booking) => booking.status?.toLowerCase() !== 'cancelled'
  ).length;

  const cancelledBookings = databaseBookings.filter(
    (booking) => booking.status?.toLowerCase() === 'cancelled'
  ).length;

  const totalRevenue = databaseBookings
    .filter(
      (booking) => booking.status?.toLowerCase() !== 'cancelled'
    )
    .reduce(
      (sum, booking) => sum + Number(booking.total || 0),
      0
    );

  // DASHBOARD UI
  return (
    <div className="admin-dashboard">

      {/* SIDEBAR */}
      <aside className="admin-sidebar">

        <h2 className="admin-logo">
          MO<span>GO</span>
        </h2>

        <p className="admin-label">ADMIN MENU</p>

        <nav>
          <a href="#dashboard">📊 Dashboard</a>
          <a href="#events">🎭 Manage Events</a>
          <a href="#bookings">🎟️ Manage Bookings</a>
          <a href="#users">👥 Manage Users</a>
          <a href="#availability">📅 Availability</a>
        </nav>

        <button className="admin-back" onClick={onBack}>
          ← Back to MOGO
        </button>

      </aside>

      {/* MAIN DASHBOARD */}
      <main className="admin-main" id="dashboard">

        {/* HEADER */}
        <header className="admin-header">

          <div>
            <span className="admin-tag">MOGO MANAGEMENT</span>
            <h1>Admin Dashboard</h1>
            <p>Welcome back! Here's your event platform overview.</p>
          </div>

          <div className="admin-profile">
            <span>👤</span>
            <strong>Administrator</strong>
          </div>

        </header>

        {/* STATISTICS */}
        <section className="admin-stats">

          <div className="admin-stat-card">
            <span>🎭</span>
            <p>Total Events</p>
            <h2>{String(events.length).padStart(2, '0')}</h2>
            <small>Added events</small>
          </div>

          <div className="admin-stat-card">
            <span>🎟️</span>
            <p>Total Bookings</p>
            <h2>{String(totalBookings).padStart(2, '0')}</h2>
            <small>{activeBookings} active bookings</small>
          </div>

          <div className="admin-stat-card">
            <span>👥</span>
            <p>Registered Users</p>
            <h2>{String(databaseUsers.length).padStart(2, '0')}</h2>
            <small>Database users</small>
          </div>

          <div className="admin-stat-card">
            <span>💰</span>
            <p>Total Revenue</p>
            <h2>₹{totalRevenue.toLocaleString('en-IN')}</h2>
            <small>Excluding cancelled bookings</small>
          </div>

        </section>

        {/* EVENT MANAGEMENT */}
        <section className="admin-section" id="events">

          <div className="admin-section-heading">

            <div>
              <span className="admin-tag">EVENT MANAGEMENT</span>
              <h2>Manage Events</h2>
            </div>

            <button
              className="admin-add-button"
              onClick={handleNewEvent}
            >
              + Add New Event
            </button>

          </div>

          {/* EVENT FORM */}
          {showForm && (
            <form
              className="admin-event-form"
              onSubmit={handleAddEvent}
            >

              <h3>
                {editingId !== null ? 'Edit Event' : 'Add New Event'}
              </h3>

              <input
                name="name"
                placeholder="Event Name"
                value={event.name}
                onChange={handleChange}
                required
              />

              <select
                name="category"
                value={event.category}
                onChange={handleChange}
                required
              >
                <option value="">Select Category</option>
                <option value="Music">Music</option>
                <option value="Dance">Dance</option>
                <option value="Comedy">Comedy</option>
                <option value="Sufi">Sufi</option>
                <option value="Anime">Anime</option>
                <option value="Movies">Movies</option>
                <option value="Festival">Festival</option>
                <option value="Korean Culture">Korean Culture</option>
                <option value="Bollywood Movies">Bollywood Movies</option>
                <option value="Beach Parties">Beach Parties</option>
                <option value="Live Shows">Live Shows</option>
              </select>

              <input
                type="url"
                name="image"
                placeholder="Paste Event Image URL (optional)"
                value={event.image}
                onChange={handleChange}
              />

              <small>Add a different image URL for each event.</small>

              <input
                name="city"
                placeholder="City"
                value={event.city}
                onChange={handleChange}
                required
              />

              <input
                type="date"
                name="date"
                value={event.date}
                onChange={handleChange}
                required
              />

              <input
                type="number"
                name="price"
                placeholder="Ticket Price"
                min="0"
                value={event.price}
                onChange={handleChange}
                required
              />

              <input
                type="number"
                name="tickets"
                placeholder="Available Tickets"
                min="0"
                value={event.tickets}
                onChange={handleChange}
                required
              />

              <button
                type="submit"
                className="admin-add-button"
                disabled={saving}
              >
                {saving
                  ? 'Saving...'
                  : editingId !== null
                    ? 'Update Event'
                    : 'Save Event'}
              </button>

              <button
                type="button"
                className="admin-cancel-button"
                onClick={resetForm}
              >
                Cancel
              </button>

            </form>
          )}

          {/* EVENT LIST */}
          <div className="admin-event-list">

            {events.length === 0 ? (

              <div className="admin-empty">
                <span>🎭</span>
                <h3>No Events Added Yet</h3>
                <p>Click Add New Event to create your first event.</p>
              </div>

            ) : (

              events.map((item) => (

                <div className="admin-event-item" key={item.id}>

                  <div className="admin-event-details">

                    <h3>{item.name || item.title}</h3>

                    <p>{item.category} | {item.city}</p>
                    <p>Date: {item.date}</p>

                    <p>
                      Price: ₹{String(item.price).replace('₹', '')}
                    </p>

                    <p>Available Tickets: {item.tickets}</p>

                    {item.imageUrl || item.image ? (
                      <p>Image URL added ✓</p>
                    ) : (
                      <p>No custom image added</p>
                    )}

                  </div>

                  <div className="admin-event-actions">

                    <button
                      className="admin-edit-button"
                      onClick={() => handleEdit(item)}
                    >
                      Edit
                    </button>

                    <button
                      className="admin-delete-button"
                      onClick={() => handleDelete(item.id)}
                    >
                      Delete
                    </button>

                  </div>

                </div>

              ))

            )}

          </div>

        </section>

        {/* BOOKING MANAGEMENT */}
        <section className="admin-section" id="bookings">

          <div className="admin-section-heading">

            <div>
              <span className="admin-tag">CUSTOMER ACTIVITY</span>
              <h2>Manage Bookings</h2>
            </div>

            <button
              className="admin-add-button"
              onClick={fetchBookings}
            >
              Refresh Bookings
            </button>

          </div>

          {bookingLoading ? (

            <div className="admin-empty">
              <h3>Loading bookings...</h3>
            </div>

          ) : bookingError ? (

            <div className="admin-empty">
              <h3>Unable to load bookings</h3>
              <p>{bookingError}</p>
              <button onClick={fetchBookings}>Try Again</button>
            </div>

          ) : databaseBookings.length === 0 ? (

            <div className="admin-empty">
              <span>🎟️</span>
              <h3>No Bookings Yet</h3>
              <p>Customer bookings will appear here.</p>
            </div>

          ) : (

            <div className="admin-booking-list">

              {databaseBookings.map((booking) => (

                <div className="admin-booking-item" key={booking.id}>

                  <div>

                    <h3>{booking.eventName || 'Event'}</h3>

                    <p>Booking ID: {booking.id}</p>
                    <p>Customer: {booking.customerName}</p>
                    <p>Email: {booking.email}</p>
                    <p>Mobile: {booking.mobile}</p>
                    <p>Tickets: {booking.tickets}</p>
                    <p>Total Amount: ₹{booking.total}</p>

                    <p>
                      Booking Date:{' '}
                      {booking.bookingDate
                        ? new Date(booking.bookingDate).toLocaleString()
                        : 'N/A'}
                    </p>

                  </div>

                  <div>
                    <span
                      className={
                        booking.status?.toLowerCase() === 'cancelled'
                          ? 'admin-status-cancelled'
                          : 'admin-status-confirmed'
                      }
                    >
                      {booking.status}
                    </span>
                  </div>

                </div>

              ))}

            </div>

          )}

          <p>
            Active bookings: {activeBookings} |
            Cancelled bookings: {cancelledBookings}
          </p>

        </section>

        {/* USER MANAGEMENT */}
        <section className="admin-section" id="users">

          <div className="admin-section-heading">

            <div>
              <span className="admin-tag">CUSTOMER MANAGEMENT</span>
              <h2>Registered Users</h2>
            </div>

            <button
              className="admin-add-button"
              onClick={fetchUsers}
            >
              Refresh Users
            </button>

          </div>

          {userLoading ? (

            <div className="admin-empty">
              <h3>Loading users...</h3>
            </div>

          ) : userError ? (

            <div className="admin-empty">
              <h3>Unable to load users</h3>
              <p>{userError}</p>
              <button onClick={fetchUsers}>Try Again</button>
            </div>

          ) : databaseUsers.length === 0 ? (

            <div className="admin-empty">
              <span>👥</span>
              <h3>No Registered Users Yet</h3>
              <p>Registered customer details will appear here.</p>
            </div>

          ) : (

            <div className="admin-booking-list">

              {databaseUsers.map((user) => (

                <div className="admin-booking-item" key={user.id}>

                  <div>
                    <h3>{user.name}</h3>
                    <p>User ID: {user.id}</p>
                    <p>Email: {user.email}</p>
                    <p>Mobile: {user.mobile}</p>
                  </div>

                  <span className="admin-status-confirmed">
                    Registered
                  </span>

                </div>

              ))}

            </div>

          )}

        </section>

        {/* AVAILABILITY */}
        <section className="admin-section" id="availability">

          <div className="admin-section-heading">
            <div>
              <span className="admin-tag">TICKET MANAGEMENT</span>
              <h2>Event Availability</h2>
            </div>
          </div>

          {events.length === 0 ? (

            <div className="admin-empty">
              <h3>No event availability to display.</h3>
            </div>

          ) : (

            <div className="admin-event-list">

              {events.map((item) => (

                <div className="admin-event-item" key={item.id}>

                  <div>
                    <h3>{item.name || item.title}</h3>
                    <p>City: {item.city}</p>
                    <p>Available tickets: {item.tickets}</p>
                  </div>

                  <span className="admin-status-confirmed">
                    {Number(item.tickets) > 0 ? 'Available' : 'Sold Out'}
                  </span>

                </div>

              ))}

            </div>

          )}

        </section>

      </main>
    </div>
  );
}

export default AdminDashboard;
