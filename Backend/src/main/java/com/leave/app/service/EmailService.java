package com.leave.app.service;

public interface EmailService {
    void sendEmail(String to, String subject, String text);
}
