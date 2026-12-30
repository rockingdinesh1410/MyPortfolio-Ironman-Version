(function () {
  "use strict";

  const API_BASE = window.PORTFOLIO_API_BASE ||
    (window.location.protocol.startsWith("http") && window.location.port === "8080"
      ? "/api"
      : "http://localhost:8080/api");

  const TOKEN_KEY = "dk_admin_session_token";

  const state = {
    token: sessionStorage.getItem(TOKEN_KEY) || "",
    activeTab: "overview",
    contacts: [],
    projects: [],
    skills: [],
    experiences: [],
    skillFilter: "ALL",
    expFilter: "ALL",
    activeContact: null,
    pendingDeleteAction: null
  };

  // Bootstrap Modals
  const contactModal = new bootstrap.Modal(document.getElementById("contactModal"));
  const projectModal = new bootstrap.Modal(document.getElementById("projectModal"));
  const skillModal = new bootstrap.Modal(document.getElementById("skillModal"));
  const experienceModal = new bootstrap.Modal(document.getElementById("experienceModal"));
  const confirmModal = new bootstrap.Modal(document.getElementById("confirmModal"));

  const TAB_TITLES = {
    overview: "SYSTEM OVERVIEW",
    contacts: "CONTACT RESPONSES",
    projects: "PROJECTS CRUD",
    skills: "SKILLS CRUD",
    experiences: "EXPERIENCE & EDUCATION CRUD"
  };

  // ==================== HELPERS ====================
  function escapeHtml(value) {
    if (value === null || value === undefined) return "";
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatDate(iso) {
    if (!iso) return "—";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return String(iso);
    return d.toLocaleString("en-IN", {
      day: "2-digit", month: "short", year: "numeric",
      hour: "2-digit", minute: "2-digit"
    });
  }

  function splitTags(str) {
    if (!str) return [];
    return String(str)
      .split(/[,\u2022]+/)
      .map(s => s.trim())
      .filter(Boolean);
  }

  let toastTimer = null;
  function showToast(msg, type) {
    const el = document.getElementById("adminToast");
    const icon = el.querySelector("i");
    el.querySelector("span").textContent = msg;
    if (type === "error") {
      icon.className = "fa-solid fa-triangle-exclamation";
      icon.style.color = "#ff5a66";
      el.style.borderColor = "rgba(255,31,45,.55)";
    } else if (type === "warn") {
      icon.className = "fa-solid fa-circle-info";
      icon.style.color = "#ffb300";
      el.style.borderColor = "rgba(255,179,0,.55)";
    } else {
      icon.className = "fa-solid fa-circle-check";
      icon.style.color = "#35ff75";
      el.style.borderColor = "rgba(87,244,255,.45)";
    }
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 3200);
  }

  function setApiStatus(elId, online, label) {
    const el = document.getElementById(elId);
    if (!el) return;
    el.className = "status-badge " + (online ? "status-online" : "status-offline");
    el.innerHTML = '<i class="fa-solid fa-circle"></i> ' + escapeHtml(label || (online ? "MYSQL ONLINE" : "API OFFLINE"));
  }

  async function apiFetch(path, options) {
    const opts = options || {};
    const headers = Object.assign({ "Content-Type": "application/json" }, opts.headers || {});
    if (state.token) {
      headers["Authorization"] = "Bearer " + state.token;
    }

    const res = await fetch(API_BASE + path, Object.assign({}, opts, { headers }));
    const data = await res.json().catch(() => ({}));

    if (res.status === 401 && path !== "/admin/login") {
      forceLogout("Session expired. Please enter your passcode again.");
      throw new Error("Unauthorized");
    }

    if (!res.ok) {
      throw new Error(data.message || ("Request failed (" + res.status + ")"));
    }
    return data;
  }

  function checkBackendHealth() {
    fetch(API_BASE + "/health")
      .then(r => {
        if (!r.ok) throw new Error();
        setApiStatus("loginServerStatus", true, "API ONLINE");
        setApiStatus("apiStatusPill", true, "MYSQL ONLINE");
      })
      .catch(() => {
        setApiStatus("loginServerStatus", false, "API OFFLINE");
        setApiStatus("apiStatusPill", false, "API OFFLINE");
      });
  }

  // ==================== AUTH ====================
  function showLoginScreen(errorMsg) {
    document.getElementById("loginScreen").classList.remove("d-none");
    document.getElementById("dashboardApp").classList.add("d-none");
    const errEl = document.getElementById("loginError");
    if (errorMsg) {
      errEl.textContent = errorMsg;
      errEl.classList.remove("d-none");
    } else {
      errEl.classList.add("d-none");
    }
    checkBackendHealth();
  }

  function showDashboard() {
    document.getElementById("loginScreen").classList.add("d-none");
    document.getElementById("dashboardApp").classList.remove("d-none");
    loadAllData();
  }

  function forceLogout(msg) {
    state.token = "";
    sessionStorage.removeItem(TOKEN_KEY);
    showLoginScreen(msg || "");
  }

  document.getElementById("togglePasscode").addEventListener("click", function () {
    const input = document.getElementById("passcodeInput");
    const icon = this.querySelector("i");
    if (input.type === "password") {
      input.type = "text";
      icon.className = "fa-solid fa-eye-slash";
    } else {
      input.type = "password";
      icon.className = "fa-solid fa-eye";
    }
  });

  document.getElementById("loginForm").addEventListener("submit", async function (e) {
    e.preventDefault();
    const input = document.getElementById("passcodeInput");
    const btn = document.getElementById("loginBtn");
    const errEl = document.getElementById("loginError");
    const passcode = input.value;

    errEl.classList.add("d-none");
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> VERIFYING...';

    try {
      const data = await apiFetch("/admin/login", {
        method: "POST",
        body: JSON.stringify({ passcode })
      });
      state.token = data.token;
      sessionStorage.setItem(TOKEN_KEY, data.token);
      input.value = "";
      showDashboard();
      showToast("Welcome back! Admin access granted.");
    } catch (err) {
      errEl.textContent = err.message.toLowerCase().includes("fetch")
        ? "Cannot reach Spring Boot backend on port 8080. Please start the backend server."
        : err.message;
      errEl.classList.remove("d-none");
    } finally {
      btn.disabled = false;
      btn.innerHTML = '<i class="fa-solid fa-unlock-keyhole"></i> UNLOCK DASHBOARD';
    }
  });

  document.getElementById("logoutBtn").addEventListener("click", async function () {
    try {
      await apiFetch("/admin/logout", { method: "POST" });
    } catch (_) {
      // ignore errors on logout
    }
    forceLogout("");
    showToast("Admin dashboard locked.", "warn");
  });

  // ==================== NAVIGATION ====================
  function switchTab(tab) {
    state.activeTab = tab;
    document.querySelectorAll(".nav-tab").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.tab === tab);
    });
    document.querySelectorAll(".tab-panel").forEach(panel => {
      panel.classList.toggle("active", panel.id === "tab-" + tab);
    });
    document.getElementById("pageTitle").textContent = TAB_TITLES[tab] || "ADMIN PANEL";
    closeSidebar();
  }

  document.querySelectorAll(".nav-tab").forEach(btn => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  document.querySelectorAll("[data-quick]").forEach(btn => {
    btn.addEventListener("click", () => {
      const action = btn.dataset.quick;
      if (action === "new-project") { switchTab("projects"); openProjectModal(null); }
      else if (action === "new-skill") { switchTab("skills"); openSkillModal(null); }
      else if (action === "new-experience") { switchTab("experiences"); openExperienceModal(null); }
      else if (action === "view-contacts") { switchTab("contacts"); }
    });
  });

  const sidebar = document.getElementById("adminSidebar");
  const backdrop = document.getElementById("sidebarBackdrop");
  function closeSidebar() {
    sidebar.classList.remove("open");
    backdrop.classList.remove("show");
  }
  document.getElementById("openSidebarBtn").addEventListener("click", () => {
    sidebar.classList.add("open");
    backdrop.classList.add("show");
  });
  document.getElementById("closeSidebarBtn").addEventListener("click", closeSidebar);
  backdrop.addEventListener("click", closeSidebar);

  document.getElementById("refreshBtn").addEventListener("click", () => {
    loadAllData().then(() => showToast("Data synced with MySQL."));
  });

  // ==================== DATA LOADING ====================
  async function loadAllData() {
    try {
      const [statsRes, contactsRes, projectsRes, skillsRes, expRes] = await Promise.all([
        apiFetch("/admin/stats"),
        apiFetch("/admin/contacts"),
        apiFetch("/admin/projects"),
        apiFetch("/admin/skills"),
        apiFetch("/admin/experiences")
      ]);

      setApiStatus("apiStatusPill", true, "MYSQL ONLINE");

      const stats = statsRes.data || {};
      document.getElementById("statContacts").textContent = stats.totalContacts ?? 0;
      document.getElementById("statUnread").textContent = (stats.unreadContacts ?? 0) + " unread";
      document.getElementById("statProjects").textContent = stats.totalProjects ?? 0;
      document.getElementById("statSkills").textContent = stats.totalSkills ?? 0;
      document.getElementById("statExperiences").textContent = stats.totalExperiences ?? 0;

      const unreadBadge = document.getElementById("unreadBadge");
      const unreadCount = stats.unreadContacts ?? 0;
      unreadBadge.textContent = unreadCount;
      unreadBadge.classList.toggle("d-none", unreadCount <= 0);

      state.contacts = contactsRes.data || [];
      state.projects = projectsRes.data || [];
      state.skills = skillsRes.data || [];
      state.experiences = expRes.data || [];

      renderOverviewContacts();
      renderContactsTable();
      renderProjectsTable();
      renderSkillsTable();
      renderExperiencesTable();
    } catch (err) {
      if (err.message !== "Unauthorized") {
        setApiStatus("apiStatusPill", false, "API ERROR");
        showToast("Failed to load data: " + err.message, "error");
      }
    }
  }

  // ==================== CONTACTS ====================
  function renderOverviewContacts() {
    const wrap = document.getElementById("recentContactsList");
    const recent = state.contacts.slice(0, 5);
    if (recent.length === 0) {
      wrap.innerHTML = '<div class="empty-state"><i class="fa-solid fa-inbox"></i>No contact form responses yet.</div>';
      return;
    }
    wrap.innerHTML =
      '<table class="hud-table"><thead><tr><th>SENDER</th><th>SUBJECT</th><th>RECEIVED</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>' +
      recent.map(c => (
        '<tr class="' + (c.read ? "" : "row-unread") + '">' +
          '<td><strong>' + escapeHtml(c.name) + '</strong><br><small style="color:var(--muted)">' + escapeHtml(c.email) + '</small></td>' +
          '<td>' + escapeHtml(c.subject) + '</td>' +
          '<td style="white-space:nowrap;color:var(--muted)">' + escapeHtml(formatDate(c.createdAt)) + '</td>' +
          '<td><span class="mini-pill ' + (c.read ? "pill-read" : "pill-unread") + '">' + (c.read ? "READ" : "NEW") + '</span></td>' +
          '<td><button type="button" class="icon-btn" data-view-contact="' + c.id + '" title="View full message"><i class="fa-solid fa-eye"></i></button></td>' +
        '</tr>'
      )).join("") +
      '</tbody></table>';
  }

  function renderContactsTable() {
    const wrap = document.getElementById("contactsTableWrap");
    const query = (document.getElementById("contactSearch").value || "").trim().toLowerCase();
    const filter = document.getElementById("contactFilter").value;

    const filtered = state.contacts.filter(c => {
      if (filter === "UNREAD" && c.read) return false;
      if (filter === "READ" && !c.read) return false;
      if (!query) return true;
      return [c.name, c.email, c.subject, c.message].some(v => String(v || "").toLowerCase().includes(query));
    });

    if (filtered.length === 0) {
      wrap.innerHTML = '<div class="empty-state"><i class="fa-solid fa-envelope-open"></i>No matching contact messages found.</div>';
      return;
    }

    wrap.innerHTML =
      '<table class="hud-table"><thead><tr><th>#</th><th>NAME</th><th>EMAIL</th><th>SUBJECT</th><th>RECEIVED</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody>' +
      filtered.map(c => (
        '<tr class="' + (c.read ? "" : "row-unread") + '">' +
          '<td style="color:var(--muted)">' + c.id + '</td>' +
          '<td><strong>' + escapeHtml(c.name) + '</strong></td>' +
          '<td><a href="mailto:' + escapeHtml(c.email) + '" style="color:var(--cyan);text-decoration:none">' + escapeHtml(c.email) + '</a></td>' +
          '<td>' + escapeHtml(c.subject) + '</td>' +
          '<td style="white-space:nowrap;color:var(--muted)">' + escapeHtml(formatDate(c.createdAt)) + '</td>' +
          '<td><span class="mini-pill ' + (c.read ? "pill-read" : "pill-unread") + '">' + (c.read ? "READ" : "UNREAD") + '</span></td>' +
          '<td><div class="row-actions">' +
            '<button type="button" class="icon-btn" data-view-contact="' + c.id + '" title="View details"><i class="fa-solid fa-eye"></i></button>' +
            '<button type="button" class="icon-btn" data-toggle-contact="' + c.id + '" title="' + (c.read ? "Mark Unread" : "Mark Read") + '"><i class="fa-solid ' + (c.read ? "fa-envelope" : "fa-envelope-open") + '"></i></button>' +
            '<button type="button" class="icon-btn del" data-del-contact="' + c.id + '" title="Delete"><i class="fa-solid fa-trash"></i></button>' +
          '</div></td>' +
        '</tr>'
      )).join("") +
      '</tbody></table>';
  }

  document.getElementById("contactSearch").addEventListener("input", renderContactsTable);
  document.getElementById("contactFilter").addEventListener("change", renderContactsTable);

  function openContactDetail(id) {
    const c = state.contacts.find(item => item.id === id);
    if (!c) return;
    state.activeContact = c;

    document.getElementById("contactModalBody").innerHTML =
      '<div class="detail-grid">' +
        '<div class="detail-item"><small>RESPONSE ID</small><span>#' + c.id + '</span></div>' +
        '<div class="detail-item"><small>SENDER NAME</small><span>' + escapeHtml(c.name) + '</span></div>' +
        '<div class="detail-item"><small>EMAIL ADDRESS</small><a href="mailto:' + escapeHtml(c.email) + '">' + escapeHtml(c.email) + '</a></div>' +
        '<div class="detail-item"><small>RECEIVED AT</small><span>' + escapeHtml(formatDate(c.createdAt)) + '</span></div>' +
        '<div class="detail-item" style="grid-column:1/-1"><small>SUBJECT</small><span>' + escapeHtml(c.subject) + '</span></div>' +
      '</div>' +
      '<small style="display:block;color:var(--gold);font:700 9px var(--font-title);letter-spacing:1.5px;margin-bottom:6px">FULL MESSAGE</small>' +
      '<div class="detail-message">' + escapeHtml(c.message) + '</div>';

    document.getElementById("modalContactToggleRead").innerHTML = c.read
      ? '<i class="fa-solid fa-envelope"></i> MARK UNREAD'
      : '<i class="fa-solid fa-check"></i> MARK READ';

    const replyMail = "mailto:" + encodeURIComponent(c.email) + "?subject=" + encodeURIComponent("Re: " + c.subject);
    document.getElementById("modalContactReply").setAttribute("href", replyMail);
    contactModal.show();

    if (!c.read) {
      toggleContactRead(c.id, true, true);
    }
  }

  async function toggleContactRead(id, readVal, silent) {
    try {
      await apiFetch("/admin/contacts/" + id + "/read", {
        method: "PATCH",
        body: JSON.stringify({ read: readVal })
      });
      if (!silent) showToast(readVal ? "Marked as read." : "Marked as unread.");
      await loadAllData();
      if (state.activeContact && state.activeContact.id === id) {
        state.activeContact.read = readVal;
        document.getElementById("modalContactToggleRead").innerHTML = readVal
          ? '<i class="fa-solid fa-envelope"></i> MARK UNREAD'
          : '<i class="fa-solid fa-check"></i> MARK READ';
      }
    } catch (err) {
      showToast(err.message, "error");
    }
  }

  document.getElementById("modalContactToggleRead").addEventListener("click", () => {
    if (!state.activeContact) return;
    toggleContactRead(state.activeContact.id, !state.activeContact.read, false);
  });

  document.getElementById("modalContactDelete").addEventListener("click", () => {
    if (!state.activeContact) return;
    const id = state.activeContact.id;
    contactModal.hide();
    askConfirm("Delete contact response from " + state.activeContact.name + "?", async () => {
      await apiFetch("/admin/contacts/" + id, { method: "DELETE" });
      showToast("Contact response deleted.");
      await loadAllData();
    });
  });

  // ==================== PROJECTS CRUD ====================
  function renderProjectsTable() {
    const wrap = document.getElementById("projectsTableWrap");
    if (state.projects.length === 0) {
      wrap.innerHTML = '<div class="empty-state"><i class="fa-solid fa-rocket"></i>No projects added yet.</div>';
      return;
    }

    wrap.innerHTML =
      '<table class="hud-table"><thead><tr><th>ORD</th><th>PROJECT</th><th>TYPE</th><th>TECH STACK</th><th>FLAGS</th><th>ACTIONS</th></tr></thead><tbody>' +
      state.projects.map(p => {
        const tags = splitTags(p.techStack).slice(0, 5).map(t => '<span class="mini-pill">' + escapeHtml(t) + '</span>').join("");
        const extraCount = Math.max(0, splitTags(p.techStack).length - 5);
        return (
          '<tr>' +
            '<td style="color:var(--muted)">' + p.displayOrder + '</td>' +
            '<td><i class="' + escapeHtml(p.iconClass || "fa-solid fa-code") + '" style="color:var(--gold);margin-right:8px"></i><strong>' + escapeHtml(p.title) + '</strong></td>' +
            '<td style="color:var(--cyan);font-size:13px;font-weight:700">' + escapeHtml(p.type) + '</td>' +
            '<td>' + tags + (extraCount ? '<span class="mini-pill">+' + extraCount + '</span>' : '') + '</td>' +
            '<td>' + (p.featured ? '<span class="mini-pill pill-featured">FEATURED</span>' : '<span style="color:var(--muted)">Standard</span>') + '</td>' +
            '<td><div class="row-actions">' +
              '<button type="button" class="icon-btn" data-edit-project="' + p.id + '" title="Edit"><i class="fa-solid fa-pen"></i></button>' +
              '<button type="button" class="icon-btn del" data-del-project="' + p.id + '" title="Delete"><i class="fa-solid fa-trash"></i></button>' +
            '</div></td>' +
          '</tr>'
        );
      }).join("") +
      '</tbody></table>';
  }

  function openProjectModal(project) {
    document.getElementById("projectModalTitle").innerHTML = project
      ? '<i class="fa-solid fa-pen"></i> EDIT PROJECT'
      : '<i class="fa-solid fa-rocket"></i> ADD PROJECT';
    document.getElementById("projectId").value = project ? project.id : "";
    document.getElementById("projectTitle").value = project ? project.title : "";
    document.getElementById("projectType").value = project ? project.type : "";
    document.getElementById("projectDescription").value = project ? project.description : "";
    document.getElementById("projectTechStack").value = project ? project.techStack : "";
    const icon = project ? (project.iconClass || "fa-solid fa-code") : "fa-solid fa-code";
    document.getElementById("projectIconClass").value = icon;
    document.getElementById("projectIconPreview").innerHTML = '<i class="' + escapeHtml(icon) + '"></i>';
    document.getElementById("projectOrder").value = project ? project.displayOrder : (state.projects.length + 1);
    document.getElementById("projectFeatured").checked = project ? Boolean(project.featured) : false;
    document.getElementById("projectRepoUrl").value = project ? (project.repoUrl || "") : "";
    document.getElementById("projectLiveUrl").value = project ? (project.liveUrl || "") : "";
    projectModal.show();
  }

  document.getElementById("addProjectBtn").addEventListener("click", () => openProjectModal(null));
  document.getElementById("projectIconClass").addEventListener("input", function () {
    document.getElementById("projectIconPreview").innerHTML = '<i class="' + escapeHtml(this.value || "fa-solid fa-code") + '"></i>';
  });

  document.getElementById("projectForm").addEventListener("submit", async function (e) {
    e.preventDefault();
    const id = document.getElementById("projectId").value;
    const payload = {
      title: document.getElementById("projectTitle").value.trim(),
      type: document.getElementById("projectType").value.trim(),
      description: document.getElementById("projectDescription").value.trim(),
      techStack: document.getElementById("projectTechStack").value.trim(),
      iconClass: document.getElementById("projectIconClass").value.trim() || "fa-solid fa-code",
      displayOrder: parseInt(document.getElementById("projectOrder").value, 10) || 0,
      featured: document.getElementById("projectFeatured").checked,
      repoUrl: document.getElementById("projectRepoUrl").value.trim(),
      liveUrl: document.getElementById("projectLiveUrl").value.trim()
    };

    try {
      if (id) {
        await apiFetch("/admin/projects/" + id, { method: "PUT", body: JSON.stringify(payload) });
        showToast("Project updated successfully.");
      } else {
        await apiFetch("/admin/projects", { method: "POST", body: JSON.stringify(payload) });
        showToast("Project created successfully.");
      }
      projectModal.hide();
      await loadAllData();
    } catch (err) {
      showToast(err.message, "error");
    }
  });

  // ==================== SKILLS CRUD ====================
  function renderSkillsTable() {
    const wrap = document.getElementById("skillsTableWrap");
    const filtered = state.skills.filter(s => state.skillFilter === "ALL" || s.tagGroup === state.skillFilter);
    if (filtered.length === 0) {
      wrap.innerHTML = '<div class="empty-state"><i class="fa-solid fa-microchip"></i>No skills in this category yet.</div>';
      return;
    }

    wrap.innerHTML =
      '<table class="hud-table"><thead><tr><th>ORD</th><th>SKILL / CATEGORY</th><th>GROUP</th><th>DETAILS / LEVEL</th><th>ACTIONS</th></tr></thead><tbody>' +
      filtered.map(s => {
        const isCard = s.tagGroup === "CARD";
        const detail = isCard
          ? '<div class="skill-mini-bar"><span style="width:' + s.proficiency + '%"></span></div><strong style="color:var(--gold)">' + s.proficiency + '%</strong> <small style="color:var(--muted)">(' + escapeHtml(s.levelLabel || "") + ')</small><br><small style="color:var(--muted)">' + escapeHtml(s.items || "") + '</small>'
          : '<span style="color:var(--muted)">Cloud Badge Pill</span>';
        return (
          '<tr>' +
            '<td style="color:var(--muted)">' + s.displayOrder + '</td>' +
            '<td><i class="' + escapeHtml(s.iconClass || "fa-solid fa-code") + '" style="color:var(--cyan);margin-right:8px"></i><strong>' + escapeHtml(s.category) + '</strong></td>' +
            '<td><span class="mini-pill ' + (isCard ? "pill-featured" : "") + '">' + escapeHtml(s.tagGroup) + '</span></td>' +
            '<td>' + detail + '</td>' +
            '<td><div class="row-actions">' +
              '<button type="button" class="icon-btn" data-edit-skill="' + s.id + '" title="Edit"><i class="fa-solid fa-pen"></i></button>' +
              '<button type="button" class="icon-btn del" data-del-skill="' + s.id + '" title="Delete"><i class="fa-solid fa-trash"></i></button>' +
            '</div></td>' +
          '</tr>'
        );
      }).join("") +
      '</tbody></table>';
  }

  document.querySelectorAll("[data-skill-filter]").forEach(btn => {
    btn.addEventListener("click", () => {
      state.skillFilter = btn.dataset.skillFilter;
      document.querySelectorAll("[data-skill-filter]").forEach(b => b.classList.toggle("active", b === btn));
      renderSkillsTable();
    });
  });

  function syncSkillModalFields() {
    const isCard = document.getElementById("skillTagGroup").value === "CARD";
    document.getElementById("skillItemsGroup").classList.toggle("d-none", !isCard);
    document.getElementById("skillProficiencyGroup").classList.toggle("d-none", !isCard);
    document.getElementById("skillLevelGroup").classList.toggle("d-none", !isCard);
    document.getElementById("skillCategoryLabel").textContent = isCard ? "CARD TITLE / CATEGORY *" : "CLOUD TAG NAME *";
  }

  document.getElementById("skillTagGroup").addEventListener("change", syncSkillModalFields);
  document.getElementById("skillProficiency").addEventListener("input", function () {
    document.getElementById("skillProfValue").textContent = this.value + "%";
  });
  document.getElementById("skillIconClass").addEventListener("input", function () {
    document.getElementById("skillIconPreview").innerHTML = '<i class="' + escapeHtml(this.value || "fa-solid fa-code") + '"></i>';
  });

  function openSkillModal(skill) {
    document.getElementById("skillModalTitle").innerHTML = skill
      ? '<i class="fa-solid fa-pen"></i> EDIT SKILL'
      : '<i class="fa-solid fa-microchip"></i> ADD SKILL';
    document.getElementById("skillId").value = skill ? skill.id : "";
    document.getElementById("skillTagGroup").value = skill ? skill.tagGroup : (state.skillFilter === "CLOUD" ? "CLOUD" : "CARD");
    document.getElementById("skillCategory").value = skill ? skill.category : "";
    document.getElementById("skillItems").value = skill ? (skill.items || "") : "";
    const prof = skill ? skill.proficiency : 90;
    document.getElementById("skillProficiency").value = prof;
    document.getElementById("skillProfValue").textContent = prof + "%";
    document.getElementById("skillLevelLabel").value = skill ? (skill.levelLabel || "EXPERT") : "EXPERT";
    const icon = skill ? (skill.iconClass || "fa-solid fa-code") : "fa-solid fa-code";
    document.getElementById("skillIconClass").value = icon;
    document.getElementById("skillIconPreview").innerHTML = '<i class="' + escapeHtml(icon) + '"></i>';
    document.getElementById("skillOrder").value = skill ? skill.displayOrder : (state.skills.length + 1);
    syncSkillModalFields();
    skillModal.show();
  }

  document.getElementById("addSkillBtn").addEventListener("click", () => openSkillModal(null));

  document.getElementById("skillForm").addEventListener("submit", async function (e) {
    e.preventDefault();
    const id = document.getElementById("skillId").value;
    const payload = {
      tagGroup: document.getElementById("skillTagGroup").value,
      category: document.getElementById("skillCategory").value.trim(),
      items: document.getElementById("skillItems").value.trim(),
      proficiency: parseInt(document.getElementById("skillProficiency").value, 10) || 80,
      levelLabel: document.getElementById("skillLevelLabel").value.trim() || "ADVANCED",
      iconClass: document.getElementById("skillIconClass").value.trim() || "fa-solid fa-code",
      displayOrder: parseInt(document.getElementById("skillOrder").value, 10) || 0
    };

    try {
      if (id) {
        await apiFetch("/admin/skills/" + id, { method: "PUT", body: JSON.stringify(payload) });
        showToast("Skill updated successfully.");
      } else {
        await apiFetch("/admin/skills", { method: "POST", body: JSON.stringify(payload) });
        showToast("Skill created successfully.");
      }
      skillModal.hide();
      await loadAllData();
    } catch (err) {
      showToast(err.message, "error");
    }
  });

  // ==================== EXPERIENCE CRUD ====================
  function renderExperiencesTable() {
    const wrap = document.getElementById("experiencesTableWrap");
    const filtered = state.experiences.filter(x => state.expFilter === "ALL" || x.entryType === state.expFilter);
    if (filtered.length === 0) {
      wrap.innerHTML = '<div class="empty-state"><i class="fa-solid fa-briefcase"></i>No entries found.</div>';
      return;
    }

    wrap.innerHTML =
      '<table class="hud-table"><thead><tr><th>ORD</th><th>TYPE</th><th>ROLE / DEGREE</th><th>ORGANIZATION</th><th>DATE &amp; LOCATION</th><th>ACTIONS</th></tr></thead><tbody>' +
      filtered.map(x => (
        '<tr>' +
          '<td style="color:var(--muted)">' + x.displayOrder + '</td>' +
          '<td><span class="mini-pill ' + (x.entryType === "EDUCATION" ? "pill-edu" : "") + '">' + escapeHtml(x.entryType) + '</span></td>' +
          '<td><i class="' + escapeHtml(x.iconClass || "fa-solid fa-laptop-code") + '" style="color:var(--gold);margin-right:8px"></i><strong>' + escapeHtml(x.role) + '</strong></td>' +
          '<td>' + escapeHtml(x.organization) + '</td>' +
          '<td style="color:var(--muted);white-space:nowrap">' + escapeHtml(x.dateRange) + (x.location ? " | " + escapeHtml(x.location) : "") + '</td>' +
          '<td><div class="row-actions">' +
            '<button type="button" class="icon-btn" data-edit-exp="' + x.id + '" title="Edit"><i class="fa-solid fa-pen"></i></button>' +
            '<button type="button" class="icon-btn del" data-del-exp="' + x.id + '" title="Delete"><i class="fa-solid fa-trash"></i></button>' +
          '</div></td>' +
        '</tr>'
      )).join("") +
      '</tbody></table>';
  }

  document.querySelectorAll("[data-exp-filter]").forEach(btn => {
    btn.addEventListener("click", () => {
      state.expFilter = btn.dataset.expFilter;
      document.querySelectorAll("[data-exp-filter]").forEach(b => b.classList.toggle("active", b === btn));
      renderExperiencesTable();
    });
  });

  document.getElementById("expIconClass").addEventListener("input", function () {
    document.getElementById("expIconPreview").innerHTML = '<i class="' + escapeHtml(this.value || "fa-solid fa-laptop-code") + '"></i>';
  });

  function openExperienceModal(exp) {
    document.getElementById("expModalTitle").innerHTML = exp
      ? '<i class="fa-solid fa-pen"></i> EDIT ENTRY'
      : '<i class="fa-solid fa-briefcase"></i> ADD EXPERIENCE / EDUCATION';
    document.getElementById("expId").value = exp ? exp.id : "";
    document.getElementById("expEntryType").value = exp ? exp.entryType : "EXPERIENCE";
    document.getElementById("expRole").value = exp ? exp.role : "";
    document.getElementById("expOrganization").value = exp ? exp.organization : "";
    document.getElementById("expDateRange").value = exp ? exp.dateRange : "";
    document.getElementById("expLocation").value = exp ? (exp.location || "") : "";
    document.getElementById("expDescription").value = exp ? exp.description : "";
    document.getElementById("expTags").value = exp ? (exp.tags || "") : "";
    const icon = exp ? (exp.iconClass || "fa-solid fa-laptop-code") : "fa-solid fa-laptop-code";
    document.getElementById("expIconClass").value = icon;
    document.getElementById("expIconPreview").innerHTML = '<i class="' + escapeHtml(icon) + '"></i>';
    document.getElementById("expOrder").value = exp ? exp.displayOrder : (state.experiences.length + 1);
    experienceModal.show();
  }

  document.getElementById("addExpBtn").addEventListener("click", () => openExperienceModal(null));

  document.getElementById("experienceForm").addEventListener("submit", async function (e) {
    e.preventDefault();
    const id = document.getElementById("expId").value;
    const payload = {
      entryType: document.getElementById("expEntryType").value,
      role: document.getElementById("expRole").value.trim(),
      organization: document.getElementById("expOrganization").value.trim(),
      dateRange: document.getElementById("expDateRange").value.trim(),
      location: document.getElementById("expLocation").value.trim(),
      description: document.getElementById("expDescription").value.trim(),
      tags: document.getElementById("expTags").value.trim(),
      iconClass: document.getElementById("expIconClass").value.trim() || "fa-solid fa-laptop-code",
      displayOrder: parseInt(document.getElementById("expOrder").value, 10) || 0
    };

    try {
      if (id) {
        await apiFetch("/admin/experiences/" + id, { method: "PUT", body: JSON.stringify(payload) });
        showToast("Experience entry updated successfully.");
      } else {
        await apiFetch("/admin/experiences", { method: "POST", body: JSON.stringify(payload) });
        showToast("Experience entry created successfully.");
      }
      experienceModal.hide();
      await loadAllData();
    } catch (err) {
      showToast(err.message, "error");
    }
  });

  // ==================== CONFIRM DELETE ====================
  function askConfirm(text, actionFn) {
    document.getElementById("confirmText").textContent = text;
    state.pendingDeleteAction = actionFn;
    confirmModal.show();
  }

  document.getElementById("confirmDeleteBtn").addEventListener("click", async function () {
    if (!state.pendingDeleteAction) return;
    const fn = state.pendingDeleteAction;
    state.pendingDeleteAction = null;
    confirmModal.hide();
    try {
      await fn();
    } catch (err) {
      showToast(err.message, "error");
    }
  });

  // ==================== DELEGATED TABLE CLICKS ====================
  document.addEventListener("click", function (e) {
    const viewBtn = e.target.closest("[data-view-contact]");
    if (viewBtn) return openContactDetail(Number(viewBtn.dataset.viewContact));

    const toggleBtn = e.target.closest("[data-toggle-contact]");
    if (toggleBtn) {
      const id = Number(toggleBtn.dataset.toggleContact);
      const c = state.contacts.find(item => item.id === id);
      if (c) toggleContactRead(id, !c.read, false);
      return;
    }

    const delContactBtn = e.target.closest("[data-del-contact]");
    if (delContactBtn) {
      const id = Number(delContactBtn.dataset.delContact);
      const c = state.contacts.find(item => item.id === id);
      return askConfirm("Delete contact response from " + (c ? c.name : "#" + id) + "?", async () => {
        await apiFetch("/admin/contacts/" + id, { method: "DELETE" });
        showToast("Contact response deleted.");
        await loadAllData();
      });
    }

    const editProjBtn = e.target.closest("[data-edit-project]");
    if (editProjBtn) {
      const p = state.projects.find(item => item.id === Number(editProjBtn.dataset.editProject));
      if (p) openProjectModal(p);
      return;
    }

    const delProjBtn = e.target.closest("[data-del-project]");
    if (delProjBtn) {
      const id = Number(delProjBtn.dataset.delProject);
      const p = state.projects.find(item => item.id === id);
      return askConfirm('Delete project "' + (p ? p.title : "#" + id) + '"?', async () => {
        await apiFetch("/admin/projects/" + id, { method: "DELETE" });
        showToast("Project deleted.");
        await loadAllData();
      });
    }

    const editSkillBtn = e.target.closest("[data-edit-skill]");
    if (editSkillBtn) {
      const s = state.skills.find(item => item.id === Number(editSkillBtn.dataset.editSkill));
      if (s) openSkillModal(s);
      return;
    }

    const delSkillBtn = e.target.closest("[data-del-skill]");
    if (delSkillBtn) {
      const id = Number(delSkillBtn.dataset.delSkill);
      const s = state.skills.find(item => item.id === id);
      return askConfirm('Delete skill "' + (s ? s.category : "#" + id) + '"?', async () => {
        await apiFetch("/admin/skills/" + id, { method: "DELETE" });
        showToast("Skill deleted.");
        await loadAllData();
      });
    }

    const editExpBtn = e.target.closest("[data-edit-exp]");
    if (editExpBtn) {
      const x = state.experiences.find(item => item.id === Number(editExpBtn.dataset.editExp));
      if (x) openExperienceModal(x);
      return;
    }

    const delExpBtn = e.target.closest("[data-del-exp]");
    if (delExpBtn) {
      const id = Number(delExpBtn.dataset.delExp);
      const x = state.experiences.find(item => item.id === id);
      return askConfirm('Delete entry "' + (x ? x.role : "#" + id) + '"?', async () => {
        await apiFetch("/admin/experiences/" + id, { method: "DELETE" });
        showToast("Experience entry deleted.");
        await loadAllData();
      });
    }
  });

  // ==================== INIT ====================
  (async function init() {
    if (state.token) {
      try {
        await apiFetch("/admin/verify");
        showDashboard();
        return;
      } catch (_) {
        state.token = "";
        sessionStorage.removeItem(TOKEN_KEY);
      }
    }
    showLoginScreen("");
  })();
})();
