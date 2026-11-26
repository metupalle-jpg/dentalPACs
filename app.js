const KEY = "dentalpacs.v1";
const seed = [
  {
    id: "cbct-001",
    patient: "A. Rahman",
    studyDate: "2026-11-12",
    studyType: "CBCT full arch",
    modality: "CBCT",
    weasis: "weasis://?$dicom%3Aget+-w+%22https%3A%2F%2Fnroduit.github.io%2Fdemo-archive%2FLumbar%2Fmf.xml%22",
    note: "Public Weasis demo volume, so Open in Weasis works before you load a real CBCT."
  },
  {
    id: "cbct-002",
    patient: "M. Chen",
    studyDate: "2026-11-18",
    studyType: "CBCT limited FOV, posterior mandible",
    modality: "CBCT",
    weasis: "",
    note: "Point this row at a local folder once Weasis is installed."
  }
];

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || { studies: seed, reports: [], templates: [], logo: "", signature: "" }; }
  catch { return { studies: seed, reports: [], templates: [], logo: "", signature: "" }; }
}
function save(db) { localStorage.setItem(KEY, JSON.stringify(db)); }
let db = load();
let current = db.studies[0]?.id || null;
let editing = null;

const $ = (id) => document.getElementById(id);

function weasisUri(study) {
  if (study.weasis) return study.weasis;
  if (study.localPath) {
    const cmd = `$dicom:get -l "${study.localPath}"`;
    return "weasis://?" + encodeURIComponent(cmd).replace(/%20/g, "+");
  }
  return "";
}

function renderList() {
  const q = $("q").value.toLowerCase();
  $("list").innerHTML = db.studies
    .filter((s) => !q || `${s.patient} ${s.studyType} ${s.studyDate}`.toLowerCase().includes(q))
    .map((s) => `<div class="row ${s.id === current ? "active" : ""}" data-id="${s.id}">
      <div class="name">${s.patient}</div>
      <div class="meta">${s.studyDate} · ${s.studyType}</div>
    </div>`).join("") || `<p class="note">No studies.</p>`;
}

function renderReports() {
  const q = $("rq").value.toLowerCase();
  const hits = db.reports.filter((r) => !q || `${r.patient} ${r.body} ${r.studyType}`.toLowerCase().includes(q));
  $("reportHits").innerHTML = hits.slice(0, 12).map((r) => `<div class="item" data-rid="${r.id}"><strong>${r.patient}</strong><div class="note">${r.savedAt}</div></div>`).join("") || `<p class="note">No matching reports.</p>`;
  const mine = db.reports.filter((r) => r.studyId === current);
  $("studyReports").innerHTML = mine.map((r) => `<div class="item" data-rid="${r.id}"><strong>${r.savedAt}</strong><div class="note">${r.studyType}</div></div>`).join("") || `<p class="note">No reports on this study yet.</p>`;
  $("templates").innerHTML = db.templates.map((t) => `<div class="item" data-tid="${t.id}"><strong>${t.name}</strong></div>`).join("") || `<p class="note">No templates.</p>`;
}

function fill() {
  const s = db.studies.find((x) => x.id === current);
  if (!s) return;
  $("studyTitle").textContent = `${s.patient} · ${s.studyType}`;
  $("patient").value = s.patient;
  $("studyDate").value = s.studyDate;
  $("studyType").value = s.studyType;
  $("reportAt").value = new Date().toLocaleString();
  if (!editing) {
    $("editor").innerHTML = `<p><strong>Clinical information</strong></p><p></p><p><strong>Findings</strong></p><p></p><p><strong>Impression</strong></p><p></p>`;
  }
  if (db.logo) { $("logo").src = db.logo; $("logo").style.display = "block"; }
  if (db.signature) { $("sig").src = db.signature; $("sig").style.display = "block"; }
  $("status").textContent = "";
}

function select(id) { current = id; editing = null; renderList(); fill(); renderReports(); }

document.addEventListener("click", (e) => {
  const row = e.target.closest("[data-id]");
  if (row) select(row.dataset.id);
  const rid = e.target.closest("[data-rid]");
  if (rid) {
    const r = db.reports.find((x) => x.id === rid.dataset.rid);
    if (!r) return;
    current = r.studyId; editing = r.id;
    renderList(); fill();
    $("editor").innerHTML = r.body;
    $("reportAt").value = r.savedAt;
    renderReports();
  }
  const tid = e.target.closest("[data-tid]");
  if (tid) {
    const t = db.templates.find((x) => x.id === tid.dataset.tid);
    if (t) $("editor").innerHTML = t.body;
  }
});

$("q").oninput = renderList;
$("rq").oninput = renderReports;

$("openWeasis").onclick = () => {
  const s = db.studies.find((x) => x.id === current);
  const uri = s && weasisUri(s);
  if (!uri) { alert("No Weasis target on this study. Use Open a local folder, or install Weasis and point the study at a DICOM folder."); return; }
  location.href = uri;
};
$("openLocal").onclick = () => {
  const path = prompt("Full path to the DICOM folder on this PC", "D:\\\\CBCT\\\\study");
  if (!path) return;
  const s = db.studies.find((x) => x.id === current);
  if (s) { s.localPath = path; save(db); }
  const cmd = `$dicom:get -l "${path}"`;
  location.href = "weasis://?" + encodeURIComponent(cmd).replace(/%20/g, "+");
};

$("save").onclick = () => {
  const s = db.studies.find((x) => x.id === current);
  if (!s) return;
  const now = new Date().toLocaleString();
  const body = $("editor").innerHTML;
  if (editing) {
    const r = db.reports.find((x) => x.id === editing);
    Object.assign(r, { body, savedAt: now, patient: $("patient").value, studyType: $("studyType").value, status: "saved" });
  } else {
    db.reports.unshift({ id: "r" + Date.now(), studyId: s.id, patient: $("patient").value, studyType: $("studyType").value, studyDate: $("studyDate").value, body, savedAt: now, status: "saved" });
  }
  if ($("asTpl").checked) db.templates.unshift({ id: "t" + Date.now(), name: $("studyType").value || "Template", body });
  s.patient = $("patient").value; s.studyDate = $("studyDate").value; s.studyType = $("studyType").value;
  save(db);
  editing = null;
  $("status").textContent = "Saved";
  renderReports();
};

$("saveTpl").onclick = () => {
  const name = prompt("Template name", $("studyType").value || "CBCT report");
  if (!name) return;
  db.templates.unshift({ id: "t" + Date.now(), name, body: $("editor").innerHTML });
  save(db); renderReports();
};

$("pdf").onclick = () => {
  const s = db.studies.find((x) => x.id === current);
  const w = window.open("", "_blank");
  const logo = db.logo ? `<img src="${db.logo}" style="max-height:48px">` : "";
  const sig = db.signature ? `<img src="${db.signature}" style="max-height:56px">` : "";
  w.document.write(`<html><head><title>Report</title></head><body style="font-family:Georgia,serif;max-width:720px;margin:32px auto">
    ${logo}<h2>Dental CBCT report</h2>
    <p><b>Patient</b> ${$("patient").value}<br><b>Study date</b> ${$("studyDate").value}<br><b>Study</b> ${$("studyType").value}<br><b>Report</b> ${$("reportAt").value}</p>
    ${$("editor").innerHTML}
    <p style="margin-top:28px">${sig}<br>Signed ${new Date().toLocaleString()}</p>
    </body></html>`);
  w.document.close(); w.focus(); w.print();
};

$("insertFindings").onclick = () => document.execCommand("insertHTML", false, "<p><strong>Findings</strong></p><p></p>");
$("insertImpression").onclick = () => document.execCommand("insertHTML", false, "<p><strong>Impression</strong></p><p></p>");
document.querySelectorAll("[data-cmd]").forEach((b) => b.onclick = () => document.execCommand(b.dataset.cmd, false, null));

function fileTo(id, key, img) {
  $(id).onchange = () => {
    const f = $(id).files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => { db[key] = r.result; save(db); $(img).src = r.result; $(img).style.display = "block"; if (key === "signature") $("sigStamp").textContent = "Signature stored " + new Date().toLocaleString(); };
    r.readAsDataURL(f);
  };
}
fileTo("logoFile", "logo", "logo");
fileTo("sigFile", "signature", "sig");

$("addStudy").onclick = () => {
  const patient = prompt("Patient name"); if (!patient) return;
  const studyType = prompt("Study type", "CBCT") || "CBCT";
  db.studies.unshift({ id: "s" + Date.now(), patient, studyDate: new Date().toISOString().slice(0, 10), studyType, modality: "CBCT", weasis: "", note: "" });
  save(db); select(db.studies[0].id);
};

renderList(); fill(); renderReports();
