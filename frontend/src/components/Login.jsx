
import { useState } from 'react';
import './Login.css';

function Login({ onBack, onSignup, onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();

    if (onLogin) {
      onLogin({ email, password });
    }
  }

  return (
    <div className="login-page">

      <div className="login-card">

        <button className="login-back" onClick={onBack}>
          ← Back
        </button>

        <a className="login-logo" href="#">
          MO<span>GO</span>
        </a>

        <span className="login-tag">
          YOUR NEXT EXPERIENCE STARTS HERE
        </span>

        <h1>Welcome Back!</h1>

        <p className="login-description">
          Login to discover and book amazing events.
        </p>

        <form onSubmit={handleSubmit}>

          <label>Email Address</label>

          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>

          <div className="password-field">
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>

          <button type="submit" className="login-submit">
            Login to MOGO
          </button>

        </form>

        <p className="signup-text">
          Don't have an account?
          <button onClick={onSignup}>Sign Up</button>
        </p>

        <p className="login-footer">
          Discover. Book. Experience.
        </p>

      </div>
    </div>
  );
}

export default Login;
