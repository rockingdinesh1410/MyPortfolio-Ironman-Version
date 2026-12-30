package com.portfolio.backend.controller;

import com.portfolio.backend.model.ContactMessage;
import com.portfolio.backend.service.ContactService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/contact")
public class ContactController {

    private final ContactService contactService;

    public ContactController(ContactService contactService) {
        this.contactService = contactService;
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> submitContact(@Valid @RequestBody ContactMessage request) {
        ContactMessage saved = contactService.saveMessage(request);

        Map<String, Object> response = new HashMap<>();
        response.put("status", "success");
        response.put("message", "Transmission delivered successfully.");
        response.put("id", saved.getId());
        response.put("createdAt", saved.getCreatedAt().toString());
        return ResponseEntity.ok(response);
    }
}
