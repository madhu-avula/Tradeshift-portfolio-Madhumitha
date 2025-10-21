import React from "react";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

function Layout({ children, logout }) {
  return (
    <div style={{ display: "flex", height: "100vh" }}>
      <Sidebar />
      <div style={{ flex: 1 }}>
        <Navbar logout={logout} />
        <div style={{ padding: "20px" }}>{children}</div>
      </div>
    </div>
  );
}

export default Layout;
