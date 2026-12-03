package com.spongs.api.service;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.spongs.api.model.PasswordResetToken;
import com.spongs.api.model.UserAccount;
import com.spongs.api.repository.PasswordResetTokenRepository;
import com.spongs.api.repository.UserAccountRepository;

@Service
public class PasswordResetService {

    private static final long TOKEN_EXPIRATION_MINUTES = 30;

    private final UserAccountRepository userAccountRepository;
    private final PasswordResetTokenRepository tokenRepository;
    private final EmailService emailService;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.frontend.url}")
    private String frontendUrl;

    public PasswordResetService(
            UserAccountRepository userAccountRepository,
            PasswordResetTokenRepository tokenRepository,
            EmailService emailService,
            PasswordEncoder passwordEncoder) {
        this.userAccountRepository = userAccountRepository;
        this.tokenRepository = tokenRepository;
        this.emailService = emailService;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public void requestPasswordReset(String email) {
        Optional<UserAccount> userOpt = userAccountRepository.findByEmail(email);

        if (userOpt.isEmpty()) {
            return; // não revela se o e-mail existe
        }

        UserAccount user = userOpt.get();

        tokenRepository.deleteByUser_Id(user.getId());

        String token = UUID.randomUUID().toString();
        Instant expiry = Instant.now().plusSeconds(TOKEN_EXPIRATION_MINUTES * 60);

        tokenRepository.save(new PasswordResetToken(token, user, expiry));

        String resetLink = frontendUrl + "/reset-password?token=" + token;
        emailService.sendPasswordResetEmail(user.getEmail(), resetLink);
    }

    @Transactional
    public void resetPassword(String token, String newPassword) {
        PasswordResetToken resetToken = tokenRepository.findByToken(token)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid token."));

        if (resetToken.getExpiryDate().isBefore(Instant.now())) {
            tokenRepository.delete(resetToken);
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Token expired.");
        }

UserAccount user = resetToken.getUser();
user.changePassword(passwordEncoder.encode(newPassword));
userAccountRepository.save(user);

        tokenRepository.delete(resetToken);
    }
}