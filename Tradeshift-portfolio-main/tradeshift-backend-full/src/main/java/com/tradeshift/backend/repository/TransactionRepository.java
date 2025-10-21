package com.tradeshift.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.tradeshift.backend.model.Transaction;
import com.tradeshift.backend.model.User;

import java.util.List;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {
	
	List<Transaction> findByUser(User user);


}

