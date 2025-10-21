import React from "react";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import "./Layout.css";

function Layout({ children, logout, userData }) {
  return (
    <div className="layout-container">
      <Sidebar />
      <div className="main-content">
        <Navbar logout={logout} userData={userData} />
        <div className="content-area">{children}</div>
      </div>
    </div>
  );
}

export default Layout;