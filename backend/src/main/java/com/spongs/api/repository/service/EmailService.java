package com.spongs.api.service;

import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private final JavaMailSender mailSender;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendPasswordResetEmail(String to, String resetLink) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom("noreply@spongs.com"); // Ou use o mesmo do properties
        message.setTo(to);
        message.setSubject("Redefinição de Senha - SP ONGs");
        message.setText("Olá,\n\n" +
                "Você solicitou a redefinição de sua senha.\n" +
                "Clique no link abaixo para criar uma nova senha:\n\n" +
                resetLink + "\n\n" +
                "Este link expira em 30 minutos.\n" +
                "Se você não solicitou isso, ignore este e-mail.");
        
        mailSender.send(message);
    }
}