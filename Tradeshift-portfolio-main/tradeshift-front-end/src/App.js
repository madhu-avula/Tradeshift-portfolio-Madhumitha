

import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Initial from "./Initial";
import Login from "./Login";
import Register from "./Register";
import Dashboard from "./Dashboard";
import Portfolio from "./Portfolio";
import MarketData from "./MarketData";
import Trade from "./Trade";
import Sell from "./Sell";
import Transactions from "./Transactions";
import Analytics from "./Analytics";
import Layout from "./Layout";
import LiveChart from "./LiveChart";

function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [userData, setUserData] = useState(null);

  const logoutFunction = () => { 
    localStorage.removeItem("token"); 
    setToken(null); 
    setUserData(null);
    window.location.href = "/"; 
  };

  return (
    <Router>
      <Routes>
        {/* Initial */}
        <Route path="/" element={<Initial goLogin={() => (window.location.href = "/login")} goRegister={() => (window.location.href = "/register")} />} />

        {/* Login/Register */}
        <Route path="/login" element={<Login goHome={() => (window.location.href = "/dashboard")} setToken={setToken} />} />
        <Route path="/register" element={<Register goHome={() => (window.location.href = "/login")} />} />

        {/* Protected Routes with Layout */}
        <Route
          path="/dashboard/*"
          element={
            token ? (
              <Layout logout={logoutFunction} userData={userData}>
                <Routes>
                  {/* Dashboard fetches userData and updates the state */}
                  <Route 
                    index 
                    element={<Dashboard token={token} logout={logoutFunction} setUserData={setUserData} />} 
                  />
                  <Route path="portfolio" element={<Portfolio />} />
                  <Route path="market" element={<MarketData />} />
                  
                  {/* Trade Routes */}
                  <Route path="trade" element={<Navigate to="/dashboard/trade/buy" replace />} />
                  <Route 
                    path="trade/buy" 
                    element={
                      <Trade 
                        token={token} 
                        userId={userData ? userData.id : null} 
                        portfolios={userData ? userData.portfolios : []} 
                      />
                    } 
                  />
                  <Route 
                    path="trade/sell" 
                    element={
                      <Sell 
                        token={token} 
                        userId={userData ? userData.id : null} 
                        portfolios={userData ? userData.portfolios : []} 
                      />
                    } 
                  />
                  
                  <Route path="transactions" element={<Transactions />} />
                  <Route path="analytics" element={<Analytics />} />
                  <Route path="live-chart" element={<LiveChart />} />
                </Routes>
              </Layout>
            ) : (
              <Navigate to="/login" />
            )
          }
        />

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;