(() => {
  const DEFAULT_RECORDS = [
    { id: "atlas-2", source: "source.json#/0", incident: "atlas", time: "2025-05-01T09:20:00+00:00", event: "service restored" },
    { id: "atlas-0", source: "source.json#/1", incident: "atlas", time: "2025-05-01T09:00:00+00:00", event: "queue stalled" },
    { id: "atlas-1", source: "source.json#/2", incident: "atlas", time: "2025-05-01T09:08:00+00:00", event: "recovery started" },
    { id: "birch-2", source: "source.json#/3", incident: "birch", time: "2025-05-01T09:20:00+00:00", event: "service restored" },
    { id: "birch-0", source: "source.json#/4", incident: "birch", time: "2025-05-01T09:00:00+00:00", event: "cache expired" },
    { id: "birch-1", source: "source.json#/5", incident: "birch", time: "2025-05-01T09:08:00+00:00", event: "recovery started" },
    { id: "coral-2", source: "source.json#/6", incident: "coral", time: "2025-05-01T09:20:00+00:00", event: "service restored" },
    { id: "coral-0", source: "source.json#/7", incident: "coral", time: "2025-05-01T09:00:00+00:00", event: "worker stopped" },
    { id: "coral-1", source: "source.json#/8", incident: "coral", time: "2025-05-01T09:08:00+00:00", event: "recovery started" },
    { id: "delta-2", source: "source.json#/9", incident: "delta", time: "2025-05-01T09:20:00+00:00", event: "service restored" },
    { id: "delta-0", source: "source.json#/10", incident: "delta", time: "2025-05-01T09:00:00+00:00", event: "disk full" },
    { id: "delta-1", source: "source.json#/11", incident: "delta", time: "2025-05-01T09:08:00+00:00", event: "recovery started" },
    { id: "elm-2", source: "source.json#/12", incident: "elm", time: "2025-05-01T09:20:00+00:00", event: "service restored" },
    { id: "elm-0", source: "source.json#/13", incident: "elm", time: "2025-05-01T09:00:00+00:00", event: "replica delayed" },
    { id: "elm-1", source: "source.json#/14", incident: "elm", time: "2025-05-01T09:08:00+00:00", event: "recovery started" },
    { id: "fern-2", source: "source.json#/15", incident: "fern", time: "2025-05-01T09:20:00+00:00", event: "service restored" },
    { id: "fern-0", source: "source.json#/16", incident: "fern", time: "2025-05-01T09:00:00+00:00", event: "job failed" },
    { id: "fern-1", source: "source.json#/17", incident: "fern", time: "2025-05-01T09:08:00+00:00", event: "recovery started" }
  ];

  let records = DEFAULT_RECORDS.map((r) => ({ ...r }));
  let sortByTime = true;

  const caseSelect = document.getElementById("caseSelect");
  const btnTimeline = document.getElementById("btnTimeline");
  const btnSource = document.getElementById("btnSource");
  const durationBox = document.getElementById("durationBox");
  const spineTrack = document.getElementById("spineTrack");
  const eventsList = document.getElementById("eventsList");
  const queryInput = document.getElementById("queryInput");
  const queryOutput = document.getElementById("queryOutput");
  const eventForm = document.getElementById("eventForm");
  const evError = document.getElementById("evError");

  const norm = (s) => String(s).trim().toLowerCase().replace(/\s+/g, " ");
  const hasOffset = (iso) => /(?:Z|[+-]\d{2}:\d{2})$/i.test(String(iso).trim());
  const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function populateCases() {
    const prev = caseSelect.value;
    caseSelect.replaceChildren();
    const ids = Array.from(new Set(records.map((r) => r.incident)));
    ids.forEach((id) => caseSelect.add(new Option(id.toUpperCase(), id)));
    if (ids.includes(prev)) caseSelect.value = prev;
  }

  function sortRecords(rows) {
    return [...rows].sort((a, b) => Date.parse(a.time) - Date.parse(b.time) || a.id.localeCompare(b.id));
  }

  // Faithful JS port of domain.py:solve()
  function solveQuery(qRaw) {
    const q = norm(qRaw).replace(/\?+$/, "");
    const interval = q.match(/^elapsed time from (.+?) to (.+?) for (.+)$/);
    if (interval) {
      const [, startName, endName, incident] = interval;
      const incRows = records.filter((r) => norm(r.incident) === incident);
      const firstMatches = incRows.filter((r) => norm(r.event) === startName);
      const lastMatches = incRows.filter((r) => norm(r.event) === endName);
      if (startName === endName || firstMatches.length !== 1 || lastMatches.length !== 1) {
        return { status: "insufficient_evidence", answer: null, citations: [] };
      }
      const seconds = (Date.parse(lastMatches[0].time) - Date.parse(firstMatches[0].time)) / 1000;
      if (seconds < 0) return { status: "insufficient_evidence", answer: null, citations: [] };
      return {
        status: "answered",
        answer: `${Number(seconds.toFixed(6))} seconds`,
        method: "named event interval",
        citations: [firstMatches[0], lastMatches[0]].map((r) => ({ id: r.id, source: r.source }))
      };
    }

    const m = q.match(/^(timeline|first event|last event|elapsed time) for (.+)$/);
    if (!m) return { status: "insufficient_evidence", answer: null, citations: [] };
    const [, action, incident] = m;
    let hits = sortRecords(records.filter((r) => norm(r.incident) === incident));
    if (!hits.length) return { status: "insufficient_evidence", answer: null, citations: [] };

    if (action === "elapsed time") {
      if (hits.length < 2) return { status: "insufficient_evidence", answer: null, citations: [] };
      const secs = (Date.parse(hits[hits.length - 1].time) - Date.parse(hits[0].time)) / 1000;
      return {
        status: "answered",
        answer: `${Number(secs.toFixed(6))} seconds`,
        method: action,
        citations: [hits[0], hits[hits.length - 1]].map((r) => ({ id: r.id, source: r.source }))
      };
    }
    if (action === "first event") hits = hits.slice(0, 1);
    if (action === "last event") hits = hits.slice(-1);
    return {
      status: "answered",
      answer: hits.map((r) => `${new Date(r.time).toISOString().replace(".000Z", "Z")} ${r.event}`).join("\n"),
      method: action,
      citations: hits.map((r) => ({ id: r.id, source: r.source }))
    };
  }

  function renderTimeline() {
    const incident = caseSelect.value;
    const rows = records.filter((r) => r.incident === incident);
    const ordered = sortRecords(rows);
    const minT = Date.parse(ordered[0].time);
    const maxT = Date.parse(ordered[ordered.length - 1].time);
    const spanMs = Math.max(1, maxT - minT);
    const mins = ((maxT - minT) / 60000).toFixed(maxT === minT ? 0 : 1).replace(/\.0$/, "");

    durationBox.innerHTML = `<span class="pill">Observation window</span><strong>${mins} minutes (${(maxT - minT) / 1000}s)</strong><div style="font-size:13px;color:var(--muted)">${ordered.length} records · Normalized to UTC</div>`;

    btnTimeline.setAttribute("aria-pressed", String(sortByTime));
    btnSource.setAttribute("aria-pressed", String(!sortByTime));

    const dots = ordered.map((r) => {
      const pct = maxT === minT ? 50 : ((Date.parse(r.time) - minT) / spanMs) * 100;
      const hhmm = new Date(r.time).toISOString().slice(11, 16);
      return `<div class="spine-dot" style="left:${pct}%" title="${escapeHtml(r.event)} (${hhmm}Z)"><span>${hhmm}Z</span></div>`;
    }).join("");
    spineTrack.innerHTML = `<div class="spine-span" style="left:0%;width:100%"></div>${dots}`;

    const list = sortByTime ? ordered : rows;
    eventsList.innerHTML = list.map((r) => {
      const utcIso = new Date(r.time).toISOString().replace(".000Z", "Z");
      const hhmm = utcIso.slice(11, 16);
      return `<details><summary><time>${hhmm}Z</time><span>${escapeHtml(r.event)}</span><span class="src-idx">${escapeHtml(r.id)}</span></summary><small>Citation ID: ${escapeHtml(r.id)}<br>Source: ${escapeHtml(r.source)}<br>Raw timestamp: ${escapeHtml(r.time)}<br>UTC normalized: ${utcIso}</small></details>`;
    }).join("");
  }

  function runQuery() {
    queryOutput.textContent = JSON.stringify(solveQuery(queryInput.value), null, 2);
  }

  caseSelect.addEventListener("change", () => {
    renderTimeline();
    queryInput.value = `Timeline for ${caseSelect.value}`;
    runQuery();
  });
  btnTimeline.addEventListener("click", () => { sortByTime = true; renderTimeline(); });
  btnSource.addEventListener("click", () => { sortByTime = false; renderTimeline(); });
  document.getElementById("runQuery").addEventListener("click", runQuery);
  queryInput.addEventListener("keydown", (e) => { if (e.key === "Enter") runQuery(); });
  document.querySelectorAll("[data-q]").forEach((b) => {
    b.addEventListener("click", () => {
      queryInput.value = b.dataset.q;
      runQuery();
    });
  });

  eventForm.addEventListener("submit", (e) => {
    e.preventDefault();
    evError.textContent = "";
    const ev = document.getElementById("evEvent").value.trim();
    const src = document.getElementById("evSource").value.trim();
    const rawTime = document.getElementById("evTime").value.trim();
    if (!hasOffset(rawTime) || Number.isNaN(Date.parse(rawTime))) {
      evError.textContent = "Provide a valid ISO-8601 timestamp with UTC offset (e.g. Z or +05:30).";
      return;
    }
    const incident = caseSelect.value;
    const id = `${incident}-live-${records.length}`;
    records.push({ id, source: src, incident, time: rawTime, event: ev });
    document.getElementById("evEvent").value = "";
    renderTimeline();
    runQuery();
  });

  document.getElementById("resetData").addEventListener("click", () => {
    records = DEFAULT_RECORDS.map((r) => ({ ...r }));
    evError.textContent = "";
    populateCases();
    caseSelect.value = "atlas";
    queryInput.value = "Timeline for atlas";
    renderTimeline();
    runQuery();
  });

  document.getElementById("exportSnapshot").addEventListener("click", () => {
    const doc = { schema: "09-incident-timeline-builder/1", rows: records };
    const blob = new Blob([JSON.stringify(doc, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "incident-timeline-snapshot.json";
    a.click();
    URL.revokeObjectURL(url);
  });

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = document.getElementById(btn.dataset.copy);
      if (!target) return;
      navigator.clipboard?.writeText(target.textContent.trim()).then(() => {
        const old = btn.textContent;
        btn.textContent = "Copied ✓";
        setTimeout(() => { btn.textContent = old; }, 1400);
      });
    });
  });

  populateCases();
  renderTimeline();
  runQuery();
})();
