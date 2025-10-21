

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import "./Trade1.css";

function Sell({ token }) {
  const [symbol, setSymbol] = useState("");
  const [quantity, setQuantity] = useState("");
  const [price, setPrice] = useState("");
  const [message, setMessage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetchingPrice, setIsFetchingPrice] = useState(false);
  const [symbolSuggestions, setSymbolSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [userPortfolio, setUserPortfolio] = useState([]);
  const [isLoadingPortfolio, setIsLoadingPortfolio] = useState(false);
  const [availableQuantity, setAvailableQuantity] = useState(0);

  const navigate = useNavigate();

  // Popular stocks for suggestions
  const popularStocks = useMemo(() => [
    'AAPL', 'GOOGL', 'MSFT', 'AMZN', 'TSLA', 'META', 'NVDA', 'NFLX',
    'AMD', 'INTC', 'IBM', 'ORCL', 'ADBE', 'CSCO', 'QCOM', 'TXN',
    'JPM', 'BAC', 'WFC', 'GS', 'V', 'MA', 'PYPL', 'AXP',
    'JNJ', 'PFE', 'MRK', 'ABT', 'UNH', 'LLY', 'TMO', 'ABBV',
    'XOM', 'CVX', 'COP', 'SLB', 'EOG', 'MPC', 'PSX', 'VLO',
    'WMT', 'TGT', 'COST', 'HD', 'LOW', 'NKE', 'MCD', 'SBUX',
    'DIS', 'NFLX', 'CMCSA', 'T', 'VZ', 'TMUS', 'CHTR'
  ], []);

  // Fetch user's portfolio
  useEffect(() => {
    const fetchUserPortfolio = async () => {
      setIsLoadingPortfolio(true);
      try {
        const response = await fetch("http://localhost:8080/api/auth/dashboard/portfolio", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          }
        });

        if (response.ok) {
          const portfolioData = await response.json();
          setUserPortfolio(portfolioData);
        } else {
          console.error("Failed to fetch portfolio");
        }
      } catch (error) {
        console.error("Error fetching portfolio:", error);
      } finally {
        setIsLoadingPortfolio(false);
      }
    };

    if (token) {
      fetchUserPortfolio();
    }
  }, [token]);

  // Get stocks that user actually owns for suggestions
  const ownedStocks = useMemo(() => 
    userPortfolio.filter(stock => stock.quantity > 0),
    [userPortfolio]
  );

  // Combine owned stocks and popular stocks, prioritizing owned stocks
  const allSuggestions = useMemo(() => [
    ...ownedStocks.map(stock => stock.symbol),
    ...popularStocks.filter(stock => !ownedStocks.some(owned => owned.symbol === stock))
  ], [ownedStocks, popularStocks]);

  // Fetch symbol suggestions
  useEffect(() => {
    if (symbol.length > 1) {
      const filtered = allSuggestions.filter(stock =>
        stock.toLowerCase().includes(symbol.toLowerCase())
      );
      setSymbolSuggestions(filtered.slice(0, 8));
      setShowSuggestions(true);
    } else {
      setSymbolSuggestions([]);
      setShowSuggestions(false);
    }
  }, [symbol, allSuggestions]);

  // Update available quantity when symbol changes
  useEffect(() => {
    if (symbol) {
      const ownedStock = ownedStocks.find(stock => 
        stock.symbol.toUpperCase() === symbol.toUpperCase()
      );
      if (ownedStock) {
        setAvailableQuantity(ownedStock.quantity);
      } else {
        setAvailableQuantity(0);
      }
    } else {
      setAvailableQuantity(0);
    }
  }, [symbol, ownedStocks]);

  // Generate mock price function with useCallback
  const generateMockPrice = useCallback(() => {
    const basePrice = 50 + (symbol.length * 5) + Math.random() * 200;
    setPrice(basePrice.toFixed(2));
  }, [symbol]);

  // Fetch real-time price when symbol changes
  useEffect(() => {
    const fetchRealTimePrice = async () => {
      if (!symbol || symbol.length < 2) {
        setPrice("");
        return;
      }

      setIsFetchingPrice(true);
      
      try {
        const FINNHUB_API_KEY = process.env.REACT_APP_FINNHUB_API_KEY;
        
        if (!FINNHUB_API_KEY) {
          generateMockPrice();
          return;
        }

        const response = await fetch(
          `https://finnhub.io/api/v1/quote?symbol=${symbol.toUpperCase()}&token=${FINNHUB_API_KEY}`
        );
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data && data.c !== undefined && data.c !== 0) {
          const currentPrice = data.c;
          setPrice(currentPrice.toFixed(2));
        } else {
          throw new Error('Stock symbol not found or invalid');
        }
      } catch (error) {
        console.error('Error fetching stock price:', error);
        setMessage({ 
          type: "error", 
          text: `Unable to fetch price for "${symbol}". Please check the symbol and try again.` 
        });
        setPrice("");
      } finally {
        setIsFetchingPrice(false);
      }
    };

    const debounceTimer = setTimeout(() => {
      if (symbol && symbol.length >= 2) {
        fetchRealTimePrice();
      }
    }, 800);

    return () => clearTimeout(debounceTimer);
  }, [symbol, generateMockPrice]);

  const handleSuggestionClick = (suggestedSymbol) => {
    setSymbol(suggestedSymbol);
    setShowSuggestions(false);
  };

  const handleQuantityChange = (e) => {
    const newQuantity = e.target.value;
    if (newQuantity === "" || (parseInt(newQuantity) > 0 && parseInt(newQuantity) <= availableQuantity)) {
      setQuantity(newQuantity);
    }
  };

  const handleMaxQuantity = () => {
    setQuantity(availableQuantity.toString());
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);
    setIsLoading(true);

    if (!symbol || !quantity || !price) {
      setMessage({ type: "error", text: "Please fill all fields before submitting." });
      setIsLoading(false);
      return;
    }

    if (quantity <= 0) {
      setMessage({ type: "error", text: "Quantity must be greater than 0." });
      setIsLoading(false);
      return;
    }

    if (parseInt(quantity) > availableQuantity) {
      setMessage({ type: "error", text: `You only have ${availableQuantity} shares available to sell.` });
      setIsLoading(false);
      return;
    }

    const transactionData = {
      symbol: symbol.toUpperCase(),
      quantity: parseFloat(quantity),
      price: parseFloat(price),
      type: "SELL"
    };

    try {
      const response = await fetch("http://localhost:8080/api/auth/dashboard/trade/sell", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(transactionData)
      });

      if (response.ok) {
        // Remove unused variable assignment
        await response.json();
        setMessage({ 
          type: "success", 
          text: `Sell order for ${quantity} shares of ${symbol.toUpperCase()} executed successfully!` 
        });
        setSymbol(""); 
        setQuantity(""); 
        setPrice("");
        setShowSuggestions(false);
        
        // Refresh portfolio after successful sell
        setTimeout(() => {
          fetchUserPortfolio();
        }, 1000);
      } else {
        let errorMessage = `Failed to place sell order. Status: ${response.status}.`;
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorMessage;
        } catch {}
        setMessage({ type: "error", text: errorMessage });
      }
    } catch (error) {
      setMessage({ type: "error", text: "Network error. Check your server connection." });
    } finally { 
      setIsLoading(false); 
    }
  };

  const totalProceeds = quantity && price ? (quantity * price).toFixed(2) : "0.00";

  // Refresh portfolio function
  const fetchUserPortfolio = useCallback(async () => {
    try {
      const response = await fetch("http://localhost:8080/api/auth/dashboard/portfolio", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        }
      });

      if (response.ok) {
        const portfolioData = await response.json();
        setUserPortfolio(portfolioData);
      }
    } catch (error) {
      console.error("Error refreshing portfolio:", error);
    }
  }, [token]);

  return (
    <div className="trade-container">
      <div className="trade-header">
        <h1>Sell Stocks</h1>
        <button className="switch-btn" onClick={() => navigate("/dashboard/trade/buy")}>
          📈 Go to Buy
        </button>
      </div>

      <div className="trade-content">
        {/* Portfolio Summary */}
        {!isLoadingPortfolio && ownedStocks.length > 0 && (
          <div className="portfolio-summary">
            <h3>📊 Your Portfolio</h3>
            <div className="portfolio-stocks">
              {ownedStocks.slice(0, 6).map(stock => (
                <div 
                  key={stock.symbol} 
                  className={`portfolio-stock-item ${symbol === stock.symbol ? 'selected' : ''}`}
                  onClick={() => setSymbol(stock.symbol)}
                >
                  <span className="stock-symbol">{stock.symbol}</span>
                  <span className="stock-quantity">{stock.quantity} shares</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="trade-form">
          <div className="form-group">
            <label>Stock Symbol</label>
            <div className="symbol-input-container">
              <input 
                type="text" 
                placeholder="Enter stock symbol you own..." 
                value={symbol} 
                onChange={(e) => setSymbol(e.target.value)}
                onFocus={() => symbol.length > 1 && setShowSuggestions(true)}
                required 
              />
              
              {showSuggestions && symbolSuggestions.length > 0 && (
                <div className="symbol-suggestions">
                  {symbolSuggestions.map((suggestion) => {
                    const isOwned = ownedStocks.some(stock => stock.symbol === suggestion);
                    return (
                      <div
                        key={suggestion}
                        className={`suggestion-item ${isOwned ? 'owned' : ''}`}
                        onClick={() => handleSuggestionClick(suggestion)}
                      >
                        {suggestion}
                        {isOwned && <span className="owned-badge">Owned</span>}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            {symbol && (
              <div className="price-fetch-status">
                {isFetchingPrice ? "⏳ Fetching real-time price..." : price ? "✅ Real-time price loaded" : "❌ Symbol not found"}
              </div>
            )}
          </div>

          <div className="form-group">
            <label>
              Quantity to Sell 
              {availableQuantity > 0 && (
                <span className="available-quantity">
                  (Available: {availableQuantity} shares)
                </span>
              )}
            </label>
            <div className="quantity-input-container">
              <input 
                type="number" 
                min="1" 
                max={availableQuantity}
                step="1"
                value={quantity} 
                onChange={handleQuantityChange}
                placeholder={`Max: ${availableQuantity}`}
                required 
                disabled={availableQuantity === 0}
              />
              {availableQuantity > 0 && (
                <button 
                  type="button" 
                  className="max-quantity-btn"
                  onClick={handleMaxQuantity}
                >
                  MAX
                </button>
              )}
            </div>
            {availableQuantity > 0 && (
              <div className="quantity-options">
                <div className="quick-quantities">
                  {[1, 5, 10, 25, 50].map(num => 
                    num <= availableQuantity && (
                      <button
                        key={num}
                        type="button"
                        className="quick-quantity-btn"
                        onClick={() => setQuantity(num.toString())}
                      >
                        {num}
                      </button>
                    )
                  )}
                  {availableQuantity > 10 && availableQuantity !== 25 && availableQuantity !== 50 && (
                    <button
                      type="button"
                      className="quick-quantity-btn"
                      onClick={() => setQuantity(Math.floor(availableQuantity / 2).toString())}
                    >
                      HALF
                    </button>
                  )}
                </div>
              </div>
            )}
            {availableQuantity === 0 && symbol && (
              <div className="error-message">
                ❌ You don't own any shares of {symbol}
              </div>
            )}
          </div>

          <div className="form-group">
            <label>Current Market Price per Share ($)</label>
            <div className={`price-display ${!price && symbol ? 'price-error' : ''}`}>
              {price ? `$${price}` : symbol ? "Symbol not found or invalid" : "Enter symbol to see current price"}
            </div>
            <div className="price-note">
              {isFetchingPrice ? "Fetching latest market price..." : 
               price ? "Real-time market price" : 
               "Enter a valid stock symbol"}
            </div>
          </div>

          <div className="order-summary sell-summary">
            <p>Symbol: <strong>{symbol || "--"}</strong></p>
            <p>Quantity Selling: <strong>{quantity || "--"}</strong></p>
            <p>Available Shares: <strong>{availableQuantity}</strong></p>
            <p>Current Price: <strong>${price || "0.00"}</strong></p>
            <p className="total-proceeds">Total Proceeds: <strong>${totalProceeds}</strong></p>
          </div>

          {message && (
            <div className={`trade-message ${message.type}`}>
              {message.type === "success" ? "✅" : "❌"} {message.text}
            </div>
          )}

          <button 
            type="submit" 
            disabled={isLoading || isFetchingPrice || !price || !quantity || parseInt(quantity) > availableQuantity}
            className={isLoading ? "loading" : ""}
          >
            {isLoading ? "Placing Order..." : "Place Sell Order"}
          </button>
        </form>

        <div className="popular-stocks-hint">
          <h4>💡 Your Stocks & Popular Symbols</h4>
          <div className="popular-symbols-grid">
            {allSuggestions.slice(0, 12).map(stock => {
              const isOwned = ownedStocks.some(owned => owned.symbol === stock);
              return (
                <span 
                  key={stock} 
                  className={`stock-tag ${isOwned ? 'owned-stock' : ''}`}
                  onClick={() => setSymbol(stock)}
                >
                  {stock}
                  {isOwned && <span className="owned-dot">●</span>}
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Sell;