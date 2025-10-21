import React, { useState } from 'react';
import './Login.css';

function Login({ goHome, setToken }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await fetch("http://localhost:8080/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });

      if (response.ok) {
        const data = await response.json();
        localStorage.setItem('token', data.token);
        setToken(data.token);
        goHome();
      } else {
        const errorText = await response.text();
        alert(errorText);
      }
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const goToRegister = () => {
    window.location.href = "/register";
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <div className="logo">
            <span className="logo-icon">💼</span>
            <span className="logo-text">TradeShift</span>
          </div>
          <h2>Welcome Back</h2>
          <p>Sign in to your account to continue</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <div className="input-icon">👤</div>
            <input 
              type="text" 
              placeholder="Enter your username"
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
              placeholder="Enter your password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              className="form-input"
            />
          </div>

          <div className="forgot-password">
            <a href="#forgot" className="forgot-link">Forgot your password?</a>
          </div>

          <button 
            type="submit" 
            className={`login-btn ${isLoading ? 'loading' : ''}`}
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <div className="spinner"></div>
                Signing In...
              </>
            ) : (
              <>
                <span className="btn-icon">🔑</span>
                Sign In to Your Account
              </>
            )}
          </button>
        </form>

        <div className="divider">
          <span>New to TradeShift?</span>
        </div>

        <button className="register-btn" onClick={goToRegister}>
          <span className="btn-icon">🚀</span>
          Create New Account
        </button>

        <div className="login-features">
          <div className="feature">
            <span className="feature-icon">📈</span>
            <span>Track Investments</span>
          </div>
          <div className="feature">
            <span className="feature-icon">🛡️</span>
            <span>Secure & Safe</span>
          </div>
          <div className="feature">
            <span className="feature-icon">⚡</span>
            <span>Real-time Data</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;