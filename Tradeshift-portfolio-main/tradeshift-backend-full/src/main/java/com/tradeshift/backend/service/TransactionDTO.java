package com.tradeshift.backend.service;

import java.sql.Timestamp;

public class TransactionDTO {
    private Long id;
    private String symbol;
    private Double quantity;
    private Double price;
    private String type; 
    private Timestamp date;
    private String status;

  
    public TransactionDTO() {}

    public TransactionDTO(Long id, String symbol, Double quantity, Double price,
                          String type, Timestamp date, String status) {
        this.id = id;
        this.symbol = symbol;
        this.quantity = quantity;
        this.price = price;
        this.type = type;
        this.date = date;
        this.status = status;
    }

    
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getSymbol() { return symbol; }
    public void setSymbol(String symbol) { this.symbol = symbol; }

    public Double getQuantity() { return quantity; }
    public void setQuantity(Double quantity) { this.quantity = quantity; }

    public Double getPrice() { return price; }
    public void setPrice(Double price) { this.price = price; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public Timestamp getDate() { return date; }
    public void setDate(Timestamp date) { this.date = date; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}

