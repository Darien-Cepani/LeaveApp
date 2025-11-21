package com.leave.app.service;

import com.leave.app.config.JwtService;
import com.leave.app.dto.AuthenticationRequest;
import com.leave.app.dto.AuthenticationResponse;
import com.leave.app.dto.ChangePasswordRequest;
import com.leave.app.dto.ForgotPasswordRequest;
import com.leave.app.dto.RegisterRequest;
import com.leave.app.dto.ResetPasswordRequest;
import com.leave.app.entity.User;
import com.leave.app.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthenticationService {
    private final UserRepository repository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final EmailService emailService;
    @Value("${app.frontend-url:http://localhost:5173}")
    private String frontendUrl;

    public AuthenticationResponse register(RegisterRequest request) {
        var user = new User();
        user.setUsername(request.getUsername());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(request.getRole());
        user.setJoinDate(request.getJoinDate());
        
        repository.save(user);
        var jwtToken = jwtService.generateToken(user);
        return AuthenticationResponse.builder()
                .token(jwtToken)
                .role(user.getRole().name())
                .build();
    }

    public AuthenticationResponse authenticate(AuthenticationRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getUsername(),
                        request.getPassword()
                )
        );
        var user = repository.findByUsername(request.getUsername())
                .orElseThrow();
        var jwtToken = jwtService.generateToken(user);
        return AuthenticationResponse.builder()
                .token(jwtToken)
                .role(user.getRole().name())
                .build();
    }

    public void changePassword(String username, ChangePasswordRequest request) {
        User user = repository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            throw new RuntimeException("Current password is incorrect");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        repository.save(user);
    }

    public void forgotPassword(ForgotPasswordRequest request) {
        User user = repository.findByUsername(request.getEmail())
                .orElseGet(() -> repository.findAll().stream()
                        .filter(u -> u.getEmail().equalsIgnoreCase(request.getEmail()))
                        .findFirst()
                        .orElseThrow(() -> new RuntimeException("User not found")));

        String token = java.util.UUID.randomUUID().toString();
        user.setResetToken(token);
        user.setResetTokenExpiresAt(java.time.Instant.now().plusSeconds(3600));
        repository.save(user);

        String resetLink = frontendUrl + "/reset-password?token=" + token;
        String subject = "Reset your LeaveApp password";
        String body = "We received a request to reset your LeaveApp password.\n\n" +
                "Username: " + user.getUsername() + "\n" +
                "Reset link (valid for 60 minutes):\n" +
                resetLink + "\n\n" +
                "If you did not request this, you can safely ignore this email and your password will remain unchanged.";
        emailService.sendEmail(user.getEmail(), subject, body);
    }

    public void resetPassword(ResetPasswordRequest request) {
        User user = repository.findAll().stream()
                .filter(u -> request.getToken().equals(u.getResetToken()))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Invalid reset token"));

        if (user.getResetTokenExpiresAt() == null || user.getResetTokenExpiresAt().isBefore(java.time.Instant.now())) {
            throw new RuntimeException("Reset token has expired");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        user.setResetToken(null);
        user.setResetTokenExpiresAt(null);
        repository.save(user);
    }
}
