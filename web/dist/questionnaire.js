import {
  SUBPROCESSOR_CATALOG,
  DEFAULT_PROFILE,
  buildQuestionnaire,
  parseCsv,
  matchCustomerQuestions,
  buildQuestionnaireCsv,
  buildMatchedCsv,
  buildTrustCenterHtml,
  buildComplianceMarkdownPack
} from '/sigbrief-core.js';

const $ = (id) => document.getElementById(id);

let profile = loadProfile();
let library = buildQuestionnaire(profile);
let matchedRows = [];
let proActive = localStorage.getItem('sigbrief_pro_active') === 'true';

function loadProfile() {
  try {
    const raw = localStorage.getItem('sigbrief_profile');
    return raw ? { ...DEFAULT_PROFILE, ...JSON.parse(raw) } : { ...DEFAULT_PROFILE };
  } catch {
    return { ...DEFAULT_PROFILE };
  }
}

function saveProfile() {
  localStorage.setItem('sigbrief_profile', JSON.stringify(profile));
}

function toast(msg, err = false) {
  const el = $('studio-toast');
  el.textContent = msg;
  el.classList.toggle('is-error', err);
  el.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { el.hidden = true; }, 3500);
}

function downloadFile(content, filename, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function updatePlanUI() {
  const badge = $('plan-status-badge');
  badge.textContent = proActive ? 'PRO ACTIVE' : 'FREE PREVIEW';
  badge.className = `badge ${proActive ? 'badge-pass' : 'badge-warn'}`;
  $('open-pro-btn').textContent = proActive ? 'Pro Active' : 'Unlock Pro ($49)';
}

function hydrateForm() {
  $('pf-company').value = profile.companyName;
  $('pf-domain').value = profile.domain;
  $('pf-sec-email').value = profile.securityEmail;
  $('pf-priv-email').value = profile.privacyEmail;
  $('pf-hosting').value = profile.hosting;
  $('pf-db').value = profile.database;
  $('pf-auth').value = profile.authStack;
  $('pf-ai').value = profile.aiUsage;
  $('pf-compliance').value = profile.complianceStage;
  $('pf-region').value = profile.dataRegion;
  $('pf-backups').value = profile.backupSchedule;
  $('pf-color').value = /^#[0-9A-Fa-f]{6}$/.test(profile.accentColor) ? profile.accentColor : '#1D4ED8';

  const container = $('subprocessor-chips');
  container.replaceChildren();
  const activeSet = new Set(profile.subprocessors || []);
  for (const sub of SUBPROCESSOR_CATALOG) {
    const lbl = document.createElement('label');
    lbl.className = 'sub-chip';
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.value = sub.id;
    cb.checked = activeSet.has(sub.id);
    cb.addEventListener('change', () => {
      const next = new Set(profile.subprocessors || []);
      if (cb.checked) next.add(sub.id); else next.delete(sub.id);
      profile.subprocessors = Array.from(next);
    });
    lbl.append(cb, document.createTextNode(sub.name));
    container.appendChild(lbl);
  }
}

function populateDomainFilter() {
  const sel = $('domain-filter');
  const current = sel.value || 'ALL';
  sel.replaceChildren();
  const domains = ['ALL', ...new Set(library.map((q) => q.domain))];
  for (const d of domains) {
    const opt = document.createElement('option');
    opt.value = d;
    opt.textContent = d === 'ALL' ? `All 8 Domains (${library.length})` : d;
    sel.appendChild(opt);
  }
  sel.value = domains.includes(current) ? current : 'ALL';
}

function renderLibrary() {
  const filter = $('domain-filter').value || 'ALL';
  const tbody = $('library-body');
  tbody.replaceChildren();

  for (const item of library) {
    if (filter !== 'ALL' && item.domain !== filter) continue;
    const tr = document.createElement('tr');

    const tdId = document.createElement('td');
    tdId.style.fontFamily = 'var(--mono)';
    tdId.style.fontWeight = '700';
    tdId.textContent = item.id;

    const tdQ = document.createElement('td');
    const dom = document.createElement('div');
    dom.className = 'mono-tag';
    dom.textContent = item.domain;
    const qTxt = document.createElement('strong');
    qTxt.textContent = item.question;
    tdQ.append(dom, qTxt);

    const tdA = document.createElement('td');
    const ta = document.createElement('textarea');
    ta.rows = 3;
    ta.style.width = '100%';
    ta.style.minWidth = '260px';
    ta.style.border = '1px solid #CBD5E1';
    ta.style.borderRadius = '6px';
    ta.style.padding = '6px 8px';
    ta.style.fontSize = '0.86rem';
    ta.setAttribute('aria-label', `Answer for ${item.id}`);
    ta.value = item.answer;
    ta.addEventListener('input', () => { item.answer = ta.value; });
    tdA.appendChild(ta);

    const tdS = document.createElement('td');
    const badge = document.createElement('span');
    badge.className = `badge ${item.status === 'Ready' ? 'badge-pass' : 'badge-warn'}`;
    badge.textContent = item.status.toUpperCase();
    tdS.appendChild(badge);

    tr.append(tdId, tdQ, tdA, tdS);
    tbody.appendChild(tr);
  }
}

function renderMatcher() {
  if (!matchedRows.length) {
    $('matcher-wrap').hidden = true;
    $('download-matched-csv').hidden = true;
    return;
  }
  $('matcher-wrap').hidden = false;
  $('download-matched-csv').hidden = false;

  const tbody = $('matcher-body');
  tbody.replaceChildren();
  for (const r of matchedRows) {
    const tr = document.createElement('tr');
    const tdN = document.createElement('td');
    tdN.textContent = String(r.rowNum);

    const tdQ = document.createElement('td');
    tdQ.textContent = r.customerQuestion;

    const tdM = document.createElement('td');
    const badge = document.createElement('span');
    badge.className = `badge ${r.confidence >= 60 ? 'badge-pass' : r.confidence > 0 ? 'badge-warn' : 'badge-fail'}`;
    badge.textContent = `${r.matchedId} · ${r.confidence}%`;
    tdM.appendChild(badge);

    const tdA = document.createElement('td');
    const ta = document.createElement('textarea');
    ta.rows = 3;
    ta.style.width = '100%';
    ta.style.minWidth = '260px';
    ta.style.border = '1px solid #CBD5E1';
    ta.style.borderRadius = '6px';
    ta.style.padding = '6px 8px';
    ta.style.fontSize = '0.85rem';
    ta.value = r.draftAnswer;
    ta.addEventListener('input', () => { r.draftAnswer = ta.value; });
    tdA.appendChild(ta);

    tr.append(tdN, tdQ, tdM, tdA);
    tbody.appendChild(tr);
  }
}

function runMatcherOnCsvText(csvText) {
  const rows = parseCsv(csvText);
  if (!rows.length) {
    toast('Uploaded CSV appears empty.', true);
    return;
  }
  // Pick the column with the longest average question text (handles ID + Question spreadsheets cleanly)
  const firstRow = rows[0];
  let qCol = 0;
  let bestAvg = 0;
  const startIdx = /question|control|requirement|inquiry/i.test(firstRow.join(' ')) ? 1 : 0;
  const dataRows = rows.slice(startIdx);
  for (let col = 0; col < firstRow.length; col += 1) {
    const avg = dataRows.reduce((s, r) => s + String(r[col] || '').length, 0) / Math.max(1, dataRows.length);
    if (avg > bestAvg) { bestAvg = avg; qCol = col; }
  }
  const questions = dataRows.map((r) => r[qCol]).filter((q) => String(q || '').trim().length > 5);
  const limited = proActive ? questions : questions.slice(0, 10);
  matchedRows = matchCustomerQuestions(limited, library);
  renderMatcher();
  if (!proActive && questions.length > 10) {
    toast(`Matched first 10 of ${questions.length} rows (Free preview). Unlock Pro to match & export all ${questions.length} rows.`);
  } else {
    toast(`Auto-matched ${matchedRows.length} customer security questions locally in your browser.`);
  }
}

function init() {
  updatePlanUI();
  hydrateForm();
  populateDomainFilter();
  renderLibrary();

  $('profile-form').addEventListener('submit', (e) => {
    e.preventDefault();
    profile = {
      ...profile,
      companyName: $('pf-company').value.trim() || DEFAULT_PROFILE.companyName,
      domain: $('pf-domain').value.trim() || DEFAULT_PROFILE.domain,
      securityEmail: $('pf-sec-email').value.trim() || DEFAULT_PROFILE.securityEmail,
      privacyEmail: $('pf-priv-email').value.trim() || DEFAULT_PROFILE.privacyEmail,
      hosting: $('pf-hosting').value.trim() || DEFAULT_PROFILE.hosting,
      database: $('pf-db').value.trim() || DEFAULT_PROFILE.database,
      authStack: $('pf-auth').value.trim() || DEFAULT_PROFILE.authStack,
      aiUsage: $('pf-ai').value.trim() || DEFAULT_PROFILE.aiUsage,
      complianceStage: $('pf-compliance').value,
      dataRegion: $('pf-region').value.trim() || DEFAULT_PROFILE.dataRegion,
      backupSchedule: $('pf-backups').value.trim() || DEFAULT_PROFILE.backupSchedule,
      accentColor: $('pf-color').value
    };
    saveProfile();
    library = buildQuestionnaire(profile);
    renderLibrary();
    toast('Updated all 60 security answers and saved your stack profile locally.');
  });

  $('domain-filter').addEventListener('change', renderLibrary);

  $('copy-preview-md').addEventListener('click', async () => {
    const md = library.slice(0, 15).map((x) => `### ${x.id} — ${x.question}\n${x.answer}`).join('\n\n');
    await navigator.clipboard.writeText(md);
    toast('Copied 15-question Markdown preview to clipboard.');
  });

  $('export-60-csv').addEventListener('click', () => {
    if (!proActive) {
      $('pro-dialog').showModal();
      toast('Full 60-question CSV export unlocks with SigBrief Pro ($49 one-time).');
      return;
    }
    const slug = profile.domain.replace(/[^a-z0-9.-]/gi, '-');
    downloadFile(buildQuestionnaireCsv(library), `${slug}-sig-lite-60q.csv`, 'text/csv;charset=utf-8');
    toast('Exported complete 60-question SIG-Lite CSV.');
  });

  $('export-trust-html').addEventListener('click', () => {
    const slug = profile.domain.replace(/[^a-z0-9.-]/gi, '-');
    downloadFile(buildTrustCenterHtml(profile, proActive), `${slug}-security-trust-center.html`, 'text/html;charset=utf-8');
    toast(proActive ? 'Downloaded watermark-free Trust Center (security.html).' : 'Downloaded Trust Center preview HTML (upgrade to Pro to remove watermark).');
  });

  $('export-policy-md').addEventListener('click', () => {
    if (!proActive) {
      $('pro-dialog').showModal();
      toast('Compliance Policy Starter Pack unlocks with SigBrief Pro.');
      return;
    }
    const slug = profile.domain.replace(/[^a-z0-9.-]/gi, '-');
    downloadFile(buildComplianceMarkdownPack(profile), `${slug}-security-policy-pack.md`, 'text/markdown;charset=utf-8');
    toast('Downloaded Compliance Policy Starter Pack (.md).');
  });

  $('print-brief-btn').addEventListener('click', () => window.print());

  $('csv-file-input').addEventListener('change', (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => runMatcherOnCsvText(String(reader.result || ''));
    reader.readAsText(f);
  });

  $('load-sample-rfp').addEventListener('click', () => {
    const sample = [
      'ID,Security Question',
      '1,"Is customer data encrypted in transit using TLS 1.2 or higher?"',
      '2,"Is data encrypted at rest using AES-256?"',
      '3,"Do you enforce MFA for all internal engineers accessing production?"',
      '4,"Do you use customer data to train external AI or LLM models?"',
      '5,"What is your current SOC 2 or ISO 27001 certification status?"',
      '6,"How quickly are customers notified after a confirmed data breach?"',
      '7,"Do you process or store raw credit cardholder data (PCI-DSS)?"',
      '8,"What email authentication records (SPF, DMARC) protect your domain?"',
      '9,"Do you offer a GDPR Data Processing Addendum (DPA) and subprocessor list?"',
      '10,"How frequently are backups taken and what is your RPO/RTO?"',
      '11,"How quickly is employee access revoked upon offboarding?"',
      '12,"Do you maintain a vulnerability disclosure channel or security.txt?"'
    ].join('\n');
    runMatcherOnCsvText(sample);
  });

  $('download-matched-csv').addEventListener('click', () => {
    if (!proActive) {
      $('pro-dialog').showModal();
      toast('Exporting filled buyer CSVs unlocks with SigBrief Pro.');
      return;
    }
    const slug = profile.domain.replace(/[^a-z0-9.-]/gi, '-');
    downloadFile(buildMatchedCsv(matchedRows), `${slug}-filled-buyer-questionnaire.csv`, 'text/csv;charset=utf-8');
    toast('Downloaded filled buyer questionnaire CSV.');
  });

  $('open-pro-btn').addEventListener('click', () => $('pro-dialog').showModal());
  $('close-pro-btn').addEventListener('click', () => $('pro-dialog').close());

  $('license-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const key = $('license-input').value.trim().toUpperCase();
    const msg = $('license-msg');
    msg.textContent = 'Verifying license key...';
    try {
      const res = await fetch('/api/verify-license', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key })
      });
      const data = await res.json();
      if (res.ok && data.valid) {
        proActive = true;
        localStorage.setItem('sigbrief_pro_active', 'true');
        localStorage.setItem('sigbrief_pro_key', key);
        updatePlanUI();
        msg.textContent = 'SigBrief Pro unlocked! All exports are now active.';
        toast('SigBrief Pro activated!');
        setTimeout(() => $('pro-dialog').close(), 900);
      } else {
        msg.textContent = data.error || 'License key not recognized.';
      }
    } catch {
      msg.textContent = 'Network error verifying key. Please retry.';
    }
  });
}

init();
