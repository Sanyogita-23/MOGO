
import { useState, useEffect } from 'react';
import './App.css';

import EventDetails from './components/EventDetails';
import Login from './components/Login';
import SignUp from './components/SignUp';
import Booking from './components/Booking';
import MyBookings from './components/MyBookings';
import AdminDashboard from './admin/AdminDashboard';

// EVENT CATEGORIES
const categories = [
  {
    name: 'Music',
    icon: '🎵',
    sub: ['Concerts', 'DJ Nights', 'Live Bands', 'Classical Music', 'Sufi Music', 'Bollywood Music Nights']
  },
  {
    name: 'Dance',
    icon: '💃',
    sub: ['Garba Nights', 'Bollywood Dance', 'EDM Parties', 'Couple Dance', 'Friday Night Parties']
  },
  {
    name: 'Comedy',
    icon: '😂',
    sub: ['Stand-up Comedy', 'Comedy Shows', 'Open Mic']
  },
  {
    name: 'Anime',
    icon: '🎌',
    sub: ['Anime Screenings', 'Cosplay Events', 'Anime Fan Meets']
  },
  {
    name: 'Bollywood Movies',
    icon: '🎬',
    sub: ['2000s Movie Nights', 'Classic Movies', 'Movie Marathons']
  },
  {
    name: 'Korean Culture',
    icon: '🇰🇷',
    sub: ['K-pop Shows', 'Korean Movie Shows', 'K-culture Festivals']
  },
  {
    name: 'Sufi Nights',
    icon: '🎤',
    sub: ['Live Sufi Concerts', 'Acoustic Sufi Nights']
  },
  {
    name: 'Festivals',
    icon: '🎉',
    sub: ['Holi', 'Diwali', 'Christmas', "Valentine's Day"]
  },
  {
    name: 'Beach Parties',
    icon: '🏖️',
    sub: ['Sunset Parties', 'Beach DJ Parties', 'Bonfire Nights']
  },
  {
    name: 'Live Shows',
    icon: '✨',
    sub: ['Magic Shows', 'Theatre', 'Live Entertainment']
  },
];

const API_URL = 'http://localhost:8080/api';

const DEFAULT_IMAGE =
  'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=900';

// FORMAT EVENT DATA
const formatEvent = (event) => {
  const imageUrl =
    typeof event.imageUrl === 'string'
      ? event.imageUrl.trim()
      : '';

  return {
    ...event,

    title: event.name || event.title,

    date: event.date
      ? new Date(event.date + 'T00:00:00')
          .toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          })
          .toUpperCase()
      : '',

    price: `₹${event.price}`,
    type: event.category,

    // KEEP EACH EVENT'S OWN IMAGE URL
    imageSrc: imageUrl || DEFAULT_IMAGE,
  };
};

function App() {

  // STATES
  const [activeCategory, setActiveCategory] = useState('');
  const [activeSubcategory, setActiveSubcategory] = useState('');
  const [search, setSearch] = useState('');

  const [selectedEvent, setSelectedEvent] = useState(null);
  const [currentPage, setCurrentPage] = useState('home');

  const [bookingTickets, setBookingTickets] = useState(1);

  const [bookings, setBookings] = useState([]);
  const [users, setUsers] = useState([]);

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('mogoUser');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [events, setEvents] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [eventError, setEventError] = useState('');

  // FETCH EVENTS FROM SPRING BOOT
  useEffect(() => {
    let isMounted = true;

    async function loadEvents() {
      try {
        setLoadingEvents(true);
        setEventError('');

        const response = await fetch(`${API_URL}/events`);

        if (!response.ok) {
          throw new Error(
            `Failed to fetch events. Status: ${response.status}`
          );
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
          throw new Error('Invalid event data received from backend.');
        }

        const formattedEvents = data.map(formatEvent);

        console.log(
          'MOGO EVENT IMAGES:',
          formattedEvents.map((event) => ({
            id: event.id,
            name: event.title,
            imageUrl: event.imageSrc,
          }))
        );

        if (isMounted) {
          setEvents(formattedEvents);
          setEventError('');
        }

      } catch (error) {
        console.error('Event fetching error:', error);

        if (isMounted) {
          setEventError(
            'Unable to load events. Please check your backend.'
          );
        }

      } finally {
        if (isMounted) {
          setLoadingEvents(false);
        }
      }
    }

    loadEvents();

    return () => {
      isMounted = false;
    };
  }, []);

  // FETCH BOOKINGS FROM POSTGRESQL
  async function fetchBookings(token) {
    try {
      const response = await fetch(`${API_URL}/bookings`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Unable to fetch bookings');
      }

      const data = await response.json();

      const formattedBookings = data.map((item) => ({
        ...item,
        name: item.customerName,

        event: {
          title: item.eventName,
          name: item.eventName,
          category: item.category || 'Event',
          city: item.city || '',
          date: item.date || '',
        },
      }));

      setBookings(formattedBookings);

    } catch (error) {
      console.error('Booking fetch error:', error);
    }
  }

  // LOAD BOOKINGS AFTER LOGIN
  useEffect(() => {
    if (currentUser?.token) {
      fetchBookings(currentUser.token);
    }
  }, [currentUser]);

  // BOOKING SUCCESS CALLBACK
  async function handleCreateBooking() {
    if (!currentUser?.token) {
      throw new Error('Please login before booking!');
    }

    await fetchBookings(currentUser.token);
  }

  // CANCEL BOOKING
  async function handleCancelBooking(bookingId) {
    if (!currentUser?.token) {
      alert('Please login first!');
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/bookings/${bookingId}/cancel`,
        {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${currentUser.token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error('Booking cancellation failed!');
      }

      await fetchBookings(currentUser.token);

      alert('Booking cancelled successfully!');

    } catch (error) {
      console.error('Cancellation error:', error);
      alert(error.message);
    }
  }

  // USER LOGIN
  async function handleLogin(credentials) {
    try {
      const response = await fetch(`${API_URL}/users/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Login failed!');
      }

      if (!data.token) {
        throw new Error('JWT token was not received!');
      }

      localStorage.setItem('token', data.token);

      const loggedInUser = {
        id: data.id,
        name: data.name,
        email: data.email,
        mobile: data.mobile,
        token: data.token,
      };

      localStorage.setItem(
        'mogoUser',
        JSON.stringify(loggedInUser)
      );

      setCurrentUser(loggedInUser);
      setCurrentPage('home');

      alert(`Welcome to MOGO, ${data.name}!`);

    } catch (error) {
      console.error('Login error:', error);
      alert(error.message || 'Unable to login. Please try again.');
    }
  }

  // LOGOUT
  function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('mogoUser');

    setCurrentUser(null);
    setBookings([]);
    setCurrentPage('home');

    alert('You have logged out successfully!');
  }

  // MY BOOKINGS PAGE
  if (currentPage === 'my-bookings') {
    return (
      <MyBookings
        bookings={bookings}
        onBack={() => setCurrentPage('home')}
        onCancel={handleCancelBooking}
      />
    );
  }

  // ADMIN DASHBOARD
  if (currentPage === 'admin') {
    return (
      <AdminDashboard
        onBack={() => setCurrentPage('home')}
        bookings={bookings}
        users={users}
        events={events}
        setEvents={setEvents}
      />
    );
  }

  // LOGIN PAGE
  if (currentPage === 'login') {
    return (
      <Login
        onBack={() => setCurrentPage('home')}
        onSignup={() => setCurrentPage('signup')}
        onLogin={handleLogin}
      />
    );
  }

  // SIGNUP PAGE
  if (currentPage === 'signup') {
    return (
      <SignUp
        onBack={() => setCurrentPage('home')}
        onLogin={() => setCurrentPage('login')}
        onSignup={(newUser) => {
          setUsers((previousUsers) => [
            ...previousUsers,
            newUser,
          ]);
        }}
      />
    );
  }

  // BOOKING PAGE
  if (currentPage === 'booking' && selectedEvent) {
    return (
      <Booking
        event={selectedEvent}
        tickets={bookingTickets}
        onBack={() => setCurrentPage('my-bookings')}
        onConfirm={handleCreateBooking}
      />
    );
  }

  // EVENT DETAILS PAGE
  if (selectedEvent) {
    return (
      <EventDetails
        event={selectedEvent}
        onBack={() => setSelectedEvent(null)}
        onContinue={(tickets) => {
          setBookingTickets(tickets);
          setCurrentPage('booking');
        }}
      />
    );
  }

  // CATEGORY FILTER
  const selectedCategory = categories.find(
    (category) => category.name === activeCategory
  );

  // EVENT SEARCH AND FILTER
  const filteredEvents = events.filter((event) => {

    const matchesCategory =
      !activeCategory || event.category === activeCategory;

    const matchesSubcategory =
      !activeSubcategory || event.type === activeSubcategory;

    const matchesSearch =
      `${event.title || event.name} ${event.city} ${event.category}`
        .toLowerCase()
        .includes(search.toLowerCase());

    return (
      matchesCategory &&
      matchesSubcategory &&
      matchesSearch
    );
  });

  // CHOOSE CATEGORY
  function chooseCategory(name) {
    setActiveCategory(
      activeCategory === name ? '' : name
    );

    setActiveSubcategory('');
  }

  // HOMEPAGE
  return (
    <div className="app">

      {/* NAVIGATION */}
      <header className="navbar">

        <a className="logo" href="#">
          MO<span>GO</span>
        </a>

        <nav>
          <a href="#">Home</a>
          <a href="#categories">Categories</a>
          <a href="#events">Explore Events</a>
          <a href="#about">About</a>

          <button
            onClick={() => {
              if (!currentUser) {
                alert('Please login to view your bookings!');
                setCurrentPage('login');
              } else {
                setCurrentPage('my-bookings');
              }
            }}
          >
            My Bookings
          </button>
        </nav>

        <div className="nav-buttons">

          <button onClick={() => setCurrentPage('admin')}>
            Admin
          </button>

          {currentUser ? (
            <>
              <span>Hi, {currentUser.name}</span>

              <button onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <button
                className="login"
                onClick={() => setCurrentPage('login')}
              >
                Login
              </button>

              <button
                className="signup"
                onClick={() => setCurrentPage('signup')}
              >
                Sign Up
              </button>
            </>
          )}

        </div>
      </header>

      {/* HERO SECTION */}
      <section className="hero">

        <div className="hero-text">

          <span className="hero-tag">
            YOUR CITY. YOUR SHOW. YOUR MOMENT.
          </span>

          <h1>
            Discover events.<br />
            <span>Make memories.</span>
          </h1>

          <p>
            Concerts, comedy, festivals, movies and more.
            Find your next unforgettable experience with MOGO.
          </p>

          <div className="search-bar">

            <span>📍</span>

            <select aria-label="Choose city">
              <option>Nashik</option>
              <option>Mumbai</option>
              <option>Pune</option>
              <option>Delhi</option>
              <option>Bengaluru</option>
              <option>Goa</option>
            </select>

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search events, shows or cities..."
            />

            <button
              onClick={() =>
                document.getElementById('events')?.scrollIntoView({
                  behavior: 'smooth',
                })
              }
            >
              Search
            </button>

          </div>

          <div className="hero-note">
            🔥 Discover what's happening around you
          </div>

        </div>

        <div className="hero-art">

          <img
            src="https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=1000"
            alt="Live concert"
          />

          <div className="hero-label">
            <span>LIVE THE MOMENT</span>
            <strong>Find your next event!</strong>
          </div>

        </div>

      </section>

      <main>

        {/* CATEGORIES */}
        <section className="section" id="categories">

          <div className="section-title">

            <div>
              <span className="small-title">FIND YOUR VIBE</span>
              <h2>Explore Categories</h2>
            </div>

            <button
              className="clear-btn"
              onClick={() => {
                setActiveCategory('');
                setActiveSubcategory('');
                setSearch('');
              }}
            >
              View all
            </button>

          </div>

          <div className="category-grid">

            {categories.map((category) => (
              <button
                key={category.name}
                className={`category-card ${
                  activeCategory === category.name ? 'selected' : ''
                }`}
                onClick={() => chooseCategory(category.name)}
              >
                <span>{category.icon}</span>
                <strong>{category.name}</strong>
                <small>Explore events →</small>
              </button>
            ))}

          </div>

          {selectedCategory && (
            <div className="subcategory-panel">

              <div>
                <span className="small-title">
                  EXPLORE {selectedCategory.name.toUpperCase()}
                </span>

                <h3>{selectedCategory.name} Events</h3>
              </div>

              <div className="subcategory-list">

                {selectedCategory.sub.map((sub) => (
                  <button
                    key={sub}
                    className={
                      activeSubcategory === sub
                        ? 'sub-selected'
                        : ''
                    }
                    onClick={() =>
                      setActiveSubcategory(
                        activeSubcategory === sub ? '' : sub
                      )
                    }
                  >
                    {sub}
                  </button>
                ))}

              </div>
            </div>
          )}

        </section>

        {/* TRENDING EVENTS */}
        <section className="section event-section" id="events">

          <div className="section-title">

            <div>
              <span className="small-title">DON'T MISS OUT</span>

              <h2>
                {activeSubcategory ||
                  activeCategory ||
                  'Trending Events'}
              </h2>
            </div>

            <span className="event-count">
              {filteredEvents.length} events
            </span>

          </div>

          <div className="event-grid">

            {loadingEvents ? (

              <p>Loading events...</p>

            ) : eventError ? (

              <p className="no-events">{eventError}</p>

            ) : filteredEvents.length > 0 ? (

              filteredEvents.map((event) => (

                <article className="event-card" key={event.id}>

                  <div className="event-image">

                    <img
                      src={event.imageSrc}
                      alt={event.title}
                      loading="lazy"
                      onError={(e) => {
                        console.error(
                          'MOGO image failed to load:',
                          event.title,
                          event.imageSrc
                        );

                        e.currentTarget.onerror = null;
                        e.currentTarget.src = DEFAULT_IMAGE;
                      }}
                    />

                    <span>{event.category}</span>

                  </div>

                  <div className="event-info">

                    <small>{event.date}</small>

                    <h3>{event.title}</h3>

                    <p>
                      📍 {event.city}
                    </p>

                    <div className="event-bottom">

                      <strong>From {event.price}</strong>

                      <button
                        onClick={() => setSelectedEvent(event)}
                      >
                        Book Now
                      </button>

                    </div>

                  </div>

                </article>

              ))

            ) : (

              <p className="no-events">
                No events found. Try another category or search.
              </p>

            )}

          </div>

        </section>

        {/* FESTIVAL BANNER */}
        <section className="festival-banner" id="about">

          <div>

            <span className="small-title">
              CELEBRATE EVERY MOMENT
            </span>

            <h2>
              Festivals feel better<br />
              when experienced together.
            </h2>

            <p>
              Discover special events, celebrations and unforgettable nights.
            </p>

          </div>

          <a href="#categories">
            Explore festivals →
          </a>

        </section>

      </main>

      {/* FOOTER */}
      <footer className="footer">

        <a className="logo" href="#">
          MO<span>GO</span>
        </a>

        <p>Discover. Book. Experience.</p>

        <p>© 2026 MOGO. All rights reserved.</p>

      </footer>

    </div>
  );
}

export default App;
