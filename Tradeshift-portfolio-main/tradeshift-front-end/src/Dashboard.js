import React, { useEffect, useState } from 'react';
import './Dashboard.css';

function Dashboard({ token, logout, setUserData }) {
  const [userData, setLocalUserData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const fetchData = async () => {
      sessionStorage.removeItem('userData');
      
      if (!token) {
        logout();
        return;
      }

      try {
        const response = await fetch("http://localhost:8080/api/auth/me", {
          method: 'GET',
          headers: { 
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        });

        if (response.ok) {
          const data = await response.json();
          console.log("Full user data:", data);
          console.log("Email:", data.email);
          sessionStorage.setItem('userData', JSON.stringify(data));
          setLocalUserData(data);
          if (setUserData) setUserData(data);
        } else {
          logout();
        }
      } catch (error) {
        console.error("Fetch error:", error);
        const cachedData = sessionStorage.getItem('userData');
        if (cachedData) {
          const data = JSON.parse(cachedData);
          setLocalUserData(data);
          if (setUserData) setUserData(data);
        }
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchData();
  }, [token, logout, setUserData]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const getGreeting = () => {
    const hour = currentTime.getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 18) return "Good Afternoon";
    return "Good Evening";
  };

  // Extract name from email - only part before numbers or @
  const extractNameFromEmail = (email) => {
    if (!email) return 'Trader';
    
    // Get the part before @
    const localPart = email.split('@')[0];
    
    // Find the first occurrence of any digit (0-9)
    const digitMatch = localPart.match(/\d/);
    
    if (digitMatch) {
      const digitIndex = digitMatch.index;
      // Return only the part before the first digit
      return localPart.substring(0, digitIndex);
    }
    
    // If no digits found, return the entire local part
    return localPart;
  };

  if (!token) {
    return (
      <div className="error-container">
        <div className="error-icon">🔒</div>
        <h3>Authentication Required</h3>
        <p>Please log in to access your dashboard</p>
      </div>
    );
  }

  if (isLoading) return (
    <div className="loading-container">
      <div className="loading-spinner"></div>
      <p>Loading your profile...</p>
    </div>
  );

  if (!userData) {
    return (
      <div className="error-container">
        <div className="error-icon">❌</div>
        <h3>Failed to Load Profile</h3>
        <p>Unable to fetch your user data</p>
        <button className="retry-btn" onClick={() => window.location.reload()}>
          Try Again
        </button>
      </div>
    );
  }

  const displayName = extractNameFromEmail(userData.email);

  return (
    <div className="dashboard-container">
      {/* Animated Background */}
      <div className="rotating-background">
        <div className="bg-shape shape-1"></div>
        <div className="bg-shape shape-2"></div>
        <div className="bg-shape shape-3"></div>
        <div className="bg-shape shape-4"></div>
      </div>

      {/* Floral Animation */}
      <div className="floral-animation">
        <div className="flower petal-1">🌸</div>
        <div className="flower petal-2">🌺</div>
        <div className="flower petal-3">🌼</div>
        <div className="flower petal-4">🌷</div>
        <div className="flower petal-5">💮</div>
        <div className="flower petal-6">🥀</div>
      </div>

      {/* Floating Particles */}
      <div className="particles">
        {[...Array(12)].map((_, i) => (
          <div key={i} className="particle" style={{
            left: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 20}s`,
            animationDuration: `${15 + Math.random() * 20}s`
          }}></div>
        ))}
      </div>

      {/* Main Content */}
      <div className="greeting-content">
        {/* Time Section */}
        <div className="time-section">
          <div className="current-time">
            {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </div>
          <div className="current-date">
            {currentTime.toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </div>
        </div>

        {/* Greeting Section */}
        <div className="greeting-section">
          <div className="username-container">
            <div className="floral-border"></div>
            <h1 className="greeting-text">
              {getGreeting()}, <span className="username">{displayName}</span>!
            </h1>
            <p className="welcome-message">Great to have you back with us today!</p>
          </div>
        </div>

        {/* Action Button */}
        <div className="action-section">
          <button className="cta-button">
            Get Started
            <span className="button-icon">✨</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;