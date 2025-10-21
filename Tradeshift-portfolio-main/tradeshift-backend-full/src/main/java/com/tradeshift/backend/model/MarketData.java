package com.tradeshift.backend.model;


import jakarta.persistence.*;
import java.util.List;

@Entity
@Table(name = "market_data")
public class MarketData {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String symbol;

    @OneToMany(mappedBy = "marketData", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<NewsArticle> news;

    @OneToMany(mappedBy = "marketData", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<DailyPrice> historicalPrices;

 
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getSymbol() { return symbol; }
    public void setSymbol(String symbol) { this.symbol = symbol; }

    public List<NewsArticle> getNews() { return news; }
    public void setNews(List<NewsArticle> news) { this.news = news; }

    public List<DailyPrice> getHistoricalPrices() { return historicalPrices; }
    public void setHistoricalPrices(List<DailyPrice> historicalPrices) { this.historicalPrices = historicalPrices; }
}

