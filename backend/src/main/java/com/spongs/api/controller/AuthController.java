package com.spongs.api.controller;

// Framework
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.security.web.authentication.logout.SecurityContextLogoutHandler;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

// Repository
import com.spongs.api.repository.UserAccountRepository;

// Service
import com.spongs.api.service.PasswordResetService;

// DTO
import com.spongs.api.dto.CsrfResponse;
import com.spongs.api.dto.LoginResponse;
import com.spongs.api.dto.LoginRequest;
import com.spongs.api.dto.ForgotPasswordRequest;
import com.spongs.api.dto.ResetPasswordRequest;
import com.spongs.api.dto.ChangePasswordRequest;
import com.spongs.api.dto.ChangeEmailRequest;

// Model
import com.spongs.api.model.UserAccount;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
	private final AuthenticationManager authenticationManager;
	private final SecurityContextRepository securityContextRepository;
	private final UserAccountRepository userAccountRepository;
	private final PasswordResetService passwordResetService;
	private final PasswordEncoder passwordEncoder;

	public AuthController(
			AuthenticationManager authenticationManager,
			SecurityContextRepository securityContextRepository,
			UserAccountRepository userAccountRepository,
			PasswordResetService passwordResetService,
			PasswordEncoder passwordEncoder) {
		this.authenticationManager = authenticationManager;
		this.securityContextRepository = securityContextRepository;
		this.userAccountRepository = userAccountRepository;
		this.passwordResetService = passwordResetService;
		this.passwordEncoder = passwordEncoder;
	}

	@GetMapping("/csrf")
	public CsrfResponse getCsrfResponse(CsrfToken csrfToken) {
		return new CsrfResponse(csrfToken.getToken());
	}

	@PostMapping("/login")
	public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request, HttpServletRequest httpRequest,
			HttpServletResponse httpResponse) {
		String email = request.email().trim().toLowerCase(java.util.Locale.ROOT);

		final Authentication authentication;

		try {
			authentication = authenticationManager
					.authenticate(new UsernamePasswordAuthenticationToken(email, request.password()));
		} catch (AuthenticationException exception) {
			return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
					.body(java.util.Map.of("message", "Invalid email or password."));
		}

		// Change session ID after authentication
		if (httpRequest.getSession(false) != null) {
			httpRequest.changeSessionId();
		}

		SecurityContext context = SecurityContextHolder.createEmptyContext();

		context.setAuthentication(authentication);
		SecurityContextHolder.setContext(context);

		// Save authentication
		securityContextRepository.saveContext(context, httpRequest, httpResponse);

		UserAccount account = userAccountRepository.findByEmail(email).orElseThrow();

		Long ongId = account.getOng() == null ? null : account.getOng().getId();

		return ResponseEntity.ok(new LoginResponse(account.getEmail(), account.getRole(), ongId));
	}

	@GetMapping("/me")
	public LoginResponse getCurrentAccount(@AuthenticationPrincipal UserDetails principal) {
		UserAccount account = userAccountRepository.findByEmail(principal.getUsername()).orElseThrow();

		Long ongId = account.getOng() == null ? null : account.getOng().getId();

		return new LoginResponse(account.getEmail(), account.getRole(), ongId);
	}

	@PostMapping("/logout")
	public ResponseEntity<Void> logout(HttpServletRequest request, HttpServletResponse response,
			Authentication authentication) {
		new SecurityContextLogoutHandler().logout(request, response, authentication);

		return ResponseEntity.noContent().build();
	}

	// ---------------------------------------------------------------
	// Password reset endpoints (deslogado)
	// ---------------------------------------------------------------

	@PostMapping("/forgot-password")
	public ResponseEntity<?> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
		passwordResetService.requestPasswordReset(request.email());

		// Always return 200 to avoid leaking which emails are registered
		return ResponseEntity.ok(java.util.Map.of(
				"message", "If the email is registered, you will receive reset instructions."));
	}

	@PostMapping("/reset-password")
	public ResponseEntity<?> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
		passwordResetService.resetPassword(request.token(), request.newPassword());

		return ResponseEntity.ok(java.util.Map.of("message", "Password changed successfully."));
	}

	// ---------------------------------------------------------------
	// Logged-in account update endpoints (logado)
	// ---------------------------------------------------------------

	@PostMapping("/change-password")
	public ResponseEntity<?> changePassword(
			@Valid @RequestBody ChangePasswordRequest request,
			@AuthenticationPrincipal UserDetails principal) {

		UserAccount account = userAccountRepository.findByEmail(principal.getUsername()).orElseThrow();

		if (!passwordEncoder.matches(request.currentPassword(), account.getPasswordHash())) {
			return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
					.body(java.util.Map.of("message", "Senha atual incorreta."));
		}

		account.changePassword(passwordEncoder.encode(request.newPassword()));
		userAccountRepository.save(account);

		return ResponseEntity.ok(java.util.Map.of("message", "Senha atualizada."));
	}

	@PostMapping("/change-email")
	public ResponseEntity<?> changeEmail(
			@Valid @RequestBody ChangeEmailRequest request,
			@AuthenticationPrincipal UserDetails principal) {

		UserAccount account = userAccountRepository.findByEmail(principal.getUsername()).orElseThrow();

		if (!passwordEncoder.matches(request.currentPassword(), account.getPasswordHash())) {
			return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
					.body(java.util.Map.of("message", "Senha atual incorreta."));
		}

		if (userAccountRepository.findByEmail(request.newEmail()).isPresent()) {
			return ResponseEntity.status(HttpStatus.CONFLICT)
					.body(java.util.Map.of("message", "E-mail já cadastrado."));
		}

		account.changeEmail(request.newEmail());
		userAccountRepository.save(account);

		return ResponseEntity.ok(java.util.Map.of("message", "E-mail atualizado."));
	}

	
}