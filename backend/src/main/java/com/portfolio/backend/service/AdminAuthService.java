package com.portfolio.backend.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class AdminAuthService {

    private static final int MAX_FAILED_ATTEMPTS = 5;
    private static final long LOCKOUT_SECONDS = 60;

    private final byte[] expectedPasscodeHash;
    private final long sessionDurationSeconds;
    private final SecureRandom secureRandom = new SecureRandom();

    private final Map<String, Instant> activeTokens = new ConcurrentHashMap<>();
    private final Map<String, AttemptInfo> failedAttempts = new ConcurrentHashMap<>();

    public AdminAuthService(
            @Value("${portfolio.admin.passcode:DK@Admin2026}") String passcode,
            @Value("${portfolio.admin.session-hours:8}") long sessionHours) {
        this.expectedPasscodeHash = sha256(passcode == null ? "" : passcode);
        this.sessionDurationSeconds = Math.max(1, sessionHours) * 3600L;
    }

    public LoginResult authenticate(String passcode, String clientIp) {
        cleanupExpired();
        String key = (clientIp == null || clientIp.isBlank()) ? "unknown" : clientIp;

        AttemptInfo info = failedAttempts.get(key);
        if (info != null && info.lockedUntil != null && Instant.now().isBefore(info.lockedUntil)) {
            long waitSeconds = info.lockedUntil.getEpochSecond() - Instant.now().getEpochSecond();
            return LoginResult.locked(Math.max(1, waitSeconds));
        }

        if (passcode == null || passcode.isEmpty()) {
            return LoginResult.invalid(recordFailure(key));
        }

        byte[] providedHash = sha256(passcode);
        if (MessageDigest.isEqual(expectedPasscodeHash, providedHash)) {
            failedAttempts.remove(key);
            String token = generateToken();
            Instant expiresAt = Instant.now().plusSeconds(sessionDurationSeconds);
            activeTokens.put(token, expiresAt);
            return LoginResult.success(token, sessionDurationSeconds);
        }

        return LoginResult.invalid(recordFailure(key));
    }

    public boolean isValidToken(String token) {
        if (token == null || token.isBlank()) {
            return false;
        }
        Instant expiresAt = activeTokens.get(token);
        if (expiresAt == null) {
            return false;
        }
        if (Instant.now().isAfter(expiresAt)) {
            activeTokens.remove(token);
            return false;
        }
        return true;
    }

    public void revokeToken(String token) {
        if (token != null && !token.isBlank()) {
            activeTokens.remove(token);
        }
    }

    public String extractBearerToken(String authorizationHeader) {
        if (authorizationHeader == null) {
            return null;
        }
        String trimmed = authorizationHeader.trim();
        if (trimmed.toLowerCase().startsWith("bearer ")) {
            return trimmed.substring(7).trim();
        }
        return null;
    }

    private int recordFailure(String key) {
        AttemptInfo info = failedAttempts.computeIfAbsent(key, k -> new AttemptInfo());
        if (info.lockedUntil != null && Instant.now().isAfter(info.lockedUntil)) {
            info.count = 0;
            info.lockedUntil = null;
        }
        info.count++;
        if (info.count >= MAX_FAILED_ATTEMPTS) {
            info.lockedUntil = Instant.now().plusSeconds(LOCKOUT_SECONDS);
            info.count = 0;
            return 0;
        }
        return MAX_FAILED_ATTEMPTS - info.count;
    }

    private void cleanupExpired() {
        Instant now = Instant.now();
        activeTokens.entrySet().removeIf(entry -> now.isAfter(entry.getValue()));
    }

    private String generateToken() {
        byte[] randomBytes = new byte[32];
        secureRandom.nextBytes(randomBytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(randomBytes);
    }

    private static byte[] sha256(String value) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            return digest.digest(value.getBytes(StandardCharsets.UTF_8));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 algorithm not available", e);
        }
    }

    private static class AttemptInfo {
        int count = 0;
        Instant lockedUntil = null;
    }

    public record LoginResult(boolean authenticated, boolean locked, String token,
                              long expiresInSeconds, int remainingAttempts, long retryAfterSeconds) {
        public static LoginResult success(String token, long expiresInSeconds) {
            return new LoginResult(true, false, token, expiresInSeconds, MAX_FAILED_ATTEMPTS, 0);
        }

        public static LoginResult invalid(int remainingAttempts) {
            return new LoginResult(false, false, null, 0, remainingAttempts, remainingAttempts == 0 ? LOCKOUT_SECONDS : 0);
        }

        public static LoginResult locked(long retryAfterSeconds) {
            return new LoginResult(false, true, null, 0, 0, retryAfterSeconds);
        }
    }
}
