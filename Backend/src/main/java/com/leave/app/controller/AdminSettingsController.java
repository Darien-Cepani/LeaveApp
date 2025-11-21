package com.leave.app.controller;

import com.leave.app.entity.User;
import com.leave.app.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

@RestController
@RequestMapping("/api/admin/settings")
@RequiredArgsConstructor
public class AdminSettingsController {

    private final UserRepository userRepository;

    @GetMapping("/allowance")
    public Map<String, Integer> getGlobalAllowance() {
        List<User> users = userRepository.findAll();
        Integer value = users.stream()
                .map(User::getMaxLeaveDaysPerPeriod)
                .filter(Objects::nonNull)
                .findFirst()
                .orElse(0);
        Map<String, Integer> response = new HashMap<>();
        response.put("value", value);
        return response;
    }

    @PutMapping("/allowance")
    public ResponseEntity<Map<String, Integer>> updateGlobalAllowance(@RequestBody Map<String, Integer> request) {
        Integer value = request.get("value");
        if (value == null || value < 0) {
            return ResponseEntity.badRequest().build();
        }

        List<User> users = userRepository.findAll();
        for (User user : users) {
            user.setMaxLeaveDaysPerPeriod(value);
        }
        userRepository.saveAll(users);

        Map<String, Integer> response = new HashMap<>();
        response.put("value", value);
        return ResponseEntity.ok(response);
    }
}
