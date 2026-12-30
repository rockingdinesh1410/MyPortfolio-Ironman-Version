package com.portfolio.backend.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

@Entity
@Table(name = "projects")
public class Project {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Project title is required.")
    @Size(max = 200, message = "Title must be at most 200 characters.")
    @Column(nullable = false, length = 200)
    private String title;

    @NotBlank(message = "Project type/category is required.")
    @Size(max = 100, message = "Type must be at most 100 characters.")
    @Column(nullable = false, length = 100)
    private String type;

    @NotBlank(message = "Project description is required.")
    @Size(max = 4000, message = "Description must be at most 4000 characters.")
    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    @NotBlank(message = "Tech stack is required.")
    @Size(max = 500, message = "Tech stack must be at most 500 characters.")
    @Column(name = "tech_stack", nullable = false, length = 500)
    private String techStack;

    @Size(max = 100)
    @Column(name = "icon_class", length = 100)
    private String iconClass = "fa-solid fa-code";

    @Size(max = 500)
    @Column(name = "repo_url", length = 500)
    private String repoUrl = "";

    @Size(max = 500)
    @Column(name = "live_url", length = 500)
    private String liveUrl = "";

    @Column(nullable = false)
    private boolean featured = false;

    @Column(name = "display_order", nullable = false)
    private int displayOrder = 0;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    public Project() {}

    public Project(String title, String type, String description, String techStack,
                   String iconClass, String repoUrl, String liveUrl, boolean featured, int displayOrder) {
        this.title = title;
        this.type = type;
        this.description = description;
        this.techStack = techStack;
        this.iconClass = iconClass;
        this.repoUrl = repoUrl;
        this.liveUrl = liveUrl;
        this.featured = featured;
        this.displayOrder = displayOrder;
    }

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getTechStack() { return techStack; }
    public void setTechStack(String techStack) { this.techStack = techStack; }

    public String getIconClass() { return iconClass; }
    public void setIconClass(String iconClass) { this.iconClass = iconClass; }

    public String getRepoUrl() { return repoUrl; }
    public void setRepoUrl(String repoUrl) { this.repoUrl = repoUrl; }

    public String getLiveUrl() { return liveUrl; }
    public void setLiveUrl(String liveUrl) { this.liveUrl = liveUrl; }

    public boolean isFeatured() { return featured; }
    public void setFeatured(boolean featured) { this.featured = featured; }

    public int getDisplayOrder() { return displayOrder; }
    public void setDisplayOrder(int displayOrder) { this.displayOrder = displayOrder; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
