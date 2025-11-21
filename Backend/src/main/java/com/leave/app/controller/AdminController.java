package com.leave.app.controller;

import com.leave.app.dto.LeaveSettingsRequest;
import com.leave.app.entity.User;
import com.leave.app.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/users")
@RequiredArgsConstructor
public class AdminController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @GetMapping
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    @PostMapping
    public User createUser(@RequestBody User user) {
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        return userRepository.save(user);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        userRepository.deleteById(id);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/{id}/leave-settings")
    public ResponseEntity<User> updateLeaveSettings(@PathVariable Long id, @RequestBody LeaveSettingsRequest request) {
        User user = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
        user.setMaxLeaveDaysPerPeriod(request.getMaxLeaveDaysPerPeriod());
        user.setLeavePeriodStart(request.getLeavePeriodStart());
        user.setLeavePeriodEnd(request.getLeavePeriodEnd());
        return ResponseEntity.ok(userRepository.save(user));
    }
}
