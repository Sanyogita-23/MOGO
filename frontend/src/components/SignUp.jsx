
import { useState } from 'react';
import './SignUp.css';

const API_URL = 'http://localhost:8080/api/users/register';

function SignUp({ onBack, onLogin, onSignup }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match!');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name,
          email,
          mobile,
          password
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Registration failed!');
      }

      if (onSignup) {
        onSignup({
          id: data.id,
          name: data.name,
          email: data.email,
          mobile: data.mobile
        });
      }

      alert('Account created successfully! Please login.');

      if (onLogin) {
        onLogin();
      }

    } catch (err) {
      console.error('Signup error:', err);
      setError(err.message || 'Unable to register. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="signup-page">
      <div className="signup-card">

        <button className="signup-back" onClick={onBack}>
          ← Back
        </button>

        <a className="signup-logo" href="#">
          MO<span>GO</span>
        </a>

        <span className="signup-tag">
          YOUR NEXT EXPERIENCE STARTS HERE
        </span>

        <h1>Create Account</h1>

        <p className="signup-description">
          Join MOGO and discover amazing experiences.
        </p>

        <form onSubmit={handleSubmit}>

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
            placeholder="Enter your mobile number"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            pattern="[0-9]{10}"
            maxLength="10"
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Create a password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength="8"
            required
          />

          <label>Confirm Password</label>
          <input
            type="password"
            placeholder="Confirm your password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            minLength="8"
            required
          />

          {error && <p className="signup-error">{error}</p>}

          <button
            type="submit"
            className="signup-submit"
            disabled={loading}
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>

        </form>

        <p className="signup-login-text">
          Already have an account?
          <button type="button" onClick={onLogin}>
            Login
          </button>
        </p>

        <p className="signup-footer">
          Discover. Book. Experience.
        </p>

      </div>
    </div>
  );
}

export default SignUp;
