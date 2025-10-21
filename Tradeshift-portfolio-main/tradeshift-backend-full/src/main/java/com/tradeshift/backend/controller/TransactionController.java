
package com.tradeshift.backend.controller;

import java.security.Principal;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;


import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.tradeshift.backend.model.Transaction;
import com.tradeshift.backend.model.User;
import com.tradeshift.backend.repository.TransactionRepository;
import com.tradeshift.backend.repository.UserRepository;
import com.tradeshift.backend.service.TransactionDTO;

@CrossOrigin(origins = "http://localhost:3000")
@RestController
@RequestMapping("/api/auth")
public class TransactionController {

    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private UserRepository userRepository;

 
    private static final String RAZORPAY_KEY_ID = "rzp_test_RSQ1KDDZiJBjlC";
    private static final String RAZORPAY_KEY_SECRET = "KTUoYZX5w4ppsURfww3wk2iD";

   
    @PostMapping("/createOrder")
    public ResponseEntity<?> createOrder(@RequestBody Map<String, Object> data) {
        try {
            int amount = (int) Double.parseDouble(data.get("amount").toString());
            RazorpayClient client = new RazorpayClient(RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET);

            JSONObject orderRequest = new JSONObject();
            orderRequest.put("amount", amount); // amount in paise
            orderRequest.put("currency", "INR");
            orderRequest.put("receipt", "txn_" + System.currentTimeMillis());

            Order order = client.orders.create(orderRequest);

            Map<String, Object> response = new HashMap<>();
            response.put("id", order.get("id"));
            response.put("amount", order.get("amount"));
            response.put("currency", order.get("currency"));
            response.put("status", order.get("status"));

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body("Error creating Razorpay order: " + e.getMessage());
        }
    }
    
    
    
    @GetMapping("/dashboard/portfolio")
  public ResponseEntity<?> getUserPortfolio(Authentication authentication) {
      if (authentication == null || !authentication.isAuthenticated()) {
          return ResponseEntity.status(401).body("Unauthorized: No logged-in user.");
      }

      User user = userRepository.findByUsername(authentication.getName()).orElse(null);
      if (user == null) {
          return ResponseEntity.status(404).body("User not found.");
      }

      List<Transaction> transactions = transactionRepository.findByUser(user);
      if (transactions.isEmpty()) return ResponseEntity.ok(Collections.emptyList());

      Map<String, Map<String, Object>> portfolioMap = new HashMap<>();
      for (Transaction tx : transactions) {
          String symbol = tx.getSymbol().toUpperCase();
          portfolioMap.putIfAbsent(symbol, new HashMap<>());
          Map<String, Object> stockData = portfolioMap.get(symbol);

          double totalQuantity = (double) stockData.getOrDefault("quantity", 0.0);
          double totalInvested = (double) stockData.getOrDefault("totalInvested", 0.0);

          if ("BUY".equalsIgnoreCase(tx.getType())) {
              totalQuantity += tx.getQuantity();
              totalInvested += tx.getQuantity() * tx.getPrice();
          } else if ("SELL".equalsIgnoreCase(tx.getType())) {
              totalQuantity -= tx.getQuantity();
              totalInvested -= tx.getQuantity() * tx.getPrice();
          }

          double avgPrice = totalQuantity > 0 ? totalInvested / totalQuantity : 0;

          stockData.put("symbol", symbol);
          stockData.put("quantity", totalQuantity);
          stockData.put("avgPrice", avgPrice);
          stockData.put("totalInvested", totalInvested);
      }

      List<Map<String, Object>> portfolioList = portfolioMap.values().stream()
              .filter(stock -> (double) stock.get("quantity") > 0)
              .collect(Collectors.toList());

      return ResponseEntity.ok(portfolioList);
  }


  
    @PostMapping("/dashboard/trade/buy")
    public ResponseEntity<?> addBuyTransaction(@RequestBody TransactionDTO transactionDTO, Principal principal) {
        return saveTransaction(transactionDTO, principal, "BUY");
    }


    @PostMapping("/dashboard/trade/sell")
    public ResponseEntity<?> addSellTransaction(@RequestBody TransactionDTO transactionDTO, Principal principal) {
        return saveTransaction(transactionDTO, principal, "SELL");
    }

 
    private ResponseEntity<?> saveTransaction(TransactionDTO dto, Principal principal, String type) {
        if (principal == null) {
            return ResponseEntity.status(401).body("Unauthorized: No logged-in user.");
        }

        User user = userRepository.findByUsername(principal.getName()).orElse(null);
        if (user == null) {
            return ResponseEntity.status(404).body("User not found.");
        }

        Transaction tx = new Transaction();
        tx.setSymbol(dto.getSymbol().toUpperCase());
        tx.setQuantity(dto.getQuantity());
        tx.setPrice(dto.getPrice());
        tx.setType(type);
        tx.setStatus("COMPLETED");
        tx.setDate(Timestamp.from(Instant.now()));
        tx.setUser(user);

        Transaction savedTx = transactionRepository.save(tx);
        return ResponseEntity.ok(savedTx);
    }

  
    @GetMapping("/dashboard/transaction")
    public ResponseEntity<?> getUserTransactions(Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).body("Unauthorized: No logged-in user.");
        }

        User user = userRepository.findByUsername(principal.getName()).orElse(null);
        if (user == null) {
            return ResponseEntity.status(404).body("User not found.");
        }

        return ResponseEntity.ok(transactionRepository.findByUser(user));
    }
}
