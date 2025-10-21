



import React, { useEffect, useState } from "react";
import "./Portfolio.css";

function Portfolio() {
  const [portfolioData, setPortfolioData] = useState([]);
  const [livePrices, setLivePrices] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Fetch portfolio data from backend
  useEffect(() => {
    const fetchPortfolioData = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        setError("Not authenticated. Please log in.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const res = await fetch("http://localhost:8080/api/auth/dashboard/portfolio", {
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        });

        if (!res.ok) {
          if (res.status === 403 || res.status === 401) {
            setError("Unauthorized. Please log in again.");
          } else {
            setError(`Server responded with status: ${res.status}`);
          }
          setPortfolioData([]);
          return;
        }

        const data = await res.json();
        setPortfolioData(data);
        await fetchLivePrices(data);

      } catch (err) {
        console.error("Error fetching portfolio:", err);
        setError("Failed to load portfolio data. Please try again later.");
        setPortfolioData([]);
      } finally {
        setLoading(false);
        setLastUpdated(new Date());
      }
    };

    fetchPortfolioData();
  }, []);

  // Fetch live prices using Finnhub API
  const fetchLivePrices = async (portfolioData) => {
    const FINNHUB_API_KEY = process.env.REACT_APP_FINNHUB_API_KEY;
    if (!FINNHUB_API_KEY) {
      setError("API configuration missing - cannot fetch live prices");
      return;
    }

    try {
      setIsRefreshing(true);
      const pricePromises = portfolioData.map(async (item) => {
        try {
          const response = await fetch(
            `https://finnhub.io/api/v1/quote?symbol=${item.symbol}&token=${FINNHUB_API_KEY}`
          );
          if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
          const data = await response.json();
          if (data && data.c !== undefined && data.c !== 0) {
            return {
              symbol: item.symbol,
              currentPrice: data.c,
              change: data.c - data.pc,
              changePercent: data.pc !== 0 ? ((data.c - data.pc) / data.pc) * 100 : 0,
              high: data.h,
              low: data.l,
              open: data.o,
              timestamp: new Date().toISOString()
            };
          } else throw new Error("Invalid data received");
        } catch (error) {
          console.error(`Error fetching price for ${item.symbol}:`, error);
          return null;
        }
      });

      const prices = await Promise.all(pricePromises);
      const priceMap = {};
      let failedFetches = 0;

      prices.forEach(price => {
        if (price) priceMap[price.symbol] = price;
        else failedFetches++;
      });

      setLivePrices(priceMap);
      if (failedFetches > 0) setError(`Failed to load prices for ${failedFetches} stocks.`);

    } catch (error) {
      console.error("Error fetching live prices:", error);
      setError("Unable to load real-time market data");
    } finally {
      setIsRefreshing(false);
      setLastUpdated(new Date());
    }
  };

  // Calculation helpers
  const calculateMarketValue = (quantity, currentPrice) => quantity * currentPrice;
  const calculateGainLoss = (quantity, avgPrice, currentPrice) => calculateMarketValue(quantity, currentPrice) - (quantity * avgPrice);
  const calculateGainLossPercent = (quantity, avgPrice, currentPrice) => {
    const costBasis = quantity * avgPrice;
    const gainLoss = calculateGainLoss(quantity, avgPrice, currentPrice);
    return costBasis !== 0 ? (gainLoss / costBasis) * 100 : 0;
  };

  const portfolioTotals = portfolioData.reduce(
    (totals, item) => {
      const currentPriceData = livePrices[item.symbol];
      if (!currentPriceData) return totals;

      const currentPrice = currentPriceData.currentPrice;
      const marketValue = calculateMarketValue(item.quantity, currentPrice);
      const costBasis = item.quantity * item.avgPrice;
      const gainLoss = marketValue - costBasis;

      return {
        totalCost: totals.totalCost + costBasis,
        totalMarketValue: totals.totalMarketValue + marketValue,
        totalGainLoss: totals.totalGainLoss + gainLoss,
        totalGainLossPercent: totals.totalCost !== 0 ? ((totals.totalGainLoss + gainLoss) / (totals.totalCost + costBasis)) * 100 : 0,
        validItems: totals.validItems + 1
      };
    },
    { totalCost: 0, totalMarketValue: 0, totalGainLoss: 0, totalGainLossPercent: 0, validItems: 0 }
  );

  const formatCurrency = (amount) => {
    if (amount === undefined || amount === null) return '$0.00';
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 }).format(amount);
  };

  // Enhanced gain/loss display component
  const GainLossDisplay = ({ gainLoss, gainLossPercent, isTotal = false }) => {
    const isGain = gainLoss >= 0;
    const isSignificantGain = gainLossPercent >= 10;
    const isSignificantLoss = gainLossPercent <= -10;
    
    return (
      <div className={`gain-loss-display ${isGain ? 'positive' : 'negative'} ${isTotal ? 'total' : ''} ${isSignificantGain ? 'significant-gain' : ''} ${isSignificantLoss ? 'significant-loss' : ''}`}>
        <div className="gain-loss-content">
          <div className="gain-loss-amount">
            {isGain ? '↑' : '↓'} {formatCurrency(gainLoss)}
          </div>
          <div className="gain-loss-percent">
            {gainLossPercent >= 0 ? '+' : ''}{gainLossPercent.toFixed(2)}%
          </div>
        </div>
        {!isTotal && (
          <div className="performance-bar">
            <div 
              className={`performance-fill ${isGain ? 'positive' : 'negative'}`}
              style={{ 
                width: `${Math.min(Math.abs(gainLossPercent), 100)}%`,
                transform: isGain ? 'scaleX(1)' : 'scaleX(-1)'
              }}
            ></div>
          </div>
        )}
      </div>
    );
  };

  if (loading) return <div className="portfolio-container"><div className="loading-state"><div className="loading-spinner-large"></div><p>Loading your portfolio...</p></div></div>;
  if (error && portfolioData.length === 0) return <div className="portfolio-container"><div className="error-state"><div className="error-icon">⚠️</div><h2>Something Went Wrong</h2><p>{error}</p><button className="retry-btn" onClick={() => window.location.reload()}>🔄 Try Again</button></div></div>;

  return (
    <div className="portfolio-container">
      {/* Header */}
      <div className="portfolio-header">
        <h1>💰 Your Investment Portfolio</h1>
        <p>Real-time portfolio tracking</p>
        <div className="header-status">
          {lastUpdated && <div className="last-updated">Last updated: {lastUpdated.toLocaleTimeString()}</div>}
          {isRefreshing && <div className="refreshing-indicator"><span className="pulse-dot"></span>Updating prices...</div>}
        </div>
      </div>

      {/* Summary Cards */}
      {portfolioTotals.validItems > 0 && (
        <div className="portfolio-summary-grid">
          <div className="summary-card total-investment">
            <div className="card-icon">💼</div>
            <div className="card-content">
              <h3>Total Investment</h3>
              <p className="card-value">{formatCurrency(portfolioTotals.totalCost)}</p>
            </div>
          </div>
          <div className="summary-card current-value">
            <div className="card-icon">📈</div>
            <div className="card-content">
              <h3>Current Value</h3>
              <p className="card-value">{formatCurrency(portfolioTotals.totalMarketValue)}</p>
            </div>
          </div>
          <div className={`summary-card gain-loss ${portfolioTotals.totalGainLoss >= 0 ? 'positive' : 'negative'} ${Math.abs(portfolioTotals.totalGainLossPercent) >= 10 ? 'significant' : ''}`}>
            <div className="card-icon">
              {portfolioTotals.totalGainLoss >= 0 ? 
                (portfolioTotals.totalGainLossPercent >= 10 ? '🚀' : '📈') : 
                (portfolioTotals.totalGainLossPercent <= -10 ? '🔥' : '📉')
              }
            </div>
            <div className="card-content">
              <h3>Total Gain/Loss</h3>
              <GainLossDisplay 
                gainLoss={portfolioTotals.totalGainLoss} 
                gainLossPercent={portfolioTotals.totalGainLossPercent} 
                isTotal={true}
              />
            </div>
          </div>
        </div>
      )}

      {/* Portfolio Table */}
      <div className="portfolio-table-section">
        <div className="section-header">
          <h2>📊 Your Holdings</h2>
          <div className="table-actions">
            <button 
              className={`action-btn refresh-btn ${isRefreshing ? 'refreshing' : ''}`} 
              onClick={() => fetchLivePrices(portfolioData)}
              disabled={isRefreshing || portfolioData.length === 0}
            >
              {isRefreshing ? '🔄 Updating...' : '🔄 Refresh Prices'}
            </button>
          </div>
        </div>
        <div className="table-container">
          <table className="portfolio-table">
            <thead>
              <tr>
                <th>Stock</th>
                <th>Quantity</th>
                <th>Avg Cost</th>
                <th>Current Price</th>
                <th>Market Value</th>
                <th>Gain/Loss</th>
                <th>Performance</th>
              </tr>
            </thead>
            <tbody>
              {portfolioData.length === 0 ? (
                <tr><td colSpan="7" className="no-data">No portfolio found</td></tr>
              ) : portfolioData.map((item) => {
                const currentPriceData = livePrices[item.symbol];
                const currentPrice = currentPriceData?.currentPrice || 0;
                const marketValue = calculateMarketValue(item.quantity, currentPrice);
                const gainLoss = calculateGainLoss(item.quantity, item.avgPrice, currentPrice);
                const gainLossPercent = calculateGainLossPercent(item.quantity, item.avgPrice, currentPrice);

                return (
                  <tr key={item.symbol} className="portfolio-row">
                    <td className="stock-cell">
                      <div className="stock-info">
                        <div className="stock-color-badge" style={{ 
                          backgroundColor: `hsl(${item.symbol.charCodeAt(0) * 50}, 70%, 50%)` 
                        }}></div>
                        <div className="stock-details">
                          <span className="stock-symbol">{item.symbol}</span>
                          <span className="stock-name">{item.companyName || 'N/A'}</span>
                        </div>
                      </div>
                    </td>
                    <td className="quantity-cell">
                      <span className="quantity">{item.quantity}</span>
                      <span className="shares">shares</span>
                    </td>
                    <td className="cost-cell">{formatCurrency(item.avgPrice)}</td>
                    <td className="price-cell">
                      {currentPriceData ? (
                        <div className="current-price-info">
                          {formatCurrency(currentPrice)}
                          <div className={`price-change ${currentPriceData.change >= 0 ? 'positive' : 'negative'}`}>
                            {currentPriceData.change >= 0 ? '↑' : '↓'} {Math.abs(currentPriceData.change).toFixed(2)}
                          </div>
                        </div>
                      ) : 'Loading...'}
                    </td>
                    <td className="value-cell">{formatCurrency(marketValue)}</td>
                    <td className="gain-loss-cell">
                      <GainLossDisplay 
                        gainLoss={gainLoss} 
                        gainLossPercent={gainLossPercent} 
                      />
                    </td>
                    <td className="performance-cell">
                      <div className="performance-bar">
                        <div 
                          className={`performance-fill ${gainLoss >= 0 ? 'positive' : 'negative'}`}
                          style={{ 
                            width: `${Math.min(Math.abs(gainLossPercent), 100)}%`,
                            transform: gainLoss >= 0 ? 'scaleX(1)' : 'scaleX(-1)'
                          }}
                        ></div>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Status info */}
      {portfolioData.length > 0 && (
        <div className="data-status">
          <p>Showing {portfolioTotals.validItems} of {portfolioData.length} stocks updated {lastUpdated && `• Last update: ${lastUpdated.toLocaleTimeString()}`}</p>
        </div>
      )}
    </div>
  );
}

export default Portfolio;