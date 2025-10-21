
import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import "./Trade.css";

function Buy({ token }) {
  const [symbol, setSymbol] = useState("");
  const [quantity, setQuantity] = useState("");
  const [price, setPrice] = useState("");
  const [message, setMessage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetchingPrice, setIsFetchingPrice] = useState(false);
  const [symbolSuggestions, setSymbolSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const navigate = useNavigate();

  const popularStocks = useMemo(() => [
    "AAPL", "GOOGL", "MSFT", "AMZN", "TSLA", "META", "NVDA", "NFLX",
    "AMD", "INTC", "IBM", "ORCL", "ADBE", "CSCO", "QCOM", "TXN",
    "JPM", "BAC", "WFC", "GS", "V", "MA", "PYPL", "AXP"
  ], []);

  // Suggestion logic
  useEffect(() => {
    if (symbol.length > 1) {
      const filtered = popularStocks.filter(stock =>
        stock.toLowerCase().includes(symbol.toLowerCase())
      );
      setSymbolSuggestions(filtered.slice(0, 8));
      setShowSuggestions(true);
    } else {
      setSymbolSuggestions([]);
      setShowSuggestions(false);
    }
  }, [symbol, popularStocks]);

  // Mock price generation (fallback only)
  const generateMockPrice = useCallback(() => {
    const basePrice = 50 + (symbol.length * 5) + Math.random() * 200;
    setPrice(basePrice.toFixed(2));
    setIsFetchingPrice(false);
  }, [symbol]);

  // REAL-TIME PRICE FETCHING
  useEffect(() => {
    const fetchRealTimePrice = async () => {
      if (!symbol || symbol.length < 2) {
        setPrice("");
        setIsFetchingPrice(false);
        return;
      }

      setIsFetchingPrice(true);
      
      try {
        const FINNHUB_API_KEY = process.env.REACT_APP_FINNHUB_API_KEY;
        
        if (!FINNHUB_API_KEY) {
          console.warn("Finnhub API key not found. Using mock data.");
          generateMockPrice();
          return;
        }

        // ACTUAL API CALL
        console.log("Fetching real-time price for:", symbol.toUpperCase());
        const response = await fetch(
          `https://finnhub.io/api/v1/quote?symbol=${symbol.toUpperCase()}&token=${FINNHUB_API_KEY}`
        );
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        console.log("Finnhub API response:", data);
        
        if (data && data.c !== undefined && data.c !== 0) {
          const currentPrice = data.c;
          setPrice(currentPrice.toFixed(2));
          setMessage(null); // Clear any previous error messages
        } else {
          throw new Error('Stock symbol not found or invalid data');
        }
      } catch (error) {
        console.error('Error fetching real-time stock price:', error);
        // Fallback to mock price if API fails
        console.log("Falling back to mock price due to API error");
        generateMockPrice();
        setMessage({ 
          type: "error", 
          text: `Real-time price unavailable for "${symbol}". Using estimated price.` 
        });
      } finally {
        setIsFetchingPrice(false);
      }
    };

    // Debounce to avoid excessive API calls
    const debounceTimer = setTimeout(() => {
      if (symbol && symbol.length >= 2) {
        fetchRealTimePrice();
      }
    }, 800);

    return () => clearTimeout(debounceTimer);
  }, [symbol, generateMockPrice]);

  const handleSuggestionClick = (s) => {
    setSymbol(s);
    setShowSuggestions(false);
  };

  // Razorpay loader
  const loadRazorpay = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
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

    try {
      const res = await loadRazorpay();
      if (!res) throw new Error("Razorpay SDK failed to load.");

      // Convert to INR for Razorpay (assuming 1 USD = 83 INR, adjust as needed)
      const usdToInrRate = 83;
      const amountInInr = (price * quantity * usdToInrRate * 100).toFixed(0);

      // Create order via backend
      const orderResponse = await fetch("http://localhost:8080/api/auth/createOrder", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ amount: amountInInr })
      });
      
      if (!orderResponse.ok) {
        throw new Error("Failed to create payment order");
      }
      
      const order = await orderResponse.json();
      if (!order.id) throw new Error("Failed to create order");

      const options = {
        key: "rzp_test_RSQ1KDDZiJBjlC", // Move this to environment variable
        amount: order.amount,
        currency: "INR",
        name: "Tradeshift",
        description: `Buy ${quantity} shares of ${symbol}`,
        order_id: order.id,
        handler: async function (response) {
          const txData = {
            symbol: symbol.toUpperCase(),
            quantity: parseFloat(quantity),
            price: parseFloat(price),
            type: "BUY",
          };
          
          const saveResponse = await fetch("http://localhost:8080/api/auth/dashboard/trade/buy", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify(txData),
          });

          if (saveResponse.ok) {
            setMessage({ 
              type: "success", 
              text: `✅ Buy order for ${quantity} shares of ${symbol.toUpperCase()} placed successfully!` 
            });
            setSymbol("");
            setQuantity("");
            setPrice("");
            setShowSuggestions(false);
          } else {
            const errorData = await saveResponse.json();
            setMessage({ 
              type: "error", 
              text: `❌ Failed to record transaction: ${errorData.message || 'Unknown error'}` 
            });
          }
        },
        prefill: {
          name: "User", // You can populate this from user data
          email: "user@example.com",
        },
        theme: { color: "#3399cc" },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
      
      rzp.on('payment.failed', function (response) {
        setMessage({ 
          type: "error", 
          text: `❌ Payment failed: ${response.error.description}` 
        });
      });

    } catch (error) {
      console.error('Payment error:', error);
      setMessage({ type: "error", text: `❌ ${error.message}` });
    } finally {
      setIsLoading(false);
    }
  };

  const totalCost = quantity && price ? (quantity * price).toFixed(2) : "0.00";

  return (
    <div className="trade-container">
      <div className="trade-header">
        <h1>Buy Stocks</h1>
        <button className="switch-btn" onClick={() => navigate("/dashboard/trade/sell")}>
          📉 Go to Sell
        </button>
      </div>

      <div className="trade-content">
        <form onSubmit={handleSubmit} className="trade-form">
          <div className="form-group">
            <label>Stock Symbol</label>
            <div className="symbol-input-container">
              <input 
                type="text"
                placeholder="Enter stock symbol (AAPL, TSLA, etc.)"
                value={symbol}
                onChange={(e) => setSymbol(e.target.value)}
                onFocus={() => symbol.length > 1 && setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                required
              />
              {showSuggestions && symbolSuggestions.length > 0 && (
                <div className="symbol-suggestions">
                  {symbolSuggestions.map((s) => (
                    <div key={s} className="suggestion-item" onClick={() => handleSuggestionClick(s)}>
                      {s}
                    </div>
                  ))}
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
            <label>Quantity</label>
            <input
              type="number"
              min="1"
              step="1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Current Market Price per Share ($)</label>
            <div className={`price-display ${!price && symbol ? "price-error" : ""}`}>
              {price ? `$${price}` : symbol ? "Symbol not found" : "Enter symbol to see price"}
            </div>
            <div className="price-note">
              {isFetchingPrice ? "Fetching latest market price from Finnhub..." : 
               price ? "Real-time market price" : 
               "Enter a valid stock symbol"}
            </div>
          </div>

          <div className="order-summary">
            <p>Symbol: <strong>{symbol || "--"}</strong></p>
            <p>Quantity: <strong>{quantity || "--"}</strong></p>
            <p>Price per Share: <strong>${price || "0.00"}</strong></p>
            <p className="total-cost">Total Investment: <strong>${totalCost}</strong></p>
          </div>

          {message && (
            <div className={`trade-message ${message.type}`}>
              {message.text}
            </div>
          )}

          <button 
            type="submit" 
            disabled={isLoading || isFetchingPrice || !price || !quantity}
            className={isLoading ? "loading" : ""}
          >
            {isLoading ? "Processing..." : `Buy with Razorpay - $${totalCost}`}
          </button>
        </form>

        <div className="popular-stocks-hint">
          <h4>💡 Popular Stock Symbols</h4>
          <div className="popular-symbols-grid">
            {popularStocks.slice(0, 12).map((s) => (
              <span key={s} className="stock-tag" onClick={() => setSymbol(s)}>{s}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Buy;