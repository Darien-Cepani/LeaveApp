package com.leave.app.config;

import com.leave.app.entity.Role;
import com.leave.app.entity.User;
import com.leave.app.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        if (!userRepository.existsByUsername("admin")) {
            User admin = new User();
            admin.setUsername("admin");
            admin.setPassword(passwordEncoder.encode("admin123"));
            admin.setEmail("admin@example.com");
            admin.setRole(Role.ADMIN);
            admin.setJoinDate(LocalDate.now().minusDays(100)); // Eligible for leave
            userRepository.save(admin);
        }
        
        if (!userRepository.existsByUsername("supervisor")) {
            User supervisor = new User();
            supervisor.setUsername("supervisor");
            supervisor.setPassword(passwordEncoder.encode("supervisor123"));
            supervisor.setEmail("supervisor@example.com");
            supervisor.setRole(Role.SUPERVISOR);
            supervisor.setJoinDate(LocalDate.now().minusDays(100));
            userRepository.save(supervisor);
        }

        if (!userRepository.existsByUsername("user")) {
            User user = new User();
            user.setUsername("user");
            user.setPassword(passwordEncoder.encode("user123"));
            user.setEmail("user@example.com");
            user.setRole(Role.USER);
            user.setJoinDate(LocalDate.now().minusDays(100)); // Not eligible yet
            userRepository.save(user);
        }

        if (!userRepository.existsByUsername("user2")) {
            User user = new User();
            user.setUsername("user2");
            user.setPassword(passwordEncoder.encode("user123"));
            user.setEmail("user2@example.com");
            user.setRole(Role.USER);
            user.setJoinDate(LocalDate.now().minusDays(100)); // Not eligible yet
            userRepository.save(user);
        }
    }
}
