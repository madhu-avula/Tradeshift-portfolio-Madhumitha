//package com.tradeshift.backend.service;
//
//public class AssetDTO {
//
//}
package com.tradeshift.backend.service;

public class AssetDTO {
    private Long id;
    private String name;
    private Double purchasePrice;
    private Integer quantity;
    private Double totalValue;

    // getters & setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public Double getPurchasePrice() { return purchasePrice; }
    public void setPurchasePrice(Double purchasePrice) { this.purchasePrice = purchasePrice; }

    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }

    public Double getTotalValue() { return totalValue; }
    public void setTotalValue(Double totalValue) { this.totalValue = totalValue; }
}
