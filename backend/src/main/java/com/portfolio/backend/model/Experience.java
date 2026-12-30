package com.portfolio.backend.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

@Entity
@Table(name = "experiences")
public class Experience {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Role or degree title is required.")
    @Size(max = 180, message = "Role must be at most 180 characters.")
    @Column(nullable = false, length = 180)
    private String role;

    @NotBlank(message = "Organization or institution is required.")
    @Size(max = 180, message = "Organization must be at most 180 characters.")
    @Column(nullable = false, length = 180)
    private String organization;

    @NotBlank(message = "Date range is required.")
    @Size(max = 100, message = "Date range must be at most 100 characters.")
    @Column(name = "date_range", nullable = false, length = 100)
    private String dateRange;

    @Size(max = 100)
    @Column(length = 100)
    private String location = "";

    @NotBlank(message = "Description is required.")
    @Size(max = 4000, message = "Description must be at most 4000 characters.")
    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    @Size(max = 500)
    @Column(length = 500)
    private String tags = "";

    /**
     * EXPERIENCE or EDUCATION
     */
    @NotBlank(message = "Entry type is required (EXPERIENCE or EDUCATION).")
    @Size(max = 20)
    @Column(name = "entry_type", nullable = false, length = 20)
    private String entryType = "EXPERIENCE";

    @Size(max = 100)
    @Column(name = "icon_class", length = 100)
    private String iconClass = "fa-solid fa-laptop-code";

    @Column(name = "display_order", nullable = false)
    private int displayOrder = 0;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    public Experience() {}

    public Experience(String role, String organization, String dateRange, String location,
                      String description, String tags, String entryType, String iconClass, int displayOrder) {
        this.role = role;
        this.organization = organization;
        this.dateRange = dateRange;
        this.location = location;
        this.description = description;
        this.tags = tags;
        this.entryType = entryType;
        this.iconClass = iconClass;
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

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public String getOrganization() { return organization; }
    public void setOrganization(String organization) { this.organization = organization; }

    public String getDateRange() { return dateRange; }
    public void setDateRange(String dateRange) { this.dateRange = dateRange; }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getTags() { return tags; }
    public void setTags(String tags) { this.tags = tags; }

    public String getEntryType() { return entryType; }
    public void setEntryType(String entryType) { this.entryType = entryType; }

    public String getIconClass() { return iconClass; }
    public void setIconClass(String iconClass) { this.iconClass = iconClass; }

    public int getDisplayOrder() { return displayOrder; }
    public void setDisplayOrder(int displayOrder) { this.displayOrder = displayOrder; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
