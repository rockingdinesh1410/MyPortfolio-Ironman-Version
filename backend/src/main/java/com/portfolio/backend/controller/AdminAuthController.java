package com.portfolio.backend.controller;

import com.portfolio.backend.service.AdminAuthService;
import com.portfolio.backend.service.AdminAuthService.LoginResult;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminAuthController {

    private final AdminAuthService authService;

    public AdminAuthController(AdminAuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(
            @RequestBody Map<String, String> payload,
            HttpServletRequest request) {

        String passcode = payload != null ? payload.getOrDefault("passcode", "") : "";
        String clientIp = request.getRemoteAddr();
        LoginResult result = authService.authenticate(passcode, clientIp);

        Map<String, Object> response = new HashMap<>();
        if (result.locked()) {
            response.put("status", "locked");
            response.put("message", "Too many invalid attempts. Please wait " + result.retryAfterSeconds() + " seconds.");
            response.put("retryAfterSeconds", result.retryAfterSeconds());
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).body(response);
        }

        if (!result.authenticated()) {
            response.put("status", "error");
            String msg = result.remainingAttempts() > 0
                    ? "Invalid passcode. " + result.remainingAttempts() + " attempt(s) remaining."
                    : "Too many invalid attempts. Locked for " + result.retryAfterSeconds() + " seconds.";
            response.put("message", msg);
            response.put("remainingAttempts", result.remainingAttempts());
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
        }

        response.put("status", "success");
        response.put("message", "Access granted.");
        response.put("token", result.token());
        response.put("expiresInSeconds", result.expiresInSeconds());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/verify")
    public ResponseEntity<Map<String, Object>> verify() {
        Map<String, Object> response = new HashMap<>();
        response.put("status", "success");
        response.put("authenticated", true);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/logout")
    public ResponseEntity<Map<String, Object>> logout(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @RequestHeader(value = "X-Admin-Token", required = false) String tokenHeader) {

        String token = authService.extractBearerToken(authHeader);
        if (token == null || token.isBlank()) {
            token = tokenHeader;
        }
        authService.revokeToken(token);

        Map<String, Object> response = new HashMap<>();
        response.put("status", "success");
        response.put("message", "Logged out successfully.");
        return ResponseEntity.ok(response);
    }
}
