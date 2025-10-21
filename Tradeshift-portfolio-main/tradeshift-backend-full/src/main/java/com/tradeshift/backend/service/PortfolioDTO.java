//package com.tradeshift.backend.service;
//
//public class PortfolioDTO {
//
//}

package com.tradeshift.backend.service;

import java.util.Set;

public class PortfolioDTO {
    private Long id;
    private String portfolioName;
    private Set<AssetDTO> assets;
    private Double totalValue;

    // getters & setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getPortfolioName() { return portfolioName; }
    public void setPortfolioName(String portfolioName) { this.portfolioName = portfolioName; }

    public Set<AssetDTO> getAssets() { return assets; }
    public void setAssets(Set<AssetDTO> assets) { this.assets = assets; }

    public Double getTotalValue() { return totalValue; }
    public void setTotalValue(Double totalValue) { this.totalValue = totalValue; }
}
