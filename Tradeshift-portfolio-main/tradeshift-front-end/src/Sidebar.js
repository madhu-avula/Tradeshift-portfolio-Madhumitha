


import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import "./sidebar.css";

function Sidebar() {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(true); // sidebar toggle state

  const menuItems = [
    { path: "/dashboard", icon: "📊", label: "Dashboard" },
    { path: "/dashboard/portfolio", icon: "💼", label: "Portfolio" },
    { path: "/dashboard/market", icon: "📈", label: "Market Data" },
    { path: "/dashboard/trade", icon: "⚡", label: "Trade" },
    { path: "/dashboard/transactions", icon: "📋", label: "Transactions" },
    // { path: "/dashboard/analytics", icon: "🔍", label: "Analytics" },
     { path: "/dashboard/live-chart", icon: "📊", label: "Live Charts" }
   
  ];

  return (
    <div className={`sidebar ${isOpen ? "open" : "closed"}`}>
      <div className="sidebar-header">
        <h3>TradeShift</h3>
        {/* Hamburger toggle button */}
        <button
          className="toggle-btn"
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? "Collapse sidebar" : "Expand sidebar"}
        >
          <span className="hamburger-line"></span>
          <span className="hamburger-line"></span>
          <span className="hamburger-line"></span>
        </button>
      </div>

      {isOpen && (
        <nav className="sidebar-nav">
          <ul>
            {menuItems.map((item) => (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={location.pathname === item.path ? "active" : ""}
                >
                  <span className="nav-icon">{item.icon}</span>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}

export default Sidebar;