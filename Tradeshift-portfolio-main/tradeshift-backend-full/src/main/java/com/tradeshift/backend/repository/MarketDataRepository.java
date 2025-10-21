package com.tradeshift.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.tradeshift.backend.model.MarketData;

import java.util.Optional;

public interface MarketDataRepository extends JpaRepository<MarketData, Long> {
    Optional<MarketData> findBySymbol(String symbol);
}
 
