import React from "react";
import "./Analytics.css";

function Analytics() {
  const performanceData = [
    { month: "Jan", return: 5.2 },
    { month: "Feb", return: 3.8 },
    { month: "Mar", return: -2.1 },
    { month: "Apr", return: 7.5 },
    { month: "May", return: 4.3 },
    { month: "Jun", return: 6.7 }
  ];

  const riskMetrics = [
    { metric: "Volatility", value: "12.3%", level: "Medium" },
    { metric: "Sharpe Ratio", value: "1.45", level: "Good" },
    { metric: "Max Drawdown", value: "-8.7%", level: "Low" },
    { metric: "Beta", value: "1.02", level: "Market" }
  ];

  return (
    <div className="analytics-container">
      <div className="analytics-header">
        <h1>Portfolio Analytics</h1>
        <p>Advanced performance metrics and risk analysis</p>
      </div>

      <div className="analytics-grid">
        <div className="analytics-card performance-card">
          <h3>Performance Overview</h3>
          <div className="performance-chart">
            {performanceData.map((item, index) => (
              <div key={index} className="chart-bar-container">
                <div 
                  className={`chart-bar ${item.return >= 0 ? 'positive' : 'negative'}`}
                  style={{ height: `${Math.abs(item.return) * 6}px` }}
                ></div>
                <span className="chart-label">{item.month}</span>
                <span className="chart-value">{item.return}%</span>
              </div>
            ))}
          </div>
        </div>

        <div className="analytics-card risk-card">
          <h3>Risk Metrics</h3>
          <div className="risk-metrics">
            {riskMetrics.map((metric, index) => (
              <div key={index} className="risk-metric">
                <div className="metric-info">
                  <span className="metric-name">{metric.metric}</span>
                  <span className="metric-value">{metric.value}</span>
                </div>
                <span className={`risk-level ${metric.level.toLowerCase()}`}>
                  {metric.level}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="analytics-card allocation-card">
          <h3>Asset Allocation</h3>
          <div className="allocation-chart">
            <div className="chart-visual">
              <div className="pie-chart"></div>
            </div>
            <div className="allocation-list">
              <div className="allocation-item">
                <span className="asset-color tech"></span>
                <span>Technology</span>
                <span>45%</span>
              </div>
              <div className="allocation-item">
                <span className="asset-color finance"></span>
                <span>Finance</span>
                <span>25%</span>
              </div>
              <div className="allocation-item">
                <span className="asset-color healthcare"></span>
                <span>Healthcare</span>
                <span>15%</span>
              </div>
              <div className="allocation-item">
                <span className="asset-color energy"></span>
                <span>Energy</span>
                <span>10%</span>
              </div>
              <div className="allocation-item">
                <span className="asset-color other"></span>
                <span>Other</span>
                <span>5%</span>
              </div>
            </div>
          </div>
        </div>

        <div className="analytics-card insights-card">
          <h3>Investment Insights</h3>
          <div className="insights-list">
            <div className="insight positive">
              <span className="insight-icon">💡</span>
              <div className="insight-content">
                <strong>Strong Tech Performance</strong>
                <p>Technology stocks contributing 65% of total gains</p>
              </div>
            </div>
            <div className="insight warning">
              <span className="insight-icon">⚠️</span>
              <div className="insight-content">
                <strong>Monitor Energy Sector</strong>
                <p>Energy holdings underperforming market average</p>
              </div>
            </div>
            <div className="insight info">
              <span className="insight-icon">📊</span>
              <div className="insight-content">
                <strong>Diversification Good</strong>
                <p>Portfolio well-diversified across sectors</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Analytics;