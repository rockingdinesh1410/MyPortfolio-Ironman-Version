package com.portfolio.backend.controller;

import com.portfolio.backend.model.Experience;
import com.portfolio.backend.model.Project;
import com.portfolio.backend.model.Skill;
import com.portfolio.backend.service.PortfolioService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class PublicPortfolioController {

    private final PortfolioService portfolioService;

    public PublicPortfolioController(PortfolioService portfolioService) {
        this.portfolioService = portfolioService;
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> health() {
        Map<String, Object> body = new HashMap<>();
        body.put("status", "online");
        body.put("service", "portfolio-backend");
        return ResponseEntity.ok(body);
    }

    @GetMapping("/portfolio")
    public ResponseEntity<Map<String, Object>> getPortfolioData() {
        List<Project> projects = portfolioService.getAllProjects();
        List<Skill> skillCards = portfolioService.getSkillsByGroup("CARD");
        List<Skill> techCloud = portfolioService.getSkillsByGroup("CLOUD");
        List<Experience> experiences = portfolioService.getAllExperiences();

        Map<String, Object> data = new HashMap<>();
        data.put("projects", projects);
        data.put("skillCards", skillCards);
        data.put("techCloud", techCloud);
        data.put("experiences", experiences);

        Map<String, Object> response = new HashMap<>();
        response.put("status", "success");
        response.put("data", data);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/projects")
    public ResponseEntity<Map<String, Object>> getProjects() {
        return okList(portfolioService.getAllProjects());
    }

    @GetMapping("/skills")
    public ResponseEntity<Map<String, Object>> getSkills() {
        return okList(portfolioService.getAllSkills());
    }

    @GetMapping("/experiences")
    public ResponseEntity<Map<String, Object>> getExperiences() {
        return okList(portfolioService.getAllExperiences());
    }

    private ResponseEntity<Map<String, Object>> okList(List<?> items) {
        Map<String, Object> response = new HashMap<>();
        response.put("status", "success");
        response.put("count", items.size());
        response.put("data", items);
        return ResponseEntity.ok(response);
    }
}
