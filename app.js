// Flow Check-in — Application Controller

(function () {
  const state = {
    vertical: "engineering",
    nudgeMinutes: 60,
    focusMode: false,
    hotkey: "CapsLock",
    checkIns: {},
    rows: [],
    editedHours: new Set(),
    renderedAt: Date.now(),
    approved: false,
    postedAt: null,
    reviewSeconds: null,
    uneditedRate: null,
    flowOpen: false,
    holdTimer: null,
    reminderInterval: null
  };

  const $ = (id) => document.getElementById(id);
  const esc = (s) =>
    String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  function getConfig() {
    return window.FLOW_VERTICALS[state.vertical];
  }

  function rebuildRows() {
    state.rows = window.FlowMatcher.buildDraftRows(state.checkIns, getConfig());
    state.renderedAt = Date.now();
    state.editedHours = new Set();
    state.approved = false;
    state.postedAt = null;
    state.reviewSeconds = null;
    state.uneditedRate = null;
  }

  function loadVertical(key) {
    state.vertical = key;
    state.checkIns = Object.assign({}, window.FLOW_VERTICALS[key].initialCheckIns);
    rebuildRows();
    render();
  }

  function render() {
    const cfg = getConfig();

    document.querySelectorAll(".vertical-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.vertical === state.vertical);
    });

    $("tasks-title").textContent = cfg.tasksTitle;
    $("m-qualified-label").textContent = cfg.positiveTag;
    $("btn-export-csv").disabled = !state.approved;

    // Tasks list
    $("tasks-list").innerHTML = cfg.tasks
      .map((t) => {
        const cls = t.tag === cfg.positiveTag ? "tag-positive" : "tag-neutral";
        return `<div class="list-item"><strong>${esc(t.id)}</strong> — ${esc(
          t.name
        )} <span class="tag-badge ${cls}">${esc(t.tag)}</span></div>`;
      })
      .join("");

    // Check-ins list
    const count = Object.keys(state.checkIns).length;
    $("checkin-count").textContent = `${count}/${cfg.hours.length}`;
    $("checkins-list").innerHTML = cfg.hours
      .map((h) => {
        const txt = state.checkIns[h];
        return txt
          ? `<div class="list-item"><span class="time-code">${h}</span>${esc(txt)}</div>`
          : `<div class="list-item"><span class="time-code">${h}</span><span class="missing-txt">No check-in</span></div>`;
      })
      .join("");

    // Quick sample buttons
    $("samples-row").innerHTML =
      `<span class="helper-text" style="margin-right:4px;">Quick demo check-ins:</span>` +
      cfg.quickSamples
        .map(
          (s, i) =>
            `<button type="button" class="chip" data-sample="${i}">${esc(s.label)}</button>`
        )
        .join("");

    document.querySelectorAll("[data-sample]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const s = cfg.quickSamples[Number(btn.dataset.sample)];
        state.checkIns[s.hour] = s.text;
        rebuildRows();
        render();
      });
    });

    // Metrics
    const approvedRows = state.approved ? state.rows : [];
    $("m-logged").textContent = `${approvedRows.length}h`;
    $("m-qualified").textContent = `${
      approvedRows.filter((r) => r.tag === cfg.positiveTag).length
    }h`;
    $("m-unedited").textContent =
      state.uneditedRate !== null
        ? `${state.uneditedRate}% (${state.rows.length - state.editedHours.size}/${
            state.rows.length
          })`
        : "—";
    $("m-review").textContent =
      state.reviewSeconds !== null ? `${state.reviewSeconds}s` : "—";

    // Draft table
    const unresolved = state.rows.filter(
      (r) => !r.taskId || !r.progress.trim() || r.status === "unsure"
    ).length;
    const canApprove = !state.approved && unresolved === 0;

    const pill = state.approved
      ? `<span class="status-pill pill-green">Approved &amp; Synced (${esc(
          state.postedAt
        )})</span>`
      : canApprove
      ? `<span class="status-pill pill-green">All ${state.rows.length} hours ready</span>`
      : `<span class="status-pill pill-amber">${unresolved} hour(s) need review</span>`;

    const rowsHtml = state.rows
      .map((r, idx) => {
        const rowCls = state.approved
          ? "row-approved"
          : r.status === "unaccounted"
          ? "row-unaccounted"
          : r.status === "unsure"
          ? "row-unsure"
          : "";
        const selCls = !r.taskId
          ? r.status === "unsure"
            ? "draft-select needs-confirm"
            : "draft-select needs-attention"
          : "draft-select";
        const opts = [
          `<option value="">— Select —</option>`,
          ...cfg.tasks.map(
            (t) =>
              `<option value="${t.id}" ${r.taskId === t.id ? "selected" : ""}>${esc(
                t.id
              )}: ${esc(t.name)}</option>`
          )
        ].join("");
        const tagHtml = r.tag
          ? `<span class="tag-badge ${
              r.tag === cfg.positiveTag ? "tag-positive" : "tag-neutral"
            }">${esc(r.tag)}</span>`
          : `<span class="tag-badge tag-neutral">—</span>`;

        return `
          <tr class="${rowCls}">
            <td><strong>${r.hour}</strong><div class="helper-text">1h</div></td>
            <td>${
              r.checkIn
                ? esc(r.checkIn)
                : '<span class="row-error">Unaccounted — no check-in</span>'
            }</td>
            <td>
              <select class="${selCls}" data-row="${idx}" data-field="taskId" ${
          state.approved ? "disabled" : ""
        }>${opts}</select>
              ${
                r.note
                  ? `<div class="${
                      r.status === "unaccounted" ? "row-error" : "row-warning"
                    }">${esc(r.note)}</div>`
                  : ""
              }
            </td>
            <td style="white-space:nowrap;">${tagHtml}</td>
            <td>
              <textarea rows="2" class="draft-textarea ${
                !r.progress.trim() ? "needs-attention" : ""
              }" data-row="${idx}" data-field="progress" placeholder="Fill in progress note..." ${
          state.approved ? "disabled" : ""
        }>${esc(r.progress)}</textarea>
            </td>
          </tr>`;
      })
      .join("");

    const footerMsg = state.approved
      ? `<span style="font-size:12px; color:var(--green); font-weight:500;">Synced ${
          state.rows.length
        } entries to ${esc(cfg.systemName)} • <strong>${
          state.uneditedRate
        }% accepted unedited</strong> • <strong>${state.reviewSeconds}s</strong> review${
          state.reviewSeconds < 10 ? " • ⚠ Fast approval (<10s)" : ""
        }</span>`
      : canApprove
      ? `<span style="font-size:12px; color:var(--green); font-weight:500;">Every hour accounted (${state.editedHours.size} edited). Ready to approve.</span>`
      : `<span style="font-size:12px; color:var(--red); font-weight:500;">Fill or confirm ${unresolved} hour(s) before approving.</span>`;

    $("draft-mount").innerHTML = `
      <div class="draft-card">
        <div class="draft-header">
          <div>
            <div class="draft-title">Today's Zero-Scraping Draft — ${esc(cfg.name)}</div>
            <div class="draft-sub">Generated strictly from your hotkey check-ins (zero calendar/Slack scraping)</div>
          </div>
          ${pill}
        </div>
        <div style="overflow-x:auto;">
          <table class="draft-table">
            <thead>
              <tr>
                <th>Hour</th>
                <th>Your Check-in</th>
                <th>Matched Item</th>
                <th>${esc(cfg.tagHeader)}</th>
                <th>Progress Entry</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
        <div class="draft-footer">
          ${footerMsg}
          <button id="btn-approve" class="btn btn-approve" ${canApprove ? "" : "disabled"}>
            ${
              state.approved
                ? "Approved &amp; Synced ✓"
                : `Approve &amp; Sync to ${esc(cfg.systemName)}`
            }
          </button>
        </div>
      </div>`;

    document.querySelectorAll("[data-row]").forEach((el) => {
      const ev = el.tagName === "SELECT" ? "change" : "input";
      el.addEventListener(ev, () => {
        const idx = Number(el.dataset.row);
        const row = state.rows[idx];
        state.editedHours.add(row.hour);
        if (el.dataset.field === "taskId") {
          const t = cfg.tasks.find((x) => x.id === el.value);
          row.taskId = t ? t.id : "";
          row.taskName = t ? t.name : "";
          row.tag = t ? t.tag : "";
          row.status = t ? "matched" : "unaccounted";
          row.note = t ? null : "Select an item before approving.";
          render();
        } else {
          row.progress = el.value;
          const left = state.rows.filter(
            (r) => !r.taskId || !r.progress.trim() || r.status === "unsure"
          ).length;
          $("btn-approve").disabled = left > 0;
          el.classList.toggle("needs-attention", !el.value.trim());
        }
      });
    });

    $("btn-approve").addEventListener("click", () => {
      state.approved = true;
      state.postedAt = new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
      });
      state.reviewSeconds = Number(
        Math.max(0.1, (Date.now() - state.renderedAt) / 1000).toFixed(1)
      );
      state.uneditedRate = Math.round(
        ((state.rows.length - state.editedHours.size) / state.rows.length) * 100
      );
      render();
    });
  }

  // Export CSV for CFO / R&D Auditor / Clio Billing
  function exportCSV() {
    if (!state.approved) return;
    const cfg = getConfig();
    const header = ["Hour", "Duration (h)", "Task/Matter ID", "Name", cfg.tagHeader, "Progress Entry"];
    const lines = [
      header.join(","),
      ...state.rows.map((r) =>
        [
          r.hour,
          "1",
          r.taskId,
          `"${(r.taskName || "").replace(/"/g, '""')}"`,
          `"${(r.tag || "").replace(/"/g, '""')}"`,
          `"${(r.progress || "").replace(/"/g, '""')}"`
        ].join(",")
      )
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `flow-checkin-${state.vertical}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  // Focus Mode & 30s Reminder
  function formatPhrase(m) {
    if (m === 60) return "past hour";
    if (m === 120) return "past 2 hours";
    return `past ${m} minutes`;
  }

  function dismissReminder() {
    if (state.reminderInterval) {
      clearInterval(state.reminderInterval);
      state.reminderInterval = null;
    }
    $("flow-reminder").classList.add("hidden");
  }

  function showReminder() {
    if (state.focusMode) {
      dismissReminder();
      const btn = $("btn-demo-reminder");
      btn.textContent = "Muted (Focus Mode)";
      setTimeout(() => (btn.textContent = "Demo Reminder"), 1600);
      return;
    }
    dismissReminder();
    closeFlow();
    let sec = 30;
    $("flow-reminder-text").textContent = `You haven't updated anything in the ${formatPhrase(
      state.nudgeMinutes
    )}. Would you like to update anything?`;
    $("flow-reminder-countdown").textContent = `${sec}s`;
    $("flow-reminder-bar").style.width = "100%";
    $("flow-reminder").classList.remove("hidden");

    state.reminderInterval = setInterval(() => {
      sec -= 1;
      if (sec <= 0) return dismissReminder();
      $("flow-reminder-countdown").textContent = `${sec}s`;
      $("flow-reminder-bar").style.width = `${(sec / 30) * 100}%`;
    }, 1000);
  }

  function syncFocusUI() {
    $("btn-focus-mode").textContent = state.focusMode
      ? "Focus Mode: ON"
      : "Focus Mode: OFF";
    $("btn-focus-mode").classList.toggle("btn-focus-on", state.focusMode);
    $("setting-focus").checked = state.focusMode;
    document
      .querySelector("#btn-flow-trigger .flow-dot")
      .classList.toggle("focus-muted", state.focusMode);
    if (state.focusMode) dismissReminder();
  }

  function openFlow() {
    dismissReminder();
    state.flowOpen = true;
    const hours = getConfig().hours;
    const nextHour = hours.find((h) => !state.checkIns[h]) || hours[hours.length - 1];
    $("flow-hour-select").value = nextHour;
    $("flow-overlay").classList.remove("hidden");
    $("flow-dock").classList.add("hidden");
    setTimeout(() => $("flow-input").focus(), 20);
  }

  function closeFlow() {
    state.flowOpen = false;
    $("flow-overlay").classList.add("hidden");
    $("flow-dock").classList.remove("hidden");
  }

  // Event bindings
  document.querySelectorAll(".vertical-btn").forEach((b) => {
    b.addEventListener("click", () => loadVertical(b.dataset.vertical));
  });
  $("btn-focus-mode").addEventListener("click", () => {
    state.focusMode = !state.focusMode;
    syncFocusUI();
  });
  $("setting-focus").addEventListener("change", (e) => {
    state.focusMode = e.target.checked;
    syncFocusUI();
  });
  $("setting-nudge").addEventListener("change", (e) => {
    state.nudgeMinutes = Number(e.target.value) || 60;
  });
  $("setting-hotkey").addEventListener("change", (e) => {
    state.hotkey = e.target.value;
    $("flow-hotkey-label").textContent = state.hotkey;
  });
  $("btn-demo-reminder").addEventListener("click", showReminder);
  $("btn-reminder-close").addEventListener("click", dismissReminder);
  $("btn-reminder-update").addEventListener("click", openFlow);
  $("btn-flow-trigger").addEventListener("click", openFlow);
  $("btn-flow-close").addEventListener("click", closeFlow);
  $("btn-export-csv").addEventListener("click", exportCSV);
  $("btn-reset").addEventListener("click", () => loadVertical(state.vertical));

  $("btn-import").addEventListener("click", () => $("import-modal").classList.remove("hidden"));
  $("btn-close-import").addEventListener("click", () => $("import-modal").classList.add("hidden"));
  $("btn-apply-import").addEventListener("click", () => {
    const lines = $("import-lines")
      .value.split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (!lines.length) return;
    const hours = getConfig().hours;
    state.checkIns = {};
    let idx = 0;
    for (const line of lines) {
      const m = line.match(/^(\d{1,2})(?::00)?\s*[-:—]?\s*(.+)$/);
      if (m) {
        const hh = String(parseInt(m[1], 10)).padStart(2, "0") + ":00";
        state.checkIns[hh] = m[2].trim();
      } else if (idx < hours.length) {
        state.checkIns[hours[idx++]] = line;
      }
    }
    $("import-modal").classList.add("hidden");
    rebuildRows();
    render();
  });

  $("flow-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const txt = $("flow-input").value.trim();
    if (!txt) return;
    const hr = $("flow-hour-select").value;
    state.checkIns[hr] = txt;
    $("flow-input").value = "";
    closeFlow();
    rebuildRows();
    render();
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && state.flowOpen) return closeFlow();
    if (
      (e.key === state.hotkey || e.code === state.hotkey) &&
      !e.repeat &&
      !state.holdTimer &&
      !state.flowOpen
    ) {
      state.holdTimer = setTimeout(() => {
        state.holdTimer = null;
        openFlow();
      }, 250);
    }
  });
  window.addEventListener("keyup", (e) => {
    if ((e.key === state.hotkey || e.code === state.hotkey) && state.holdTimer) {
      clearTimeout(state.holdTimer);
      state.holdTimer = null;
    }
  });

  loadVertical("engineering");
  syncFocusUI();
})();
