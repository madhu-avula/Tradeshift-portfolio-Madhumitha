

import React from "react";
import "./Navbar.css";

function Navbar({ logout, userData }) {
  // Get first letter of email or username for the avatar
  const getInitial = () => {
    if (userData?.email) {
      return userData.email.charAt(0).toUpperCase();
    }
    if (userData?.username) {
      return userData.username.charAt(0).toUpperCase();
    }
    return null; // Return null for no user
  };

  const initial = getInitial();
  const isLoggedIn = !!userData;

  return (
    <div className="navbar">
      <div></div> {/* Spacer */}
      
      <div className="navbar-user">
        <div className="user-info">
          <div className={`user-avatar ${!isLoggedIn ? 'no-user' : ''}`}>
            {isLoggedIn ? initial : ''}
          </div>
        </div>
        <button className="logout-btn" onClick={logout}>
          Logout
        </button>
      </div>
    </div>
  );
}

export default Navbar;