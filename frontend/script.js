$(function () {
  const API_BASE = window.PORTFOLIO_API_BASE ||
    (window.location.protocol.startsWith("http") && window.location.port === "8080"
      ? "/api"
      : "http://localhost:8080/api");

  // Loader
  setTimeout(function () {
    $("#loader").addClass("hide");
  }, 1100);

  // Current year
  $("#year").text(new Date().getFullYear());

  // Safe HTML escaper to prevent XSS on dynamic content
  function escapeHtml(value) {
    if (value === null || value === undefined) return "";
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeUrl(url) {
    if (!url) return "";
    const trimmed = String(url).trim();
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    return "";
  }

  function showToast(message, type) {
    const toast = $("#toastMessage");
    const icon = toast.find("i");
    toast.find("span").text(message);
    if (type === "error") {
      icon.attr("class", "fa-solid fa-triangle-exclamation").css("color", "#ff4d5a");
      toast.css("border-color", "rgba(255, 31, 45, .55)");
    } else if (type === "warn") {
      icon.attr("class", "fa-solid fa-circle-info").css("color", "#ffb300");
      toast.css("border-color", "rgba(255, 179, 0, .55)");
    } else {
      icon.attr("class", "fa-solid fa-circle-check").css("color", "#35ff75");
      toast.css("border-color", "rgba(87, 244, 255, .35)");
    }
    toast.addClass("show");
    clearTimeout(toast.data("timer"));
    toast.data("timer", setTimeout(function () {
      toast.removeClass("show");
    }, 3800));
  }

  // Typing animation
  const roles = [
    "JAVA FULL-STACK DEVELOPER",
    "SPRING BOOT ENGINEER",
    "SOFTWARE ENGINEER",
    "REST API & MICROSERVICES BUILDER"
  ];
  let roleIndex = 0, charIndex = 0, deleting = false;

  function typeRole() {
    const current = roles[roleIndex];
    $(".typed-text").text(current.substring(0, charIndex));

    if (!deleting && charIndex < current.length) {
      charIndex++;
      setTimeout(typeRole, 65);
    } else if (!deleting && charIndex === current.length) {
      deleting = true;
      setTimeout(typeRole, 1400);
    } else if (deleting && charIndex > 0) {
      charIndex--;
      setTimeout(typeRole, 30);
    } else {
      deleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
      setTimeout(typeRole, 300);
    }
  }
  typeRole();

  // Navbar scroll state + active section
  const sections = $("section[id]");
  $(window).on("scroll", function () {
    const scroll = $(window).scrollTop();

    $("#mainNav").toggleClass("scrolled", scroll > 30);
    $("#backTop").toggleClass("show", scroll > 500);

    sections.each(function () {
      const top = $(this).offset().top - 130;
      const bottom = top + $(this).outerHeight();
      const id = $(this).attr("id");

      if (scroll >= top && scroll < bottom) {
        $(".nav-link").removeClass("active");
        $('.nav-link[href="#' + id + '"]').addClass("active");
      }
    });
  });

  // Smooth navigation
  $('a[href^="#"]').on("click", function (e) {
    const target = $(this).attr("href");
    if (target !== "#" && $(target).length) {
      e.preventDefault();
      $("html, body").animate({
        scrollTop: $(target).offset().top - 70
      }, 700);

      const menu = document.getElementById("navMenu");
      if (menu && menu.classList.contains("show")) {
        bootstrap.Collapse.getOrCreateInstance(menu).hide();
      }
    }
  });

  // Back to top
  $("#backTop").on("click", function () {
    $("html, body").animate({ scrollTop: 0 }, 700);
  });

  // =========================================================
  // UPGRADED SKILLS ANIMATIONS (rings, counters, 3D tilt, cloud stagger)
  // =========================================================
  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function animateCounter(el, target) {
    if (el.dataset.counted === "1") return;
    el.dataset.counted = "1";
    const end = Math.max(0, Math.min(100, parseInt(target, 10) || 0));
    if (reducedMotion) {
      el.textContent = String(end);
      return;
    }
    const duration = 1200;
    const startTime = performance.now();
    function tick(now) {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = String(Math.round(end * eased));
      if (progress < 1) {
        requestAnimationFrame(tick);
      }
    }
    requestAnimationFrame(tick);
  }

  function bindSkillInteractions() {
    const cards = document.querySelectorAll(".skill-card-v2");
    const cloud = document.getElementById("techCloudContainer");

    if (cloud) {
      const pills = cloud.querySelectorAll("span");
      pills.forEach(function (pill, idx) {
        pill.style.transitionDelay = (idx * 35) + "ms";
      });
    }

    if ("IntersectionObserver" in window) {
      const skillObserver = new IntersectionObserver(function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            const card = entry.target;
            card.classList.add("in-view");
            const counter = card.querySelector(".pct-counter");
            if (counter) {
              animateCounter(counter, counter.getAttribute("data-target"));
            }
            observer.unobserve(card);
          }
        });
      }, { threshold: 0.22 });

      cards.forEach(function (card) {
        skillObserver.observe(card);
      });

      if (cloud) {
        const cloudObserver = new IntersectionObserver(function (entries, observer) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              cloud.classList.add("cloud-visible");
              observer.unobserve(cloud);
            }
          });
        }, { threshold: 0.15 });
        cloudObserver.observe(cloud);
      }
    } else {
      cards.forEach(function (card) {
        card.classList.add("in-view");
        const counter = card.querySelector(".pct-counter");
        if (counter) counter.textContent = counter.getAttribute("data-target");
      });
      if (cloud) cloud.classList.add("cloud-visible");
    }

    // 3D tilt + spotlight glow on hover
    if (!reducedMotion) {
      cards.forEach(function (card) {
        if (card.dataset.tiltBound === "1") return;
        card.dataset.tiltBound = "1";

        card.addEventListener("mousemove", function (e) {
          const rect = card.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          const px = x / rect.width;
          const py = y / rect.height;
          const rotateY = (px - 0.5) * 10;
          const rotateX = (0.5 - py) * 10;

          card.style.setProperty("--mx", x + "px");
          card.style.setProperty("--my", y + "px");
          card.style.transform =
            "perspective(900px) translateY(-8px) rotateX(" + rotateX.toFixed(2) + "deg) rotateY(" + rotateY.toFixed(2) + "deg)";
        });

        card.addEventListener("mouseleave", function () {
          card.style.transform = "translateY(0)";
        });
      });
    }
  }

  // =========================================================
  // REVEAL ON SCROLL
  // =========================================================
  function initReveal() {
    const revealItems = $(".skill-card, .project-card, .cert-card, .timeline-item, .profile-panel, .languages-card");
    revealItems.each(function () {
      if (this.dataset.revealed === "1") return;
      $(this).css({ opacity: 0, transform: "translateY(25px)" });
    });
    revealOnScroll();
  }

  function revealOnScroll() {
    const windowBottom = $(window).scrollTop() + $(window).height() - 60;
    $(".skill-card, .project-card, .cert-card, .timeline-item, .profile-panel, .languages-card").each(function () {
      if (this.dataset.revealed === "1") return;
      if ($(this).offset().top < windowBottom) {
        this.dataset.revealed = "1";
        $(this).css({
          opacity: 1,
          transform: "translateY(0)",
          transition: "opacity .6s ease, transform .6s ease"
        });
      }
    });
  }

  $(window).on("scroll", revealOnScroll);

  // =========================================================
  // DYNAMIC PORTFOLIO HYDRATION FROM SPRING BOOT + MYSQL
  // =========================================================
  function splitTokens(str) {
    if (!str) return [];
    return String(str)
      .split(/[,\u2022]+/)
      .map(function (s) { return s.trim(); })
      .filter(Boolean);
  }

  function renderSkillCards(cards) {
    if (!Array.isArray(cards) || cards.length === 0) return;
    const container = $("#skillsCardsContainer");
    const html = cards.map(function (skill) {
      const pct = Math.max(0, Math.min(100, parseInt(skill.proficiency, 10) || 0));
      const label = escapeHtml(skill.levelLabel || (pct >= 90 ? "EXPERT" : "ADVANCED"));
      const icon = escapeHtml(skill.iconClass || "fa-solid fa-code");
      const chips = splitTokens(skill.items).map(function (item) {
        return "<span>" + escapeHtml(item) + "</span>";
      }).join("");

      return (
        '<div class="col-md-6 col-lg-3">' +
          '<div class="skill-card skill-card-v2" data-proficiency="' + pct + '">' +
            '<div class="skill-glow"></div>' +
            '<div class="skill-corners"><span></span><span></span><span></span><span></span></div>' +
            '<div class="skill-top-row">' +
              '<div class="skill-icon-v2"><i class="' + icon + '"></i></div>' +
              '<div class="skill-ring" style="--pct: ' + pct + ';">' +
                '<svg viewBox="0 0 80 80" aria-hidden="true">' +
                  '<circle class="ring-track" cx="40" cy="40" r="34"></circle>' +
                  '<circle class="ring-progress" cx="40" cy="40" r="34"></circle>' +
                '</svg>' +
                '<span class="ring-value"><em class="pct-counter" data-target="' + pct + '">0</em>%</span>' +
              '</div>' +
            '</div>' +
            '<h3>' + escapeHtml(skill.category) + '</h3>' +
            '<div class="skill-chips">' + chips + '</div>' +
            '<div class="skill-meter">' +
              '<div class="skill-bar-v2"><span style="--bar-width: ' + pct + '%"></span></div>' +
              '<div class="skill-meta"><span>PROFICIENCY</span><small>' + pct + '% ' + label + '</small></div>' +
            '</div>' +
          '</div>' +
        '</div>'
      );
    }).join("");

    container.html(html);
  }

  function renderTechCloud(cloudItems) {
    if (!Array.isArray(cloudItems) || cloudItems.length === 0) return;
    const container = $("#techCloudContainer");
    const html = cloudItems.map(function (item) {
      const icon = escapeHtml(item.iconClass || "fa-solid fa-bolt");
      return '<span><i class="' + icon + '"></i> ' + escapeHtml(item.category) + '</span>';
    }).join("");
    container.html(html).removeClass("cloud-visible");
  }

  function renderProjects(projects) {
    if (!Array.isArray(projects) || projects.length === 0) return;
    const container = $("#projectsContainer");
    const html = projects.map(function (project, index) {
      const num = String(index + 1).padStart(2, "0");
      const icon = escapeHtml(project.iconClass || "fa-solid fa-code");
      const featuredClass = project.featured ? " featured-project" : "";
      const featuredBadge = project.featured
        ? '<span class="featured-pill"><i class="fa-solid fa-star"></i> FEATURED</span>'
        : "";
      const tags = splitTokens(project.techStack).map(function (tag) {
        return "<span>" + escapeHtml(tag) + "</span>";
      }).join("");

      const repo = safeUrl(project.repoUrl);
      const live = safeUrl(project.liveUrl);
      let linksHtml = "";
      if (repo || live) {
        linksHtml = '<div class="project-links">';
        if (repo) {
          linksHtml += '<a class="project-link" href="' + escapeHtml(repo) + '" target="_blank" rel="noopener"><i class="fa-brands fa-github"></i> SOURCE CODE</a>';
        }
        if (live) {
          linksHtml += '<a class="project-link" href="' + escapeHtml(live) + '" target="_blank" rel="noopener"><i class="fa-solid fa-arrow-up-right-from-square"></i> LIVE DEMO</a>';
        }
        linksHtml += "</div>";
      }

      return (
        '<div class="col-lg-6">' +
          '<article class="project-card' + featuredClass + '">' +
            '<div class="project-number">' + num + '</div>' +
            '<div class="project-icon"><i class="' + icon + '"></i></div>' +
            '<div class="project-content">' +
              '<span class="project-type">' + escapeHtml(project.type) + '</span>' + featuredBadge +
              '<h3>' + escapeHtml(project.title) + '</h3>' +
              '<button type="button" class="btn-project-desc" aria-expanded="false">' +
                '<i class="fa-solid fa-chevron-down"></i> <span>VIEW PROJECT DESCRIPTION</span>' +
              '</button>' +
              '<div class="project-desc-collapse">' +
                '<p>' + escapeHtml(project.description) + '</p>' +
              '</div>' +
              '<div class="project-tags">' + tags + '</div>' +
              linksHtml +
            '</div>' +
          '</article>' +
        '</div>'
      );
    }).join("");

    container.html(html);
  }

  function renderExperiences(experiences) {
    if (!Array.isArray(experiences) || experiences.length === 0) return;
    const container = $("#experienceTimeline");
    const html = experiences.map(function (exp) {
      const icon = escapeHtml(exp.iconClass || (exp.entryType === "EDUCATION" ? "fa-solid fa-graduation-cap" : "fa-solid fa-laptop-code"));
      const dateText = exp.location ? exp.dateRange + " | " + exp.location : exp.dateRange;
      const tags = splitTokens(exp.tags).map(function (tag) {
        return "<span>" + escapeHtml(tag) + "</span>";
      }).join("");

      return (
        '<div class="timeline-item">' +
          '<div class="timeline-dot"><i class="' + icon + '"></i></div>' +
          '<div class="timeline-date">' + escapeHtml(dateText) + '</div>' +
          '<div class="timeline-content">' +
            '<h3>' + escapeHtml(exp.role) + '</h3>' +
            '<h4>' + escapeHtml(exp.organization) + '</h4>' +
            '<p>' + escapeHtml(exp.description) + '</p>' +
            '<div class="timeline-tags">' + tags + '</div>' +
          '</div>' +
        '</div>'
      );
    }).join("");

    container.html(html);
  }

  function hydrateFromBackend() {
    fetch(API_BASE + "/portfolio", { method: "GET" })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (json) {
        if (!json || !json.data) return;
        const data = json.data;
        if (Array.isArray(data.skillCards) && data.skillCards.length > 0) {
          renderSkillCards(data.skillCards);
        }
        if (Array.isArray(data.techCloud) && data.techCloud.length > 0) {
          renderTechCloud(data.techCloud);
        }
        if (Array.isArray(data.projects) && data.projects.length > 0) {
          renderProjects(data.projects);
        }
        if (Array.isArray(data.experiences) && data.experiences.length > 0) {
          renderExperiences(data.experiences);
        }
        bindSkillInteractions();
        initReveal();
      })
      .catch(function () {
        // Static HTML fallback remains active if Spring Boot backend is not running yet
      });
  }

  // Initialize static content animations immediately, then upgrade with live MySQL data if available
  bindSkillInteractions();
  initReveal();
  hydrateFromBackend();

  // =========================================================
  // CONTACT FORM SUBMISSION (SPRING BOOT + MYSQL)
  // =========================================================
  $("#contactForm").on("submit", function (e) {
    e.preventDefault();

    const form = this;
    const name = $("#name").val().trim();
    const email = $("#email").val().trim();
    const subject = $("#subject").val().trim();
    const message = $("#message").val().trim();

    if (!name || !email || !subject || !message) {
      showToast("Please fill in all required fields.", "warn");
      return;
    }

    const submitBtn = $(form).find('button[type="submit"]');
    const originalBtnText = submitBtn.html();
    submitBtn.prop("disabled", true).html('<i class="fa-solid fa-spinner fa-spin"></i> TRANSMITTING...');

    fetch(API_BASE + "/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, subject, message })
    })
      .then(function (response) {
        return response.json().catch(function () { return {}; }).then(function (data) {
          if (!response.ok) {
            throw new Error(data.message || ("Server error (" + response.status + ")"));
          }
          return data;
        });
      })
      .then(function () {
        showToast("Message saved successfully to database!", "success");
        form.reset();
      })
      .catch(function (err) {
        if (err && err.message && !err.message.toLowerCase().includes("fetch")) {
          showToast(err.message, "error");
        } else {
          showToast("Backend server offline. Start Spring Boot on port 8080 to send messages.", "warn");
        }
      })
      .finally(function () {
        submitBtn.prop("disabled", false).html(originalBtnText);
      });
  });

  // Project description toggle
  $(document).on("click", ".btn-project-desc", function () {
    const btn = $(this);
    const collapse = btn.next(".project-desc-collapse");
    const isOpen = btn.hasClass("open");

    if (isOpen) {
      collapse.css("max-height", "0px").removeClass("open");
      btn.removeClass("open").attr("aria-expanded", "false");
      btn.find("span").text("VIEW PROJECT DESCRIPTION");
    } else {
      collapse.addClass("open").css("max-height", collapse[0].scrollHeight + "px");
      btn.addClass("open").attr("aria-expanded", "true");
      btn.find("span").text("HIDE PROJECT DESCRIPTION");
    }
  });

  // Project placeholder links
  $(document).on("click", ".project-link", function (e) {
    if ($(this).attr("href") === "#") {
      e.preventDefault();
      showToast("Project repository link is ready to be connected.", "warn");
    }
  });
});
