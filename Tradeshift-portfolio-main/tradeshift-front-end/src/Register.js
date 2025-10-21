import React, { useState } from 'react';
import axios from 'axios';
import './Register.css';

function Register({ goHome }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('ROLE_USER');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    const payload = { username, password, role };

    try {
      const response = await axios.post(
        "http://localhost:8080/api/auth/register",
        payload,
        { headers: { "Content-Type": "application/json" } }
      );

      alert(response.data);

      if (response.status === 200) {
        goHome();
      }
    } catch (error) {
      console.error("Error:", error);
      alert(error.response?.data || "Registration failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="register-container">
      <div className="register-card">
        <div className="register-header">
          <div className="logo">
            <span className="logo-icon">💼</span>
            <span className="logo-text">TradeShift</span>
          </div>
          <h2>Create Your Account</h2>
          <p>Join thousands of investors managing their portfolios</p>
        </div>

        <form onSubmit={handleSubmit} className="register-form">
          <div className="form-group">
            <div className="input-icon">👤</div>
            <input
              type="text"
              placeholder="Choose a username"
              value={username}
              onChange={e => setUsername(e.target.value)}
              required
              className="form-input"
            />
          </div>

          <div className="form-group">
            <div className="input-icon">🔒</div>
            <input
              type="password"
              placeholder="Create a password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              className="form-input"
            />
          </div>

          <div className="form-group">
            <div className="input-icon">🎯</div>
            <select 
              value={role} 
              onChange={e => setRole(e.target.value)}
              className="form-select"
            >
              <option value="ROLE_USER">Standard User</option>
              <option value="ROLE_ADMIN">Administrator</option>
            </select>
          </div>

          <button 
            type="submit" 
            className={`submit-btn ${isLoading ? 'loading' : ''}`}
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <div className="spinner"></div>
                Creating Account...
              </>
            ) : (
              <>
                <span className="btn-icon">🚀</span>
                Get Started Free
              </>
            )}
          </button>
        </form>

        <div className="register-footer">
          <p>Already have an account? 
            <span className="login-link" onClick={goHome}>
              Sign in here
            </span>
          </p>
        </div>

        <div className="features-showcase">
          <div className="feature">
            <span className="feature-icon">📊</span>
            <span>Real-time Analytics</span>
          </div>
          <div className="feature">
            <span className="feature-icon">🛡️</span>
            <span>Secure Trading</span>
          </div>
          <div className="feature">
            <span className="feature-icon">⚡</span>
            <span>Instant Execution</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;