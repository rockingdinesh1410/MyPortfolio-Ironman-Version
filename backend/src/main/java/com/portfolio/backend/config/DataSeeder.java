package com.portfolio.backend.config;

import com.portfolio.backend.model.Experience;
import com.portfolio.backend.model.Project;
import com.portfolio.backend.model.Skill;
import com.portfolio.backend.repository.ExperienceRepository;
import com.portfolio.backend.repository.ProjectRepository;
import com.portfolio.backend.repository.SkillRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private final ProjectRepository projectRepository;
    private final SkillRepository skillRepository;
    private final ExperienceRepository experienceRepository;

    public DataSeeder(
            ProjectRepository projectRepository,
            SkillRepository skillRepository,
            ExperienceRepository experienceRepository) {
        this.projectRepository = projectRepository;
        this.skillRepository = skillRepository;
        this.experienceRepository = experienceRepository;
    }

    @Override
    public void run(String... args) {
        seedProjects();
        seedSkills();
        seedExperiences();
    }

    private void seedProjects() {
        if (projectRepository.count() > 0) {
            return;
        }
        projectRepository.saveAll(List.of(
                new Project(
                        "THAMIZHRA - Intelligent Tamilnadu’s Tourism Ecosystem",
                        "MICROSERVICES PLATFORM",
                        "Built a Spring Boot microservices platform for tourists and local businesses with JWT, RBAC and Docker. Implemented 10+ Innovative features: QR provider verification, recommendations, itinerary planning, pricing, booking, complaints, analytics..etc",
                        "Java, Spring Boot, Hibernate, MySQL, Microservices, JWT, HTML, CSS, JS, Bootstrap",
                        "fa-solid fa-gopuram",
                        "",
                        "",
                        true,
                        1
                ),
                new Project(
                        "URBANSYNC - Public Issue Reporting & Management System",
                        "CIVIC TECH FULL-STACK APP",
                        "Engineered a full-stack civic issue management platform enabling citizens to report and track public infrastructure problems, including potholes, waste disposal, water leakage, and drainage issues. Integrated RESTful APIs, GPS-based location mapping, image uploads, real-time status tracking, and an administrative dashboard using React.js, Java, Spring Boot, Hibernate, and MySQL.",
                        "Java, Spring Boot, Hibernate, MySQL, JWT, React.Js",
                        "fa-solid fa-city",
                        "",
                        "",
                        true,
                        2
                ),
                new Project(
                        "NUTRIBRIDGE – Surplus Food Rescue, Safety & Nutrition Equity Platform",
                        "JAVA FULL-STACK PLATFORM",
                        "Developed a Java Full Stack platform connecting food donors, NGOs, and community kitchens, integrating intelligent food matching, expiry-time validation, food safety risk scoring, dietary preference matching, route optimization, and real-time delivery tracking to minimize food waste and improve food accessibility.",
                        "Java, Spring Boot, Hibernate, MySQL, JWT, React.Js",
                        "fa-solid fa-hand-holding-heart",
                        "",
                        "",
                        true,
                        3
                ),
                new Project(
                        "Hospital Management System (Console based)",
                        "CORE JAVA CONSOLE APP",
                        "Console-based healthcare management application built in Core Java using Object-Oriented Programming (OOP) principles. Simulates patient registration, doctor appointment scheduling, record management, and automated medical bill calculation.",
                        "Java Core, OOP, Console UI, Data Structures",
                        "fa-solid fa-hospital-user",
                        "",
                        "",
                        false,
                        4
                ),
                new Project(
                        "BookMyShow Clone",
                        "FULL-STACK WEB APP",
                        "Interactive movie ticketing portal clone allowing users to browse latest movies, filter showtimes, select theater seats, and complete simulated ticket bookings with a responsive web interface and MySQL database integration.",
                        "Java, HTML5 / CSS3, JavaScript, Bootstrap, MySQL",
                        "fa-solid fa-ticket",
                        "",
                        "",
                        false,
                        5
                ),
                new Project(
                        "ATM Machine Simulation",
                        "CORE JAVA CONSOLE APP",
                        "Developed a Java console application simulating complete ATM banking operations including PIN authentication, account balance inquiry, deposit processing, and cash withdrawal using object-oriented programming principles.",
                        "Java Core, OOP, Console UI",
                        "fa-solid fa-vault",
                        "",
                        "",
                        false,
                        6
                )
        ));
    }

    private void seedSkills() {
        if (skillRepository.count() > 0) {
            return;
        }
        skillRepository.saveAll(List.of(
                new Skill(
                        "JAVA & SPRING BOOT",
                        "Core Java • Spring Boot • Spring MVC • Hibernate/JPA • JUnit • Maven",
                        95,
                        "EXPERT",
                        "fa-brands fa-java",
                        "CARD",
                        1
                ),
                new Skill(
                        "ARCHITECTURE & APIS",
                        "Microservices • REST APIs • JWT & RBAC • MVC Architecture • OOP Principles",
                        92,
                        "EXPERT",
                        "fa-solid fa-diagram-project",
                        "CARD",
                        2
                ),
                new Skill(
                        "DATABASE & DEVOPS",
                        "MySQL • SQL Queries • Docker • CI/CD Pipelines • AWS Cloud",
                        90,
                        "ADVANCED",
                        "fa-solid fa-database",
                        "CARD",
                        3
                ),
                new Skill(
                        "WEB & ANALYTICS",
                        "React.js • HTML5 • CSS3 • JavaScript • Bootstrap • Power BI",
                        90,
                        "ADVANCED",
                        "fa-solid fa-code",
                        "CARD",
                        4
                ),
                new Skill("JAVA", "", 95, "EXPERT", "fa-brands fa-java", "CLOUD", 10),
                new Skill("SPRING BOOT", "", 95, "EXPERT", "fa-solid fa-leaf", "CLOUD", 11),
                new Skill("SPRING MVC", "", 90, "ADVANCED", "fa-solid fa-layer-group", "CLOUD", 12),
                new Skill("HIBERNATE/JPA", "", 90, "ADVANCED", "fa-solid fa-database", "CLOUD", 13),
                new Skill("MICROSERVICES", "", 88, "ADVANCED", "fa-solid fa-cubes", "CLOUD", 14),
                new Skill("JWT / RBAC", "", 88, "ADVANCED", "fa-solid fa-shield-halved", "CLOUD", 15),
                new Skill("REST APIS", "", 92, "EXPERT", "fa-solid fa-plug", "CLOUD", 16),
                new Skill("MYSQL", "", 90, "ADVANCED", "fa-solid fa-table", "CLOUD", 17),
                new Skill("REACT.JS", "", 85, "ADVANCED", "fa-brands fa-react", "CLOUD", 18),
                new Skill("DOCKER", "", 82, "ADVANCED", "fa-brands fa-docker", "CLOUD", 19),
                new Skill("JUNIT", "", 85, "ADVANCED", "fa-solid fa-vial", "CLOUD", 20),
                new Skill("MAVEN", "", 88, "ADVANCED", "fa-solid fa-gears", "CLOUD", 21),
                new Skill("CI/CD PIPELINES", "", 84, "ADVANCED", "fa-solid fa-infinity", "CLOUD", 22),
                new Skill("AWS CLOUD", "", 78, "PROFICIENT", "fa-brands fa-aws", "CLOUD", 23),
                new Skill("JAVASCRIPT", "", 88, "ADVANCED", "fa-brands fa-js", "CLOUD", 24),
                new Skill("HTML5 / CSS3", "", 90, "ADVANCED", "fa-brands fa-html5", "CLOUD", 25),
                new Skill("BOOTSTRAP", "", 88, "ADVANCED", "fa-brands fa-bootstrap", "CLOUD", 26),
                new Skill("POWER BI", "", 82, "ADVANCED", "fa-solid fa-chart-pie", "CLOUD", 27),
                new Skill("GIT / GITHUB", "", 90, "ADVANCED", "fa-brands fa-git-alt", "CLOUD", 28),
                new Skill("POSTMAN", "", 90, "ADVANCED", "fa-solid fa-paper-plane", "CLOUD", 29),
                new Skill("INTELLIJ / VS CODE", "", 92, "EXPERT", "fa-solid fa-laptop-code", "CLOUD", 30),
                new Skill("AGILE / SCRUM", "", 85, "ADVANCED", "fa-solid fa-people-group", "CLOUD", 31)
        ));
    }

    private void seedExperiences() {
        if (experienceRepository.count() > 0) {
            return;
        }
        experienceRepository.saveAll(List.of(
                new Experience(
                        "PYTHON FULL-STACK DEVELOPER INTERN",
                        "Altruisty Innovation Pvt. Ltd",
                        "JUL 2025 — AUG 2025",
                        "CHENNAI",
                        "Developed full-stack web applications using Python, Django, Flask, and MySQL, supporting 4+ core application modules. Implemented seamless backend integration and automated CRUD operations, reducing manual data-entry effort by 30%.",
                        "Python, Django, Flask, MySQL, CRUD Workflows",
                        "EXPERIENCE",
                        "fa-solid fa-code",
                        1
                ),
                new Experience(
                        "JAVA PROGRAMMING INTERN",
                        "Algonive Tech",
                        "JAN 2026 — FEB 2026",
                        "BENGALURU",
                        "Developed core Java applications using Object-Oriented Programming (OOP) principles, engineered custom data structures with Java Collections framework, optimized database queries with MySQL, and built modular backend components.",
                        "Core Java, OOP, Java Collections, MySQL, Data Structures",
                        "EXPERIENCE",
                        "fa-solid fa-laptop-code",
                        2
                ),
                new Experience(
                        "JAVA FULLSTACK DEVELOPMENT",
                        "EduSkills Foundation",
                        "AUG 2026 — OCT 2026",
                        "VIRTUAL",
                        "Developed scalable Java applications using Spring Boot, Hibernate, ORM and MySQL. Also worked on Docker and Kubernetes for containerization, engineered custom data structures with Java Collections framework, optimized database queries with MySQL, and built modular backend components.",
                        "Spring Boot, Hibernate, REST APIs, MySQL, Docker",
                        "EXPERIENCE",
                        "fa-solid fa-laptop-code",
                        3
                ),
                new Experience(
                        "B.TECH — COMPUTER SCIENCE & BUSINESS SYSTEMS",
                        "Mohamed Sathak AJ College of Engineering",
                        "2023 — 2027",
                        "CHENNAI",
                        "Specializing in software engineering, database management systems, algorithms, cloud basics, and enterprise application development. Maintaining a strong academic record with CGPA 7.99.",
                        "CGPA: 7.99, CSBS, Data Structures, Software Engineering",
                        "EDUCATION",
                        "fa-solid fa-graduation-cap",
                        4
                ),
                new Experience(
                        "HIGHER SECONDARY (COMPUTER SCIENCE)",
                        "C.S.I. Corley Hr. Sec. School",
                        "MAR 2022 — MAR 2023",
                        "CHENNAI",
                        "Completed higher secondary education with major focus on Computer Science and Mathematics, scoring 79%.",
                        "Score: 79%, Computer Science, Mathematics",
                        "EDUCATION",
                        "fa-solid fa-school",
                        5
                )
        ));
    }
}
