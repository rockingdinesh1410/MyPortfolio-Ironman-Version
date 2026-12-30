package com.portfolio.backend.controller;

import com.portfolio.backend.model.ContactMessage;
import com.portfolio.backend.model.Experience;
import com.portfolio.backend.model.Project;
import com.portfolio.backend.model.Skill;
import com.portfolio.backend.service.ContactService;
import com.portfolio.backend.service.PortfolioService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final ContactService contactService;
    private final PortfolioService portfolioService;

    public AdminController(ContactService contactService, PortfolioService portfolioService) {
        this.contactService = contactService;
        this.portfolioService = portfolioService;
    }

    // ==================== DASHBOARD STATS ====================

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalContacts", contactService.countAll());
        stats.put("unreadContacts", contactService.countUnread());
        stats.put("totalProjects", portfolioService.countProjects());
        stats.put("totalSkills", portfolioService.countSkills());
        stats.put("totalExperiences", portfolioService.countExperiences());

        Map<String, Object> response = new HashMap<>();
        response.put("status", "success");
        response.put("data", stats);
        return ResponseEntity.ok(response);
    }

    // ==================== CONTACT RESPONSES ====================

    @GetMapping("/contacts")
    public ResponseEntity<Map<String, Object>> getAllContacts() {
        List<ContactMessage> messages = contactService.getAllMessages();
        Map<String, Object> response = new HashMap<>();
        response.put("status", "success");
        response.put("count", messages.size());
        response.put("unreadCount", contactService.countUnread());
        response.put("data", messages);
        return ResponseEntity.ok(response);
    }

    @PatchMapping("/contacts/{id}/read")
    public ResponseEntity<Map<String, Object>> updateContactReadStatus(
            @PathVariable Long id,
            @RequestBody Map<String, Boolean> body) {
        boolean read = body == null || body.getOrDefault("read", true);
        ContactMessage updated = contactService.setReadStatus(id, read);
        return okItem("Contact status updated.", updated);
    }

    @DeleteMapping("/contacts/{id}")
    public ResponseEntity<Map<String, Object>> deleteContact(@PathVariable Long id) {
        contactService.deleteMessage(id);
        return okMessage("Contact message deleted.");
    }

    // ==================== PROJECTS CRUD ====================

    @GetMapping("/projects")
    public ResponseEntity<Map<String, Object>> getProjects() {
        List<Project> items = portfolioService.getAllProjects();
        return okList(items);
    }

    @GetMapping("/projects/{id}")
    public ResponseEntity<Map<String, Object>> getProject(@PathVariable Long id) {
        return okItem("Project fetched.", portfolioService.getProjectById(id));
    }

    @PostMapping("/projects")
    public ResponseEntity<Map<String, Object>> createProject(@Valid @RequestBody Project request) {
        Project created = portfolioService.createProject(request);
        Map<String, Object> response = new HashMap<>();
        response.put("status", "success");
        response.put("message", "Project created successfully.");
        response.put("data", created);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PutMapping("/projects/{id}")
    public ResponseEntity<Map<String, Object>> updateProject(
            @PathVariable Long id,
            @Valid @RequestBody Project request) {
        Project updated = portfolioService.updateProject(id, request);
        return okItem("Project updated successfully.", updated);
    }

    @DeleteMapping("/projects/{id}")
    public ResponseEntity<Map<String, Object>> deleteProject(@PathVariable Long id) {
        portfolioService.deleteProject(id);
        return okMessage("Project deleted successfully.");
    }

    // ==================== SKILLS CRUD ====================

    @GetMapping("/skills")
    public ResponseEntity<Map<String, Object>> getSkills() {
        return okList(portfolioService.getAllSkills());
    }

    @GetMapping("/skills/{id}")
    public ResponseEntity<Map<String, Object>> getSkill(@PathVariable Long id) {
        return okItem("Skill fetched.", portfolioService.getSkillById(id));
    }

    @PostMapping("/skills")
    public ResponseEntity<Map<String, Object>> createSkill(@Valid @RequestBody Skill request) {
        Skill created = portfolioService.createSkill(request);
        Map<String, Object> response = new HashMap<>();
        response.put("status", "success");
        response.put("message", "Skill created successfully.");
        response.put("data", created);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PutMapping("/skills/{id}")
    public ResponseEntity<Map<String, Object>> updateSkill(
            @PathVariable Long id,
            @Valid @RequestBody Skill request) {
        Skill updated = portfolioService.updateSkill(id, request);
        return okItem("Skill updated successfully.", updated);
    }

    @DeleteMapping("/skills/{id}")
    public ResponseEntity<Map<String, Object>> deleteSkill(@PathVariable Long id) {
        portfolioService.deleteSkill(id);
        return okMessage("Skill deleted successfully.");
    }

    // ==================== EXPERIENCE CRUD ====================

    @GetMapping("/experiences")
    public ResponseEntity<Map<String, Object>> getExperiences() {
        return okList(portfolioService.getAllExperiences());
    }

    @GetMapping("/experiences/{id}")
    public ResponseEntity<Map<String, Object>> getExperience(@PathVariable Long id) {
        return okItem("Experience fetched.", portfolioService.getExperienceById(id));
    }

    @PostMapping("/experiences")
    public ResponseEntity<Map<String, Object>> createExperience(@Valid @RequestBody Experience request) {
        Experience created = portfolioService.createExperience(request);
        Map<String, Object> response = new HashMap<>();
        response.put("status", "success");
        response.put("message", "Experience entry created successfully.");
        response.put("data", created);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PutMapping("/experiences/{id}")
    public ResponseEntity<Map<String, Object>> updateExperience(
            @PathVariable Long id,
            @Valid @RequestBody Experience request) {
        Experience updated = portfolioService.updateExperience(id, request);
        return okItem("Experience entry updated successfully.", updated);
    }

    @DeleteMapping("/experiences/{id}")
    public ResponseEntity<Map<String, Object>> deleteExperience(@PathVariable Long id) {
        portfolioService.deleteExperience(id);
        return okMessage("Experience entry deleted successfully.");
    }

    // ==================== HELPERS ====================

    private ResponseEntity<Map<String, Object>> okList(List<?> list) {
        Map<String, Object> response = new HashMap<>();
        response.put("status", "success");
        response.put("count", list.size());
        response.put("data", list);
        return ResponseEntity.ok(response);
    }

    private ResponseEntity<Map<String, Object>> okItem(String message, Object item) {
        Map<String, Object> response = new HashMap<>();
        response.put("status", "success");
        response.put("message", message);
        response.put("data", item);
        return ResponseEntity.ok(response);
    }

    private ResponseEntity<Map<String, Object>> okMessage(String message) {
        Map<String, Object> response = new HashMap<>();
        response.put("status", "success");
        response.put("message", message);
        return ResponseEntity.ok(response);
    }
}
