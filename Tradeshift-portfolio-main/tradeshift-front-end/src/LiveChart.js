



import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, BarChart, Bar } from 'recharts';
import './LiveChart.css';

function LiveChart() {
  const [selectedStock, setSelectedStock] = useState('AAPL');
  const [timeFrame, setTimeFrame] = useState('1D');
  const [chartData, setChartData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [priceInfo, setPriceInfo] = useState({});
  const [searchTerm, setSearchTerm] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [error, setError] = useState(null);
  const [chartType, setChartType] = useState('line');
  const [marketStatus, setMarketStatus] = useState('open');
  const [technicalIndicators, setTechnicalIndicators] = useState({});
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [allStocks, setAllStocks] = useState([]);
  
  const searchRef = useRef(null);
  const debounceTimeoutRef = useRef(null);

  const FINNHUB_API_KEY = process.env.REACT_APP_FINNHUB_API_KEY;
  const FINNHUB_BASE_URL = 'https://finnhub.io/api/v1';

  // Extended stocks database with more companies
  const popularStocks = useMemo(() => [
    { symbol: 'AAPL', name: 'Apple Inc.', sector: 'Technology', color: '#A3BFFA' },
    { symbol: 'GOOGL', name: 'Alphabet Inc.', sector: 'Technology', color: '#FEB2B2' },
    { symbol: 'MSFT', name: 'Microsoft Corp.', sector: 'Technology', color: '#E9D8FD' },
    { symbol: 'AMZN', name: 'Amazon.com Inc.', sector: 'E-commerce', color: '#FBD38D' },
    { symbol: 'TSLA', name: 'Tesla Inc.', sector: 'Automotive', color: '#9AE6B4' },
    { symbol: 'META', name: 'Meta Platforms Inc.', sector: 'Technology', color: '#81E6D9' },
    { symbol: 'NVDA', name: 'NVIDIA Corp.', sector: 'Technology', color: '#FC8181' },
    { symbol: 'JPM', name: 'JPMorgan Chase & Co.', sector: 'Finance', color: '#68D391' },
    { symbol: 'JNJ', name: 'Johnson & Johnson', sector: 'Healthcare', color: '#4FD1C7' },
    { symbol: 'V', name: 'Visa Inc.', sector: 'Finance', color: '#F687B3' },
    { symbol: 'WMT', name: 'Walmart Inc.', sector: 'Retail', color: '#63B3ED' },
    { symbol: 'PG', name: 'Procter & Gamble', sector: 'Consumer Goods', color: '#B794F4' },
    { symbol: 'DIS', name: 'Walt Disney Co.', sector: 'Entertainment', color: '#F6AD55' },
    { symbol: 'NFLX', name: 'Netflix Inc.', sector: 'Entertainment', color: '#F56565' },
    { symbol: 'BA', name: 'Boeing Co.', sector: 'Aerospace', color: '#38B2AC' },
    { symbol: 'IBM', name: 'IBM Corporation', sector: 'Technology', color: '#4299E1' },
    { symbol: 'INTC', name: 'Intel Corp.', sector: 'Technology', color: '#ED8936' },
    { symbol: 'CSCO', name: 'Cisco Systems', sector: 'Technology', color: '#48BB78' },
    // Additional popular stocks
    { symbol: 'SPY', name: 'SPDR S&P 500 ETF', sector: 'ETF', color: '#667eea' },
    { symbol: 'QQQ', name: 'Invesco QQQ Trust', sector: 'ETF', color: '#764ba2' },
    { symbol: 'ARKK', name: 'ARK Innovation ETF', sector: 'ETF', color: '#f093fb' },
    { symbol: 'GLD', name: 'SPDR Gold Shares', sector: 'Commodity', color: '#ffd89b' },
    { symbol: 'BABA', name: 'Alibaba Group', sector: 'E-commerce', color: '#4da0ff' },
    { symbol: 'NIO', name: 'NIO Inc.', sector: 'Automotive', color: '#30cfd0' },
    { symbol: 'PLTR', name: 'Palantir Technologies', sector: 'Technology', color: '#330867' },
    { symbol: 'AMD', name: 'Advanced Micro Devices', sector: 'Technology', color: '#ff5858' },
    { symbol: 'SBUX', name: 'Starbucks Corp.', sector: 'Restaurants', color: '#ff8c00' },
    { symbol: 'NKE', name: 'Nike Inc.', sector: 'Apparel', color: '#667eea' },
    { symbol: 'COST', name: 'Costco Wholesale', sector: 'Retail', color: '#764ba2' }
  ], []);

  // Time frames configuration
  const timeFrames = useMemo(() => [
    { value: '1D', label: '1 Day', intervals: 24 },
    { value: '1W', label: '1 Week', intervals: 7 },
    { value: '1M', label: '1 Month', intervals: 30 },
    { value: '3M', label: '3 Months', intervals: 90 },
    { value: '1Y', label: '1 Year', intervals: 52 },
    { value: '5Y', label: '5 Years', intervals: 260 }
  ], []);

  const chartTypes = [
    { value: 'line', label: 'Line Chart', icon: '📈' },
    { value: 'area', label: 'Area Chart', icon: '🟦' },
    { value: 'candle', label: 'Candlestick', icon: '🕯️' }
  ];

  // Initialize allStocks with popular stocks
  useEffect(() => {
    setAllStocks(popularStocks);
  }, [popularStocks]);

  // Generate color based on symbol
  const generateColor = useCallback((symbol) => {
    const colors = [
      '#A3BFFA', '#FEB2B2', '#9AE6B4', '#E9D8FD', '#FBD38D',
      '#81E6D9', '#FC8181', '#68D391', '#4FD1C7', '#F687B3',
      '#63B3ED', '#B794F4', '#F6AD55', '#F56565', '#38B2AC',
      '#4299E1', '#ED8936', '#48BB78', '#667eea', '#764ba2'
    ];
    const index = symbol.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % colors.length;
    return colors[index];
  }, []);

  // Calculate technical indicators
  const calculateTechnicalIndicators = useCallback((currentPrice, previousClose) => {
    // Mock technical indicators calculation
    const rsi = 30 + Math.random() * 40; // RSI between 30-70
    const macd = (Math.random() - 0.5) * 2;
    const volume = Math.floor(Math.random() * 10000000);
    const sma20 = currentPrice * (1 + (Math.random() - 0.5) * 0.1);
    const sma50 = currentPrice * (1 + (Math.random() - 0.5) * 0.15);

    setTechnicalIndicators({
      rsi: rsi.toFixed(2),
      macd: macd.toFixed(3),
      volume: volume.toLocaleString(),
      sma20: sma20.toFixed(2),
      sma50: sma50.toFixed(2),
      trend: rsi > 50 ? 'bullish' : rsi < 40 ? 'bearish' : 'neutral'
    });
  }, []);

  // Generate chart data
  const generateChartData = useCallback((currentPrice, previousClose) => {
    const timeFrameObj = timeFrames.find(tf => tf.value === timeFrame);
    const dataPoints = timeFrameObj ? timeFrameObj.intervals : 24;
    
    const newData = [];
    const priceChange = currentPrice - previousClose;
    const volatility = previousClose !== 0 ? Math.abs(priceChange / previousClose) : 0.02;
    
    let simulatedPrice = previousClose;
    const baseTime = new Date();
    
    for (let i = dataPoints - 1; i >= 0; i--) {
      const pointTime = new Date(baseTime);
      
      if (timeFrame === '1D') {
        pointTime.setHours(baseTime.getHours() - i);
      } else if (timeFrame === '1W') {
        pointTime.setDate(baseTime.getDate() - i);
      } else {
        pointTime.setDate(baseTime.getDate() - i);
      }
      
      const randomChange = (Math.random() - 0.5) * volatility * simulatedPrice * 0.5;
      simulatedPrice += randomChange;
      simulatedPrice = Math.max(simulatedPrice, currentPrice * 0.1);
      
      const timeLabel = timeFrame === '1D' 
        ? `${pointTime.getHours()}:${pointTime.getMinutes().toString().padStart(2, '0')}`
        : pointTime.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      
      newData.push({
        time: timeLabel,
        price: Number(simulatedPrice.toFixed(2)),
        volume: Math.floor(Math.random() * 1000000),
        high: simulatedPrice + Math.random() * 2,
        low: simulatedPrice - Math.random() * 2,
        open: i === dataPoints - 1 ? previousClose : newData[newData.length - 1]?.price
      });
    }
    
    if (newData.length > 0) {
      newData[newData.length - 1].price = currentPrice;
    }
    
    setChartData(newData);
    setIsLoading(false);
  }, [timeFrame, timeFrames]);

  // Generate mock data
  const generateMockData = useCallback(() => {
    const basePrice = 100 + Math.random() * 200;
    const change = (Math.random() - 0.5) * 10;
    const changePercent = (change / basePrice) * 100;

    setPriceInfo({
      current: basePrice,
      change: change,
      changePercent: changePercent,
      high: basePrice + Math.random() * 5,
      low: basePrice - Math.random() * 5,
      open: basePrice - change,
      previousClose: basePrice - change,
      volume: Math.floor(Math.random() * 10000000)
    });

    generateChartData(basePrice, basePrice - change);
    calculateTechnicalIndicators(basePrice, basePrice - change);
  }, [generateChartData, calculateTechnicalIndicators]);

  // Enhanced search functionality
  const handleSearchChange = useCallback(async (value) => {
    if (value.length < 2) {
      setSearchResults([]);
      setShowSearchResults(false);
      return;
    }

    setIsSearching(true);
    setShowSearchResults(true);

    try {
      // First, search in local database for instant results
      const localResults = allStocks.filter(stock =>
        stock.symbol.toLowerCase().includes(value.toLowerCase()) ||
        stock.name.toLowerCase().includes(value.toLowerCase()) ||
        (stock.sector && stock.sector.toLowerCase().includes(value.toLowerCase()))
      );

      // If API key is available, search in real market data
      if (FINNHUB_API_KEY) {
        try {
          const response = await fetch(
            `${FINNHUB_BASE_URL}/search?q=${encodeURIComponent(value)}&token=${FINNHUB_API_KEY}`
          );
          
          if (response.ok) {
            const apiData = await response.json();
            const apiResults = (apiData.result || []).slice(0, 10).map(item => ({
              symbol: item.symbol,
              name: item.description,
              sector: item.type || 'Stock',
              color: generateColor(item.symbol),
              isFromAPI: true
            }));

            // Combine and deduplicate results
            const combinedResults = [...localResults, ...apiResults];
            const uniqueResults = combinedResults.filter((item, index, self) =>
              index === self.findIndex(t => t.symbol === item.symbol)
            );

            setSearchResults(uniqueResults.slice(0, 15));
          } else {
            setSearchResults(localResults);
          }
        } catch (apiError) {
          console.warn('API search failed, using local results:', apiError);
          setSearchResults(localResults);
        }
      } else {
        // No API key, use local results only
        setSearchResults(localResults);
      }
    } catch (error) {
      console.error('Search error:', error);
      // Fallback to local search
      const localResults = allStocks.filter(stock =>
        stock.symbol.toLowerCase().includes(value.toLowerCase()) ||
        stock.name.toLowerCase().includes(value.toLowerCase())
      );
      setSearchResults(localResults);
    } finally {
      setIsSearching(false);
    }
  }, [allStocks, FINNHUB_API_KEY, generateColor]);

  // Fixed debounced search handler
  const handleSearchInputChange = useCallback((e) => {
    const value = e.target.value;
    setSearchTerm(value);
    
    // Clear existing timeout
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }
    
    // Set new timeout
    debounceTimeoutRef.current = setTimeout(() => {
      if (value.length >= 2) {
        handleSearchChange(value);
      } else {
        setSearchResults([]);
        setShowSearchResults(false);
      }
    }, 300);
  }, [handleSearchChange]);

  // Close search results when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSearchResults(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      // Cleanup timeout on unmount
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
    };
  }, []);

  // Fetch real-time quote data
  useEffect(() => {
    let ignoreStaleRequest = false;
    
    const fetchStockData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        if (!FINNHUB_API_KEY) {
          // Fallback to mock data if no API key
          generateMockData();
          return;
        }

        const response = await fetch(
          `${FINNHUB_BASE_URL}/quote?symbol=${selectedStock}&token=${FINNHUB_API_KEY}`
        );
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (ignoreStaleRequest) return;

        if (data && data.c !== undefined && data.c !== 0) {
          const currentPrice = data.c;
          const previousClose = data.pc;
          const change = currentPrice - previousClose;
          const changePercent = previousClose !== 0 ? (change / previousClose) * 100 : 0;

          setPriceInfo({
            current: currentPrice,
            change: change,
            changePercent: changePercent,
            high: data.h,
            low: data.l,
            open: data.o,
            previousClose: previousClose,
            volume: data.v
          });

          // Check market status
          const now = new Date();
          const marketHours = now.getHours() >= 9 && now.getHours() < 16;
          setMarketStatus(marketHours ? 'open' : 'closed');

          generateChartData(currentPrice, previousClose);
          calculateTechnicalIndicators(currentPrice, previousClose);
        } else {
          throw new Error('Invalid or no data received from API');
        }
      } catch (error) {
        if (!ignoreStaleRequest) {
          console.error('Error fetching stock data:', error);
          setError(error.message);
          generateMockData();
        }
      }
    };

    fetchStockData();

    // Set up interval for real-time updates when market is open
    const interval = setInterval(fetchStockData, 30000); // Update every 30 seconds

    return () => {
      ignoreStaleRequest = true;
      clearInterval(interval);
    };
  }, [selectedStock, timeFrame, FINNHUB_API_KEY, generateMockData, generateChartData, calculateTechnicalIndicators]);

  const handleStockSelect = (stockSymbol) => {
    setSelectedStock(stockSymbol);
    setSearchTerm('');
    setShowSearchResults(false);
    
    // Add to allStocks if it's a new stock from API search
    const selectedStockInfo = searchResults.find(stock => stock.symbol === stockSymbol);
    if (selectedStockInfo && selectedStockInfo.isFromAPI && !allStocks.find(stock => stock.symbol === stockSymbol)) {
      setAllStocks(prev => [...prev, {
        symbol: selectedStockInfo.symbol,
        name: selectedStockInfo.name,
        sector: selectedStockInfo.sector,
        color: selectedStockInfo.color
      }]);
    }
  };

  const selectedStockInfo = allStocks.find(stock => stock.symbol === selectedStock) || 
    { symbol: selectedStock, name: selectedStock, sector: 'Stock', color: generateColor(selectedStock) };

  // Custom tooltip component
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="custom-tooltip">
          <p className="tooltip-label">{`${label}`}</p>
          <p className="tooltip-value" style={{ color: payload[0].color }}>
            {`Price: $${payload[0].value.toFixed(2)}`}
          </p>
          {payload[0].payload.high && (
            <>
              <p className="tooltip-detail">{`High: $${payload[0].payload.high.toFixed(2)}`}</p>
              <p className="tooltip-detail">{`Low: $${payload[0].payload.low.toFixed(2)}`}</p>
            </>
          )}
        </div>
      );
    }
    return null;
  };

  // Render appropriate chart based on selected type
  const renderChart = () => {
    const commonProps = {
      data: chartData,
      margin: { top: 20, right: 30, left: 20, bottom: 20 }
    };

    switch (chartType) {
      case 'area':
        return (
          <AreaChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
            <XAxis dataKey="time" stroke="#9CA3AF" />
            <YAxis 
              stroke="#9CA3AF"
              tickFormatter={(value) => `$${value.toFixed(2)}`}
            />
            <Tooltip content={<CustomTooltip />} />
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
      
      case 'candle':
        return (
          <BarChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
            <XAxis dataKey="time" stroke="#9CA3AF" />
            <YAxis 
              stroke="#9CA3AF"
              tickFormatter={(value) => `$${value.toFixed(2)}`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar 
              dataKey="price" 
              fill={priceInfo.change >= 0 ? '#10B981' : '#EF4444'}
              fillOpacity={0.7}
            />
          </BarChart>
        );
      
      default: // line chart
        return (
          <LineChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
            <XAxis dataKey="time" stroke="#9CA3AF" />
            <YAxis 
              stroke="#9CA3AF"
              tickFormatter={(value) => `$${value.toFixed(2)}`}
            />
            <Tooltip content={<CustomTooltip />} />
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
    }
  };

  return (
    <div className="live-chart-container">
      {/* Header Section */}
      <div className="chart-header">
        <div className="header-content">
          <h1>📈 Live Market Dashboard</h1>
          <p>Real-time stock analysis with comprehensive market data visualization</p>
          <div className="market-status">
            <span className={`status-indicator ${marketStatus}`}>
              {marketStatus === 'open' ? '🟢 Market Open' : '🔴 Market Closed'}
            </span>
            <span className="last-update">
              Last update: {new Date().toLocaleTimeString()}
            </span>
          </div>
        </div>
      </div>

      {/* Main Controls */}
      <div className="chart-controls">
        <div className="control-group">
          <div className="search-section" ref={searchRef}>
            <label>🔍 Search All Stocks</label>
            <div className="search-container">
              <div className="search-input-wrapper">
                <input
                  type="text"
                  placeholder="Search any stock symbol, company name, or sector..."
                  value={searchTerm}
                  onChange={handleSearchInputChange}
                  onFocus={() => searchTerm.length > 1 && setShowSearchResults(true)}
                  className="search-input"
                />
                {searchTerm && (
                  <button 
                    className="clear-search"
                    onClick={() => {
                      setSearchTerm('');
                      setShowSearchResults(false);
                      setSearchResults([]);
                    }}
                  >
                    ✕
                  </button>
                )}
              </div>
              
              {showSearchResults && (
                <div className="search-results">
                  {isSearching ? (
                    <div className="search-loading">
                      <div className="loading-spinner-small"></div>
                      Searching market data...
                    </div>
                  ) : searchResults.length > 0 ? (
                    <>
                      {searchResults.map(stock => (
                        <div
                          key={stock.symbol}
                          className={`search-result-item ${selectedStock === stock.symbol ? 'selected' : ''}`}
                          onClick={() => handleStockSelect(stock.symbol)}
                        >
                          <div className="stock-badge" style={{ backgroundColor: stock.color }}></div>
                          <div className="stock-info">
                            <span className="stock-symbol">{stock.symbol}</span>
                            <span className="stock-name">{stock.name}</span>
                          </div>
                          <span className={`stock-sector ${stock.isFromAPI ? 'api-result' : ''}`}>
                            {stock.sector}
                            {stock.isFromAPI && ' 🔗'}
                          </span>
                        </div>
                      ))}
                    </>
                  ) : searchTerm.length >= 2 ? (
                    <div className="no-results">
                      <span className="no-results-icon">🔍</span>
                      No stocks found for "{searchTerm}"
                      {!FINNHUB_API_KEY && (
                        <div className="api-warning">
                          Enable API for full market search
                        </div>
                      )}
                    </div>
                  ) : null}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="control-group">
          <div className="timeframe-selector">
            <label>📅 Time Frame</label>
            <div className="timeframe-buttons">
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
          </div>
        </div>

        <div className="control-group">
          <div className="chart-type-selector">
            <label>📊 Chart Type</label>
            <div className="chart-type-buttons">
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
      </div>

      {/* Main Chart Area */}
      <div className="chart-main">
        <div className="price-info-card">
          <div className="stock-header">
            <div className="stock-title">
              <div className="stock-identity">
                <div className="stock-badge-large" style={{ backgroundColor: selectedStockInfo?.color }}></div>
                <div>
                  <span className="stock-symbol-large">{selectedStockInfo?.symbol}</span>
                  <span className="stock-name">{selectedStockInfo?.name}</span>
                </div>
              </div>
              <span className="stock-sector-tag">{selectedStockInfo?.sector}</span>
            </div>
            {priceInfo.change !== undefined && (
              <div className={`price-change-large ${priceInfo.change >= 0 ? 'positive' : 'negative'}`}>
                <span className="change-icon">
                  {priceInfo.change >= 0 ? '↗' : '↘'}
                </span>
                <div className="change-details">
                  <span className="change-amount">${Math.abs(priceInfo.change)?.toFixed(2)}</span>
                  <span className="change-percent">({Math.abs(priceInfo.changePercent)?.toFixed(2)}%)</span>
                </div>
              </div>
            )}
          </div>
          
          <div className="current-price-section">
            <div className="current-price">
              {priceInfo.current !== undefined ? `$${priceInfo.current?.toFixed(2)}` : 'Loading...'}
            </div>
            <div className="price-subtitle">Current Price</div>
          </div>
          
          <div className="price-details-grid">
            <div className="detail-card">
              <span className="detail-label">High</span>
              <span className="detail-value">${priceInfo.high?.toFixed(2) || '--'}</span>
            </div>
            <div className="detail-card">
              <span className="detail-label">Low</span>
              <span className="detail-value">${priceInfo.low?.toFixed(2) || '--'}</span>
            </div>
            <div className="detail-card">
              <span className="detail-label">Open</span>
              <span className="detail-value">${priceInfo.open?.toFixed(2) || '--'}</span>
            </div>
            <div className="detail-card">
              <span className="detail-label">Volume</span>
              <span className="detail-value">{priceInfo.volume?.toLocaleString() || '--'}</span>
            </div>
          </div>
        </div>

        <div className="chart-container">
          {error ? (
            <div className="chart-error">
              <div className="error-icon">⚠️</div>
              <p>Unable to load real-time data</p>
              <p className="error-message">{error}</p>
              <button onClick={() => window.location.reload()} className="retry-btn">
                🔄 Retry
              </button>
            </div>
          ) : isLoading ? (
            <div className="chart-loading">
              <div className="loading-spinner"></div>
              <p>Loading market data for {selectedStock}...</p>
            </div>
          ) : (
            <div className="chart-wrapper">
              <ResponsiveContainer width="100%" height={400}>
                {renderChart()}
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Technical Indicators */}
      <div className="technical-section">
        <h3>📊 Technical Analysis</h3>
        <div className="indicators-grid">
          <div className="indicator-card">
            <div className="indicator-header">
              <span className="indicator-name">RSI</span>
              <span className={`indicator-status ${
                technicalIndicators.rsi > 70 ? 'overbought' : 
                technicalIndicators.rsi < 30 ? 'oversold' : 'neutral'
              }`}>
                {technicalIndicators.rsi > 70 ? 'Overbought' : 
                 technicalIndicators.rsi < 30 ? 'Oversold' : 'Neutral'}
              </span>
            </div>
            <span className="indicator-value">{technicalIndicators.rsi}</span>
            <div className="indicator-bar">
              <div 
                className="indicator-fill"
                style={{ width: `${technicalIndicators.rsi}%` }}
              ></div>
            </div>
          </div>

          <div className="indicator-card">
            <div className="indicator-header">
              <span className="indicator-name">MACD</span>
              <span className={`indicator-status ${
                technicalIndicators.macd > 0 ? 'positive' : 'negative'
              }`}>
                {technicalIndicators.macd > 0 ? 'Bullish' : 'Bearish'}
              </span>
            </div>
            <span className="indicator-value">{technicalIndicators.macd}</span>
          </div>

          <div className="indicator-card">
            <div className="indicator-header">
              <span className="indicator-name">Volume</span>
              <span className="indicator-status positive">High</span>
            </div>
            <span className="indicator-value">{technicalIndicators.volume}</span>
          </div>

          <div className="indicator-card">
            <div className="indicator-header">
              <span className="indicator-name">SMA (20)</span>
              <span className="indicator-value-sm">${technicalIndicators.sma20}</span>
            </div>
            <div className="indicator-header">
              <span className="indicator-name">SMA (50)</span>
              <span className="indicator-value-sm">${technicalIndicators.sma50}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Popular Stocks Grid */}
      <div className="popular-stocks-section">
        <h3>⭐ Popular Stocks</h3>
        <div className="popular-stocks-grid">
          {popularStocks.slice(0, 8).map(stock => (
            <div
              key={stock.symbol}
              className={`popular-stock-card ${selectedStock === stock.symbol ? 'active' : ''}`}
              onClick={() => handleStockSelect(stock.symbol)}
              style={{ borderLeftColor: stock.color }}
            >
              <div className="popular-stock-header">
                <span className="popular-symbol">{stock.symbol}</span>
                <div className="stock-color" style={{ backgroundColor: stock.color }}></div>
              </div>
              <span className="popular-name">{stock.name}</span>
              <span className="popular-sector">{stock.sector}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions">
        <button className="action-btn primary">
          <span className="btn-icon">⭐</span>
          Add to Watchlist
        </button>
        <button className="action-btn secondary">
          <span className="btn-icon">📊</span>
          Detailed Analysis
        </button>
        <button className="action-btn secondary">
          <span className="btn-icon">🔔</span>
          Price Alerts
        </button>
        <button className="action-btn secondary">
          <span className="btn-icon">📤</span>
          Export Data
        </button>
      </div>
    </div>
  );
}

export default LiveChart; 