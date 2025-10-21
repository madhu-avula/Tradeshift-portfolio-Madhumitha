import React, { useEffect, useState } from "react";
import "./Transactions.css";

function Transactions() {
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem("token"); // ✅ get token from storage

    fetch("http://localhost:8080/api/auth/dashboard/transaction", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`, // ✅ send token to avoid 401
      },
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch transactions");
        return res.json();
      })
      .then((data) => {
        // Map backend data to frontend-friendly structure
        const mappedData = data.map((t) => ({
          id: t.id,
          date: new Date(t.date).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "2-digit",
          }),
          symbol: t.symbol,
          type: t.type,
          quantity: t.quantity,
          price: t.price,
          total: t.price * t.quantity,
          status: t.status || "Completed",
        }));
        setTransactions(mappedData);
      })
      .catch((err) => console.error(err));
  }, []);

  return (
    <div className="transactions-container">
      <div className="transactions-header">
        <h1>Transaction History</h1>
        <div className="header-stats">
          <div className="stat">
            <span className="stat-value">{transactions.length}</span>
            <span className="stat-label">Total Transactions</span>
          </div>
          <div className="stat">
            <span className="stat-value">
              ${transactions.reduce((sum, t) => sum + t.total, 0).toLocaleString()}
            </span>
            <span className="stat-label">Total Volume</span>
          </div>
        </div>
      </div>

      <div className="transactions-table-container">
        <table className="transactions-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Symbol</th>
              <th>Type</th>
              <th>Quantity</th>
              <th>Price</th>
              <th>Total</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((transaction) => (
              <tr key={transaction.id}>
                <td>
                  <div className="transaction-date">
                    <span className="date-icon">📅</span>
                    {transaction.date}
                  </div>
                </td>
                <td>
                  <div className="stock-info">
                    <span className="symbol">{transaction.symbol}</span>
                  </div>
                </td>
                <td>
                  <span className={`transaction-type ${transaction.type.toLowerCase()}`}>
                    {transaction.type}
                  </span>
                </td>
                <td>{transaction.quantity}</td>
                <td>${transaction.price.toLocaleString()}</td>
                <td>${transaction.total.toLocaleString()}</td>
                <td>
                  <span className="status completed">{transaction.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="transactions-footer">
        <button className="export-btn">
          <span className="btn-icon">📊</span>
          Export to CSV
        </button>
      </div>
    </div>
  );
}

export default Transactions;
