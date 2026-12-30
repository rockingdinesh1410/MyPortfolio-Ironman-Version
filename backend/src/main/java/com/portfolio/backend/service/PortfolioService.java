package com.portfolio.backend.service;

import com.portfolio.backend.exception.ResourceNotFoundException;
import com.portfolio.backend.model.Experience;
import com.portfolio.backend.model.Project;
import com.portfolio.backend.model.Skill;
import com.portfolio.backend.repository.ExperienceRepository;
import com.portfolio.backend.repository.ProjectRepository;
import com.portfolio.backend.repository.SkillRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class PortfolioService {

    private final ProjectRepository projectRepository;
    private final SkillRepository skillRepository;
    private final ExperienceRepository experienceRepository;

    public PortfolioService(
            ProjectRepository projectRepository,
            SkillRepository skillRepository,
            ExperienceRepository experienceRepository) {
        this.projectRepository = projectRepository;
        this.skillRepository = skillRepository;
        this.experienceRepository = experienceRepository;
    }

    // ==================== PROJECTS ====================

    public List<Project> getAllProjects() {
        return projectRepository.findAllByOrderByDisplayOrderAscIdAsc();
    }

    public Project getProjectById(Long id) {
        return projectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found with id: " + id));
    }

    public Project createProject(Project req) {
        Project project = new Project();
        applyProjectFields(project, req);
        return projectRepository.save(project);
    }

    public Project updateProject(Long id, Project req) {
        Project existing = getProjectById(id);
        applyProjectFields(existing, req);
        return projectRepository.save(existing);
    }

    public void deleteProject(Long id) {
        Project existing = getProjectById(id);
        projectRepository.delete(existing);
    }

    public long countProjects() {
        return projectRepository.count();
    }

    private void applyProjectFields(Project target, Project source) {
        target.setTitle(source.getTitle().trim());
        target.setType(source.getType().trim().toUpperCase());
        target.setDescription(source.getDescription().trim());
        target.setTechStack(source.getTechStack().trim());
        target.setIconClass(blankOrDefault(source.getIconClass(), "fa-solid fa-code"));
        target.setRepoUrl(blankOrDefault(source.getRepoUrl(), ""));
        target.setLiveUrl(blankOrDefault(source.getLiveUrl(), ""));
        target.setFeatured(source.isFeatured());
        target.setDisplayOrder(source.getDisplayOrder());
    }

    // ==================== SKILLS ====================

    public List<Skill> getAllSkills() {
        return skillRepository.findAllByOrderByDisplayOrderAscIdAsc();
    }

    public List<Skill> getSkillsByGroup(String group) {
        return skillRepository.findByTagGroupOrderByDisplayOrderAscIdAsc(group.trim().toUpperCase());
    }

    public Skill getSkillById(Long id) {
        return skillRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Skill not found with id: " + id));
    }

    public Skill createSkill(Skill req) {
        Skill skill = new Skill();
        applySkillFields(skill, req);
        return skillRepository.save(skill);
    }

    public Skill updateSkill(Long id, Skill req) {
        Skill existing = getSkillById(id);
        applySkillFields(existing, req);
        return skillRepository.save(existing);
    }

    public void deleteSkill(Long id) {
        Skill existing = getSkillById(id);
        skillRepository.delete(existing);
    }

    public long countSkills() {
        return skillRepository.count();
    }

    private void applySkillFields(Skill target, Skill source) {
        String group = blankOrDefault(source.getTagGroup(), "CARD").toUpperCase();
        if (!group.equals("CARD") && !group.equals("CLOUD")) {
            throw new IllegalArgumentException("Skill tagGroup must be either CARD or CLOUD.");
        }
        target.setCategory(source.getCategory().trim());
        target.setItems(blankOrDefault(source.getItems(), ""));
        target.setProficiency(Math.max(0, Math.min(100, source.getProficiency())));
        target.setLevelLabel(blankOrDefault(source.getLevelLabel(), defaultLevel(target.getProficiency())).toUpperCase());
        target.setIconClass(blankOrDefault(source.getIconClass(), "fa-solid fa-code"));
        target.setTagGroup(group);
        target.setDisplayOrder(source.getDisplayOrder());
    }

    private String defaultLevel(int proficiency) {
        if (proficiency >= 90) return "EXPERT";
        if (proficiency >= 75) return "ADVANCED";
        if (proficiency >= 55) return "PROFICIENT";
        return "INTERMEDIATE";
    }

    // ==================== EXPERIENCE ====================

    public List<Experience> getAllExperiences() {
        return experienceRepository.findAllByOrderByDisplayOrderAscIdAsc();
    }

    public Experience getExperienceById(Long id) {
        return experienceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Experience entry not found with id: " + id));
    }

    public Experience createExperience(Experience req) {
        Experience exp = new Experience();
        applyExperienceFields(exp, req);
        return experienceRepository.save(exp);
    }

    public Experience updateExperience(Long id, Experience req) {
        Experience existing = getExperienceById(id);
        applyExperienceFields(existing, req);
        return experienceRepository.save(existing);
    }

    public void deleteExperience(Long id) {
        Experience existing = getExperienceById(id);
        experienceRepository.delete(existing);
    }

    public long countExperiences() {
        return experienceRepository.count();
    }

    private void applyExperienceFields(Experience target, Experience source) {
        String entryType = blankOrDefault(source.getEntryType(), "EXPERIENCE").toUpperCase();
        if (!entryType.equals("EXPERIENCE") && !entryType.equals("EDUCATION")) {
            throw new IllegalArgumentException("Experience entryType must be either EXPERIENCE or EDUCATION.");
        }
        target.setRole(source.getRole().trim());
        target.setOrganization(source.getOrganization().trim());
        target.setDateRange(source.getDateRange().trim());
        target.setLocation(blankOrDefault(source.getLocation(), ""));
        target.setDescription(source.getDescription().trim());
        target.setTags(blankOrDefault(source.getTags(), ""));
        target.setEntryType(entryType);
        target.setIconClass(blankOrDefault(source.getIconClass(),
                entryType.equals("EDUCATION") ? "fa-solid fa-graduation-cap" : "fa-solid fa-laptop-code"));
        target.setDisplayOrder(source.getDisplayOrder());
    }

    private String blankOrDefault(String value, String fallback) {
        return (value == null || value.trim().isEmpty()) ? fallback : value.trim();
    }
}
