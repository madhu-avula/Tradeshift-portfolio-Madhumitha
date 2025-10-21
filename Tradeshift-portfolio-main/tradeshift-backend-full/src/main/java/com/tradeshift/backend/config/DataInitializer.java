package com.tradeshift.backend.config;

import org.springframework.stereotype.Component;

import com.tradeshift.backend.model.Role;
import com.tradeshift.backend.repository.RoleRepository;

import jakarta.annotation.PostConstruct;



@Component
public class DataInitializer {

    private final RoleRepository roleRepository;

    public DataInitializer(RoleRepository roleRepository) {
        this.roleRepository = roleRepository;
    }

    @PostConstruct
    public void init() {
        if (roleRepository.findByName("ROLE_USER").isEmpty()) {
            roleRepository.save(new Role("ROLE_USER"));
        }
        if (roleRepository.findByName("ROLE_ADMIN").isEmpty()) {
            roleRepository.save(new Role("ROLE_ADMIN"));
        }
    }
}

