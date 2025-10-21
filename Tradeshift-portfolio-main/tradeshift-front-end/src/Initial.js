import React, { useState, useEffect } from 'react';
import './Initial.css';

const tradingImages = [
  'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80',
  'https://images.unsplash.com/photo-1640826514546-7d2eab70a4e5?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2072&q=80',
  'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2071&q=80',
  'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80'
];

function Initial({ goLogin, goRegister }) {
  const [currentImage, setCurrentImage] = useState(0);
  const [fade, setFade] = useState(true);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
    const interval = setInterval(() => {
      setFade(false);
      setTimeout(() => {
        setCurrentImage((prev) => (prev + 1) % tradingImages.length);
        setFade(true);
      }, 800);
    }, 6000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="initial-container">
      {/* Animated Background Elements */}
      <div className="floating-shapes">
        <div className="shape shape-1"></div>
        <div className="shape shape-2"></div>
        <div className="shape shape-3"></div>
        <div className="shape shape-4"></div>
        <div className="shape shape-5"></div>
      </div>

      {/* Background Image Slider */}
      <div className="slider-container">
        {tradingImages.map((image, index) => (
          <div
            key={index}
            className={`slider-image ${index === currentImage ? 'active' : ''} ${fade ? 'fade-in' : 'fade-out'}`}
            style={{ backgroundImage: `url(${image})` }}
          />
        ))}
        <div className="slider-overlay"></div>
      </div>

      <div className={`initial-content ${isVisible ? 'visible' : ''}`}>
        {/* Header with Auth Buttons */}
        <header className="auth-header">
          <div className="logo-section">
            <div className="logo">
              <span className="logo-icon">💹</span>
              <span className="logo-text">TradeShift</span>
            </div>
          </div>
          <div className="auth-buttons">
            <button className="auth-btn login-btn" onClick={goLogin}>
              Sign In
            </button>
            <button className="auth-btn signup-btn" onClick={goRegister}>
              signup
            </button>
          </div>
        </header>

        {/* Main Hero Section */}
        <main className="hero-section">
          <div className="hero-content">
            <div className="hero-badge">
              <span className="badge-text">🚀 Next Generation Trading Platform</span>
            </div>
            
            <h1 className="main-title">
              <span className="title-line">Smart Investing</span>
              <span className="title-line accent">Made Simple</span>
            </h1>
            
            <p className="hero-description">
              Experience the future of trading with AI-powered insights, real-time analytics, 
              and seamless portfolio management. Start your journey to financial freedom today.
            </p>

            {/* CTA Buttons */}
            <div className="cta-section">
              <button className="cta-btn primary" onClick={goRegister}>
                <span className="cta-icon">🎯</span>
                <div className="cta-content">
                  <span className="cta-text">Start Free Trial</span>
                  <span className="cta-subtext">30 days free • No credit card</span>
                </div>
              </button>
              <button className="cta-btn secondary" onClick={goLogin}>
                <span className="cta-icon">📱</span>
                <div className="cta-content">
                  <span className="cta-text">Watch Demo</span>
                  <span className="cta-subtext">See how it works</span>
                </div>
              </button>
            </div>

            {/* Stats */}
            <div className="stats-container">
              <div className="stat-item">
                <div className="stat-number">50K+</div>
                <div className="stat-label">Active Traders</div>
              </div>
              <div className="stat-divider"></div>
              <div className="stat-item">
                <div className="stat-number">$10B+</div>
                <div className="stat-label">Portfolio Value</div>
              </div>
              <div className="stat-divider"></div>
              <div className="stat-item">
                <div className="stat-number">99.9%</div>
                <div className="stat-label">Uptime</div>
              </div>
            </div>
          </div>
        </main>

        {/* Features Grid */}
        <section className="features-section">
          <div className="section-header">
            <h2 className="section-title">Why Choose TradeShift?</h2>
            <p className="section-subtitle">Powerful features designed for modern traders</p>
          </div>
          
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon-wrapper">
                <div className="feature-icon">📊</div>
                <div className="icon-glow"></div>
              </div>
              <h3>AI-Powered Analytics</h3>
              <p>Advanced machine learning algorithms provide real-time market insights and predictive analytics</p>
              <div className="feature-arrow">→</div>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon-wrapper">
                <div className="feature-icon">💼</div>
                <div className="icon-glow"></div>
              </div>
              <h3>Portfolio Management</h3>
              <p>Track all your investments across multiple platforms with intelligent risk assessment</p>
              <div className="feature-arrow">→</div>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon-wrapper">
                <div className="feature-icon">⚡</div>
                <div className="icon-glow"></div>
              </div>
              <h3>Lightning Fast Execution</h3>
              <p>Execute trades in milliseconds with our high-frequency trading infrastructure</p>
              <div className="feature-arrow">→</div>
            </div>
          </div>
        </section>

        {/* Scroll Indicator */}
        <div className="scroll-indicator">
          <div className="scroll-line"></div>
          <span>Explore Features</span>
        </div>
      </div>
    </div>
  );
}

export default Initial;