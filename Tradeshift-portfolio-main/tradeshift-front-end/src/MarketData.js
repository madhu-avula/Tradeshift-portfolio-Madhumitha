import React, { useState, useEffect, useRef, useCallback } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts";
import "./MarketData.css";

function MarketData() {
  const [searchTerm, setSearchTerm] = useState("");
  const [marketData, setMarketData] = useState([]);
  const [companyNews, setCompanyNews] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("stocks");
  const [selectedStock, setSelectedStock] = useState("AAPL");
  const [chartData, setChartData] = useState([]);
  const [priceInfo, setPriceInfo] = useState({});
  const [timeFrame, setTimeFrame] = useState("1D");
  const [chartType, setChartType] = useState("line");
  const [realTimeUpdates, setRealTimeUpdates] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [error, setError] = useState(null);

  // API Configuration
  const FINNHUB_API_KEY = process.env.REACT_APP_FINNHUB_API_KEY;
  const FINNHUB_BASE_URL = 'https://finnhub.io/api/v1';

  // Popular stocks list
  const popularStocks = [
    { symbol: "AAPL", name: "Apple Inc.", sector: "Technology", color: "#A3BFFA" },
    { symbol: "GOOGL", name: "Alphabet Inc.", sector: "Technology", color: "#FEB2B2" },
    { symbol: "MSFT", name: "Microsoft Corp.", sector: "Technology", color: "#E9D8FD" },
    { symbol: "AMZN", name: "Amazon.com Inc.", sector: "E-commerce", color: "#FBD38D" },
    { symbol: "TSLA", name: "Tesla Inc.", sector: "Automotive", color: "#9AE6B4" },
    { symbol: "META", name: "Meta Platforms", sector: "Technology", color: "#81E6D9" },
    { symbol: "NVDA", name: "NVIDIA Corp.", sector: "Technology", color: "#FC8181" },
    { symbol: "JPM", name: "JPMorgan Chase", sector: "Finance", color: "#68D391" }
  ];

  const timeFrames = [
    { value: "1D", label: "1 Day" },
    { value: "1W", label: "1 Week" },
    { value: "1M", label: "1 Month" },
    { value: "3M", label: "3 Months" }
  ];

  const chartTypes = [
    { value: "line", label: "Line", icon: "📈" },
    { value: "area", label: "Area", icon: "🟦" }
  ];

  // Enhanced company news and product releases
  const mockCompanyNews = [
    {
      id: 1,
      title: "Apple Unveils New AI-Powered iPhone Features",
      company: "AAPL",
      summary: "Apple announces groundbreaking AI capabilities in latest iOS update, including real-time translation and advanced photo editing.",
      timestamp: "2 hours ago",
      type: "product-release",
      impact: "positive"
    },
    {
      id: 2,
      title: "Tesla Reports Record Quarterly Deliveries",
      company: "TSLA",
      summary: "Electric vehicle maker exceeds delivery expectations with 500,000 vehicles delivered this quarter.",
      timestamp: "4 hours ago",
      type: "earnings",
      impact: "positive"
    },
    {
      id: 3,
      title: "Microsoft Cloud Revenue Exceeds Expectations",
      company: "MSFT",
      summary: "Strong cloud performance drives Microsoft earnings beat, with Azure growing 28% year-over-year.",
      timestamp: "6 hours ago",
      type: "earnings",
      impact: "positive"
    }
  ];

  // Fetch real-time stock data from Finnhub API
  const fetchRealTimeData = useCallback(async () => {
    if (!FINNHUB_API_KEY) {
      setError("Finnhub API key not configured. Using demo data.");
      generateDemoData();
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      const promises = popularStocks.map(async (stock) => {
        try {
          const response = await fetch(
            `${FINNHUB_BASE_URL}/quote?symbol=${stock.symbol}&token=${FINNHUB_API_KEY}`
          );
          
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
          
          const data = await response.json();
          
          if (data && data.c !== undefined && data.c !== 0) {
            const currentPrice = data.c;
            const previousClose = data.pc;
            const change = currentPrice - previousClose;
            const changePercent = previousClose !== 0 ? (change / previousClose) * 100 : 0;

            return {
              ...stock,
              price: currentPrice,
              change: change,
              changePercent: changePercent,
              high: data.h,
              low: data.l,
              open: data.o,
              previousClose: previousClose,
              volume: formatVolume(data.v)
            };
          } else {
            throw new Error('Invalid data received from API');
          }
        } catch (error) {
          console.error(`Error fetching data for ${stock.symbol}:`, error);
          // Return demo data if API fails
          return generateDemoStockData(stock);
        }
      });

      const results = await Promise.all(promises);
      setMarketData(results);
      setLastUpdate(new Date());
      
      // Update chart data for selected stock
      const selectedStockData = results.find(stock => stock.symbol === selectedStock);
      if (selectedStockData) {
        setPriceInfo({
          current: selectedStockData.price,
          change: selectedStockData.change,
          changePercent: selectedStockData.changePercent
        });
        generateChartData(selectedStockData.price, selectedStockData.previousClose);
      }
      
    } catch (error) {
      console.error("Error fetching real-time data:", error);
      setError("Failed to fetch real-time data. Using demo data.");
      generateDemoData();
    } finally {
      setIsLoading(false);
    }
  }, [FINNHUB_API_KEY, selectedStock]);

  // Generate demo data as fallback
  const generateDemoData = useCallback(() => {
    const demoData = popularStocks.map(stock => generateDemoStockData(stock));
    setMarketData(demoData);
    
    const selectedStockData = demoData.find(stock => stock.symbol === selectedStock);
    if (selectedStockData) {
      setPriceInfo({
        current: selectedStockData.price,
        change: selectedStockData.change,
        changePercent: selectedStockData.changePercent
      });
      generateChartData(selectedStockData.price, selectedStockData.previousClose);
    }
  }, [selectedStock]);

  const generateDemoStockData = (stock) => {
    // More realistic demo prices based on actual market ranges
    const priceRanges = {
      'AAPL': { min: 150, max: 200 },
      'GOOGL': { min: 2500, max: 3000 },
      'MSFT': { min: 300, max: 400 },
      'AMZN': { min: 120, max: 180 },
      'TSLA': { min: 150, max: 300 },
      'META': { min: 300, max: 500 },
      'NVDA': { min: 400, max: 1000 },
      'JPM': { min: 150, max: 200 }
    };
    
    const range = priceRanges[stock.symbol] || { min: 100, max: 200 };
    const basePrice = range.min + Math.random() * (range.max - range.min);
    const change = (Math.random() - 0.5) * 10;
    const changePercent = (change / basePrice) * 100;

    return {
      ...stock,
      price: parseFloat(basePrice.toFixed(2)),
      change: parseFloat(change.toFixed(2)),
      changePercent: parseFloat(changePercent.toFixed(2)),
      high: parseFloat((basePrice + Math.random() * 5).toFixed(2)),
      low: parseFloat((basePrice - Math.random() * 5).toFixed(2)),
      open: parseFloat((basePrice - change).toFixed(2)),
      previousClose: parseFloat((basePrice - change).toFixed(2)),
      volume: formatVolume(Math.floor(Math.random() * 10000000))
    };
  };

  const formatVolume = (volume) => {
    if (volume >= 1000000) {
      return `${(volume / 1000000).toFixed(1)}M`;
    } else if (volume >= 1000) {
      return `${(volume / 1000).toFixed(1)}K`;
    }
    return volume.toString();
  };

  // Generate chart data
  const generateChartData = useCallback((currentPrice, previousClose) => {
    const dataPoints = timeFrame === "1D" ? 24 : timeFrame === "1W" ? 7 : timeFrame === "1M" ? 30 : 90;
    const newData = [];
    const volatility = 0.02;

    let simulatedPrice = previousClose;

    for (let i = 0; i < dataPoints; i++) {
      const randomChange = (Math.random() - 0.5) * volatility * currentPrice;
      simulatedPrice += randomChange;
      simulatedPrice = Math.max(simulatedPrice, currentPrice * 0.8);

      let timeLabel;
      if (timeFrame === "1D") {
        timeLabel = `${9 + Math.floor(i / 4)}:${((i % 4) * 15).toString().padStart(2, '0')}`;
      } else if (timeFrame === "1W") {
        const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
        timeLabel = days[i % 7];
      } else {
        timeLabel = `Day ${i + 1}`;
      }

      newData.push({
        time: timeLabel,
        price: Number(simulatedPrice.toFixed(2)),
        volume: Math.floor(Math.random() * 1000000)
      });
    }

    if (newData.length > 0) {
      newData[newData.length - 1].price = currentPrice;
    }

    setChartData(newData);
  }, [timeFrame]);

  // Initial data load
  useEffect(() => {
    const loadData = async () => {
      await fetchRealTimeData();
      setCompanyNews(mockCompanyNews);
    };

    loadData();
  }, [fetchRealTimeData]);

  // Real-time updates
  useEffect(() => {
    if (!realTimeUpdates) return;

    const interval = setInterval(() => {
      fetchRealTimeData();
    }, 30000); // Update every 30 seconds

    return () => clearInterval(interval);
  }, [realTimeUpdates, fetchRealTimeData]);

  // Update chart when timeframe changes
  useEffect(() => {
    const selectedStockData = marketData.find(stock => stock.symbol === selectedStock);
    if (selectedStockData) {
      generateChartData(selectedStockData.price, selectedStockData.previousClose);
    }
  }, [timeFrame, selectedStock, marketData, generateChartData]);

  const filteredData = marketData.filter(stock =>
    stock.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
    stock.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    stock.sector.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredNews = companyNews.filter(news =>
    news.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    news.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
    news.summary.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getNewsIcon = (type) => {
    switch (type) {
      case 'product-release': return '🚀';
      case 'earnings': return '💰';
      case 'regulatory': return '⚖️';
      case 'innovation': return '💡';
      default: return '📰';
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  };

  const handleStockSelect = (symbol) => {
    setSelectedStock(symbol);
    setActiveTab("chart");
  };

  const renderChart = () => {
    const commonProps = {
      data: chartData,
      margin: { top: 20, right: 30, left: 20, bottom: 20 }
    };

    if (chartType === 'area') {
      return (
        <AreaChart {...commonProps}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
          <XAxis dataKey="time" stroke="#9CA3AF" />
          <YAxis 
            stroke="#9CA3AF"
            tickFormatter={(value) => `$${value.toFixed(2)}`}
          />
          <Tooltip 
            formatter={(value) => [`$${value.toFixed(2)}`, "Price"]}
            labelFormatter={(label) => `Time: ${label}`}
          />
          <Area 
            type="monotone" 
            dataKey="price" 
            stroke={priceInfo.change >= 0 ? '#10B981' : '#EF4444'} 
            fill={priceInfo.change >= 0 ? 'url(#colorGain)' : 'url(#colorLoss)'}
            fillOpacity={0.3}
            strokeWidth={2}
          />
          <defs>
            <linearGradient id="colorGain" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10B981" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
            </linearGradient>
            <linearGradient id="colorLoss" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#EF4444" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#EF4444" stopOpacity={0}/>
            </linearGradient>
          </defs>
        </AreaChart>
      );
    }

    return (
      <LineChart {...commonProps}>
        <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
        <XAxis dataKey="time" stroke="#9CA3AF" />
        <YAxis 
          stroke="#9CA3AF"
          tickFormatter={(value) => `$${value.toFixed(2)}`}
        />
        <Tooltip 
          formatter={(value) => [`$${value.toFixed(2)}`, "Price"]}
          labelFormatter={(label) => `Time: ${label}`}
        />
        <Line 
          type="monotone" 
          dataKey="price" 
          stroke={priceInfo.change >= 0 ? '#10B981' : '#EF4444'} 
          strokeWidth={3}
          dot={false}
          activeDot={{ r: 6, fill: priceInfo.change >= 0 ? '#10B981' : '#EF4444' }}
        />
      </LineChart>
    );
  };

  if (isLoading) {
    return (
      <div className="market-data-container">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading real-time market data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="market-data-container">
      <div className="market-header">
        <h1>📈 Live Market Dashboard</h1>
        <p>Real-time stock prices, market data, and company announcements</p>
        <div className="market-status">
          <span className="status-indicator open">
            {realTimeUpdates ? '🟢 Live Data' : '⏸️ Updates Paused'}
          </span>
          <span className="last-update">
            Last update: {lastUpdate.toLocaleTimeString()}
          </span>
          <button 
            className={`realtime-toggle ${realTimeUpdates ? 'active' : ''}`}
            onClick={() => setRealTimeUpdates(!realTimeUpdates)}
          >
            {realTimeUpdates ? '⏸️ Pause' : '▶️ Resume'}
          </button>
        </div>
        {error && (
          <div className="error-banner">
            ⚠️ {error}
          </div>
        )}
      </div>

      {/* Navigation Tabs */}
      <div className="navigation-tabs">
        <button 
          className={`tab-button ${activeTab === "stocks" ? "active" : ""}`}
          onClick={() => setActiveTab("stocks")}
        >
          📊 Stocks
        </button>
        <button 
          className={`tab-button ${activeTab === "chart" ? "active" : ""}`}
          onClick={() => setActiveTab("chart")}
        >
          📈 Live Chart
        </button>
        <button 
          className={`tab-button ${activeTab === "news" ? "active" : ""}`}
          onClick={() => setActiveTab("news")}
        >
          📰 News & Releases
        </button>
      </div>

      <div className="search-section">
        <div className="search-box">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search stocks, news, or companies..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
      </div>

      {/* Stocks Tab Content */}
      {activeTab === "stocks" && (
        <div className="market-section">
          <div className="section-header">
            <h2>📈 Real-Time Stock Prices</h2>
            {realTimeUpdates && (
              <div className="real-time-indicator">
                <span className="pulse"></span>
                Live prices updating every 30 seconds
              </div>
            )}
          </div>
          <div className="market-cards">
            {filteredData.map((stock, index) => (
              <div key={index} className="stock-card" onClick={() => handleStockSelect(stock.symbol)}>
                <div className="stock-header">
                  <div className="stock-info">
                    <span className="stock-symbol">{stock.symbol}</span>
                    <span className="stock-name">{stock.name}</span>
                    <span className="stock-sector">{stock.sector}</span>
                  </div>
                  <div className={`price-change ${stock.change >= 0 ? 'positive' : 'negative'}`}>
                    {stock.change >= 0 ? '↗' : '↘'} {Math.abs(stock.change).toFixed(2)} ({Math.abs(stock.changePercent).toFixed(2)}%)
                  </div>
                </div>
                
                <div className="stock-price">{formatPrice(stock.price)}</div>
                
                <div className="stock-footer">
                  <span className="volume">Volume: {stock.volume}</span>
                  <button className="view-chart-btn">View Chart →</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Chart Tab Content */}
      {activeTab === "chart" && (
        <div className="market-section">
          <div className="chart-header-controls">
            <h2>📈 {selectedStock} Live Price Chart</h2>
            <div className="chart-controls">
              <div className="timeframe-selector">
                {timeFrames.map(tf => (
                  <button
                    key={tf.value}
                    className={`timeframe-btn ${timeFrame === tf.value ? 'active' : ''}`}
                    onClick={() => setTimeFrame(tf.value)}
                  >
                    {tf.label}
                  </button>
                ))}
              </div>
              <div className="chart-type-selector">
                {chartTypes.map(type => (
                  <button
                    key={type.value}
                    className={`chart-type-btn ${chartType === type.value ? 'active' : ''}`}
                    onClick={() => setChartType(type.value)}
                  >
                    <span className="chart-icon">{type.icon}</span>
                    {type.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
          
          <div className="chart-container">
            <div className="price-display">
              <div className="current-price">
                {priceInfo.current ? formatPrice(priceInfo.current) : 'Loading...'}
                {priceInfo.change !== undefined && (
                  <span className={`price-change-indicator ${priceInfo.change >= 0 ? 'positive' : 'negative'}`}>
                    {priceInfo.change >= 0 ? '↗' : '↘'} {Math.abs(priceInfo.change).toFixed(2)} ({Math.abs(priceInfo.changePercent).toFixed(2)}%)
                  </span>
                )}
              </div>
            </div>
            <ResponsiveContainer width="100%" height={400}>
              {renderChart()}
            </ResponsiveContainer>
          </div>

          <div className="quick-stocks">
            <h3>Quick Select</h3>
            <div className="stock-badges">
              {popularStocks.map(stock => (
                <button
                  key={stock.symbol}
                  className={`stock-badge ${selectedStock === stock.symbol ? 'active' : ''}`}
                  onClick={() => handleStockSelect(stock.symbol)}
                  style={{ borderLeftColor: stock.color }}
                >
                  {stock.symbol}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* News Tab Content */}
      {activeTab === "news" && (
        <div className="market-section">
          <h2>📰 Latest Company News & Releases</h2>
          <div className="news-cards">
            {filteredNews.map((news) => (
              <div key={news.id} className="news-card">
                <div className="news-header">
                  <span className="news-icon">{getNewsIcon(news.type)}</span>
                  <div className="news-title-section">
                    <h3 className="news-title">{news.title}</h3>
                    <div className="news-meta">
                      <span className="news-company">{news.company}</span>
                      <span className="news-timestamp">{news.timestamp}</span>
                      <span className={`news-type ${news.type}`}>{news.type}</span>
                    </div>
                  </div>
                  <span className={`impact-indicator ${news.impact}`}>
                    {news.impact === 'positive' ? '📈' : news.impact === 'negative' ? '📉' : '➡️'}
                  </span>
                </div>
                <p className="news-summary">{news.summary}</p>
                <div className="news-footer">
                  <button className="read-more-btn">Read Full Story</button>
                  <span className="news-source">Market News</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Market Summary */}
      <div className="market-summary">
        <h3>📊 Market Summary</h3>
        <div className="summary-cards">
          <div className="summary-card">
            <span className="summary-label">Gainers</span>
            <span className="summary-value positive">+{marketData.filter(stock => stock.change > 0).length}</span>
          </div>
          <div className="summary-card">
            <span className="summary-label">Losers</span>
            <span className="summary-value negative">-{marketData.filter(stock => stock.change < 0).length}</span>
          </div>
          <div className="summary-card">
            <span className="summary-label">Total Stocks</span>
            <span className="summary-value">{marketData.length}</span>
          </div>
          <div className="summary-card">
            <span className="summary-label">News Today</span>
            <span className="summary-value">{companyNews.length}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MarketData;