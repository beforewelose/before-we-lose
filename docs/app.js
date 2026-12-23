(function () {
  "use strict";

  const state = {
    entries: [],
    archive: "ALL",
    grade: "ALL",
    env: "ALL",
    track: "ALL",
    pinnedOnly: false,
    expanded: new Set(),
  };

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeUrl(raw) {
    if (!raw || typeof raw !== "string") return "";
    const trimmed = raw.trim();
    if (trimmed.startsWith("https://") || trimmed.startsWith("http://")) {
      return trimmed;
    }
    return "";
  }

  function parseDateValue(dateStr) {
    const match = String(dateStr || "").match(/^(\d{4})(?:-(\d{1,2}))?(?:-(\d{1,2}))?/);
    if (!match) return 0;
    const year = Number(match[1]);
    const month = match[2] ? Number(match[2]) : 1;
    const day = match[3] ? Number(match[3]) : 1;
    return Date.UTC(year, month - 1, day);
  }

  function sortEntries(entries) {
    return [...entries].sort((a, b) => {
      const aPinned = Boolean(a.pinned);
      const bPinned = Boolean(b.pinned);

      // 1. Manually pinned entries stay on top
      if (aPinned !== bPinned) return aPinned ? -1 : 1;

      // 2. Among pinned entries, sort by pin_order ascending (lower appears higher)
      if (aPinned && bPinned) {
        const aOrder = Number.isFinite(Number(a.pin_order)) ? Number(a.pin_order) : 9999;
        const bOrder = Number.isFinite(Number(b.pin_order)) ? Number(b.pin_order) : 9999;
        if (aOrder !== bOrder) return aOrder - bOrder;
      }

      // 3. Reverse chronological: newest date first
      const dateDiff = parseDateValue(b.date) - parseDateValue(a.date);
      if (dateDiff !== 0) return dateDiff;

      // 4. Deterministic tie-breaker: higher ID first
      return String(b.id || "").localeCompare(String(a.id || ""), undefined, { numeric: true });
    });
  }

  function getStatusMeta(entry) {
    if (entry.track === "capability") {
      return { cardClass: "status-capability", badgeClass: "badge-cap", label: "CAPABILITY" };
    }
    if (entry.control_held === true) {
      return { cardClass: "status-held", badgeClass: "badge-held", label: "CONTROL HELD" };
    }
    if (entry.control_held === "partial") {
      return { cardClass: "status-partial", badgeClass: "badge-partial", label: "PARTIAL" };
    }
    return { cardClass: "status-breach", badgeClass: "badge-breach", label: "STRAINED / BREACHED" };
  }

  function matchesFilters(entry) {
    if (state.pinnedOnly && !entry.pinned) return false;
    if (state.track !== "ALL" && (entry.track || "control") !== state.track) return false;
    if (state.grade !== "ALL" && entry.evidence_level !== state.grade) return false;
    if (state.env !== "ALL" && entry.environment !== state.env) return false;
    if (state.archive !== "ALL") {
      const secondary = Array.isArray(entry.secondary_archives) ? entry.secondary_archives : [];
      if (entry.archive !== state.archive && !secondary.includes(state.archive)) {
        return false;
      }
    }
    return true;
  }

  function updateStats() {
    const all = state.entries;
    const pinnedCount = all.filter((e) => e.pinned).length;
    const abCount = all.filter((e) => e.evidence_level === "A" || e.evidence_level === "B").length;
    const heldCount = all.filter((e) => (e.track || "control") === "control" && e.control_held === true).length;
    const breachCount = all.filter((e) => (e.track || "control") === "control" && e.control_held === false).length;

    let latestDate = "--";
    if (all.length > 0) {
      const newest = [...all].sort((a, b) => parseDateValue(b.date) - parseDateValue(a.date))[0];
      latestDate = newest.date || "--";
    }

    document.getElementById("stat-total").textContent = String(all.length);
    document.getElementById("stat-pinned").textContent = String(pinnedCount);
    document.getElementById("stat-ab").textContent = String(abCount);
    document.getElementById("stat-held").textContent = String(heldCount);
    document.getElementById("stat-breach").textContent = String(breachCount);
    document.getElementById("stat-updated").textContent = latestDate;
  }

  function renderSources(entry) {
    const items = [];
    const primaryUrl = safeUrl(entry.source);
    const primaryLabel = entry.source_label || entry.source || "Primary source pending";

    if (primaryUrl) {
      items.push(
        `<li><a href="${escapeHtml(primaryUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(primaryLabel)}</a></li>`
      );
    } else {
      items.push(
        `<li>${escapeHtml(primaryLabel)} <span class="pending-note">[url pending verification]</span></li>`
      );
    }

    if (Array.isArray(entry.secondary_sources)) {
      entry.secondary_sources.forEach((src) => {
        const url = safeUrl(src && src.url);
        const label = (src && src.label) || url || "Additional source";
        if (url) {
          items.push(
            `<li><a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(label)}</a></li>`
          );
        } else {
          items.push(
            `<li>${escapeHtml(label)} <span class="pending-note">[url pending verification]</span></li>`
          );
        }
      });
    }

    return `<ul class="source-list">${items.join("")}</ul>`;
  }

  function renderField(label, value, wide) {
    if (!value) return "";
    return `
      <div class="field${wide ? " wide" : ""}">
        <div class="field-label">${escapeHtml(label)}</div>
        <div class="field-value">${escapeHtml(value)}</div>
      </div>
    `;
  }

  function renderCard(entry) {
    const meta = getStatusMeta(entry);
    const isExpanded = state.expanded.has(entry.id);
    const secondary = Array.isArray(entry.secondary_archives) ? entry.secondary_archives : [];
    const archiveBadges = [entry.archive, ...secondary]
      .filter(Boolean)
      .map((name) => `<span class="badge">${escapeHtml(name)}</span>`)
      .join("");

    const pinBadge = entry.pinned
      ? `<span class="badge badge-pin">PINNED${Number.isFinite(Number(entry.pin_order)) ? " #" + escapeHtml(entry.pin_order) : ""}</span>`
      : "";

    const notesBlock = entry.notes ? renderField("Notes / Revision Log", entry.notes, true) : "";

    return `
      <article class="entry-card ${meta.cardClass}${entry.pinned ? " pinned" : ""}" id="${escapeHtml(entry.id)}">
        <button type="button" class="entry-trigger" data-toggle-id="${escapeHtml(entry.id)}" aria-expanded="${isExpanded}">
          <div class="entry-top">
            <div class="entry-id-date">
              <span class="entry-id">${escapeHtml(entry.id)}</span>
              <span class="entry-date">${escapeHtml(entry.date)}</span>
              <span>${escapeHtml((entry.environment || "").toUpperCase())}</span>
            </div>
            <div class="badge-row">
              ${pinBadge}
              <span class="badge ${meta.badgeClass}">${escapeHtml(meta.label)}</span>
              <span class="badge badge-grade">GRADE ${escapeHtml(entry.evidence_level || "?")}</span>
            </div>
          </div>
          <h2 class="entry-title">${escapeHtml(entry.case_name)}</h2>
          <p class="entry-summary">${escapeHtml(entry.interpretation || entry.outcome || "")}</p>
          <div class="badge-row">${archiveBadges}</div>
          <div class="entry-toggle-hint">${isExpanded ? "[- COLLAPSE RECORD]" : "[+ EXPAND 13-FIELD RECORD]"}</div>
        </button>
        ${
          isExpanded
            ? `
          <div class="entry-details">
            ${renderField("Case Name", entry.case_name, true)}
            ${renderField("Date", entry.date, false)}
            ${renderField("Evidence Level", entry.evidence_level, false)}
            ${renderField("AI System", entry.ai_system, true)}
            ${renderField("Restriction", entry.restriction, false)}
            ${renderField("Enforcement", entry.enforcement, false)}
            ${renderField("Awareness", entry.awareness, false)}
            ${renderField("Evasion", entry.evasion, false)}
            ${renderField("Intervention", entry.intervention, false)}
            ${renderField("Outcome", entry.outcome, false)}
            ${renderField("Interpretation", entry.interpretation, true)}
            ${renderField("Uncertainty", entry.uncertainty, true)}
            ${notesBlock}
            <div class="field wide">
              <div class="field-label">Sources</div>
              <div class="field-value">${renderSources(entry)}</div>
            </div>
          </div>
        `
            : ""
        }
      </article>
    `;
  }

  function render() {
    const root = document.getElementById("timeline");
    const filtered = sortEntries(state.entries.filter(matchesFilters));

    if (filtered.length === 0) {
      root.innerHTML = `<div class="empty-state">No entries match the current filters. Try resetting filters above.</div>`;
      return;
    }

    const pinnedItems = filtered.filter((e) => e.pinned);
    const regularItems = filtered.filter((e) => !e.pinned);
    const sections = [];

    if (pinnedItems.length > 0) {
      sections.push(`
        <section class="section-group">
          <div class="section-heading is-pinned">PINNED (${pinnedItems.length})</div>
          ${pinnedItems.map(renderCard).join("")}
        </section>
      `);
    }

    if (regularItems.length > 0) {
      sections.push(`
        <section class="section-group">
          <div class="section-heading">CHRONICLE · NEWEST FIRST (${regularItems.length})</div>
          ${regularItems.map(renderCard).join("")}
        </section>
      `);
    }

    root.innerHTML = sections.join("");

    root.querySelectorAll("[data-toggle-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-toggle-id");
        if (state.expanded.has(id)) {
          state.expanded.delete(id);
        } else {
          state.expanded.add(id);
          if (history.replaceState) {
            history.replaceState(null, "", "#" + encodeURIComponent(id));
          }
        }
        render();
      });
    });
  }

  function bindPillGroup(containerId, key, attr) {
    const container = document.getElementById(containerId);
    container.querySelectorAll(".pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        state[key] = btn.getAttribute(attr);
        container.querySelectorAll(".pill").forEach((el) => el.classList.remove("active"));
        btn.classList.add("active");
        render();
      });
    });
  }

  function bindControls() {
    bindPillGroup("archive-filters", "archive", "data-archive");
    bindPillGroup("grade-filters", "grade", "data-grade");
    bindPillGroup("env-filters", "env", "data-env");
    bindPillGroup("track-filters", "track", "data-track");

    const pinnedBtn = document.getElementById("pinned-only-btn");
    pinnedBtn.addEventListener("click", () => {
      state.pinnedOnly = !state.pinnedOnly;
      pinnedBtn.classList.toggle("active", state.pinnedOnly);
      pinnedBtn.setAttribute("aria-pressed", String(state.pinnedOnly));
      render();
    });

    document.getElementById("reset-btn").addEventListener("click", () => {
      state.archive = "ALL";
      state.grade = "ALL";
      state.env = "ALL";
      state.track = "ALL";
      state.pinnedOnly = false;
      pinnedBtn.classList.remove("active");
      pinnedBtn.setAttribute("aria-pressed", "false");
      document.querySelectorAll(".pill-row").forEach((row) => {
        row.querySelectorAll(".pill").forEach((el, idx) => {
          el.classList.toggle("active", idx === 0);
        });
      });
      render();
    });
  }

  function applyInitialHash() {
    const rawHash = window.location.hash ? decodeURIComponent(window.location.hash.slice(1)) : "";
    if (!rawHash) return;
    const match = state.entries.find((e) => e.id === rawHash);
    if (match) {
      state.expanded.add(match.id);
      requestAnimationFrame(() => {
        const el = document.getElementById(match.id);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }

  async function init() {
    bindControls();
    try {
      const response = await fetch("./data/cases.json", { cache: "no-store" });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status} loading ./data/cases.json`);
      }
      const data = await response.json();
      if (!Array.isArray(data)) {
        throw new Error("cases.json must contain a JSON array");
      }
      state.entries = data;
      updateStats();
      applyInitialHash();
      render();
    } catch (err) {
      document.getElementById("timeline").innerHTML = `
        <div class="error-state">
          Failed to load archive data (${escapeHtml(err.message)}).
          If previewing locally, serve /docs over HTTP (e.g., python3 -m http.server) or open via GitHub Pages.
        </div>
      `;
    }
  }

  init();
})();
