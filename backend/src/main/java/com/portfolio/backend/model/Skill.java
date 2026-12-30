package com.portfolio.backend.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

@Entity
@Table(name = "skills")
public class Skill {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Skill category or name is required.")
    @Size(max = 120, message = "Category must be at most 120 characters.")
    @Column(nullable = false, length = 120)
    private String category;

    @Size(max = 500, message = "Items must be at most 500 characters.")
    @Column(length = 500)
    private String items = "";

    @Min(value = 0, message = "Proficiency must be between 0 and 100.")
    @Max(value = 100, message = "Proficiency must be between 0 and 100.")
    @Column(nullable = false)
    private int proficiency = 80;

    @Size(max = 40)
    @Column(name = "level_label", length = 40)
    private String levelLabel = "PROFICIENT";

    @Size(max = 100)
    @Column(name = "icon_class", length = 100)
    private String iconClass = "fa-solid fa-code";

    /**
     * CARD  = Main animated skill card
     * CLOUD = Tech cloud pill badge
     */
    @NotBlank(message = "Tag group is required (CARD or CLOUD).")
    @Size(max = 20)
    @Column(name = "tag_group", nullable = false, length = 20)
    private String tagGroup = "CARD";

    @Column(name = "display_order", nullable = false)
    private int displayOrder = 0;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    public Skill() {}

    public Skill(String category, String items, int proficiency, String levelLabel,
                 String iconClass, String tagGroup, int displayOrder) {
        this.category = category;
        this.items = items;
        this.proficiency = proficiency;
        this.levelLabel = levelLabel;
        this.iconClass = iconClass;
        this.tagGroup = tagGroup;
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

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getItems() { return items; }
    public void setItems(String items) { this.items = items; }

    public int getProficiency() { return proficiency; }
    public void setProficiency(int proficiency) { this.proficiency = proficiency; }

    public String getLevelLabel() { return levelLabel; }
    public void setLevelLabel(String levelLabel) { this.levelLabel = levelLabel; }

    public String getIconClass() { return iconClass; }
    public void setIconClass(String iconClass) { this.iconClass = iconClass; }

    public String getTagGroup() { return tagGroup; }
    public void setTagGroup(String tagGroup) { this.tagGroup = tagGroup; }

    public int getDisplayOrder() { return displayOrder; }
    public void setDisplayOrder(int displayOrder) { this.displayOrder = displayOrder; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
