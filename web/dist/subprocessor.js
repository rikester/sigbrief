import { SUBPROCESSOR_CATALOG, escapeHtml } from '/sigbrief-core.js';

const $ = (id) => document.getElementById(id);

const selectedIds = new Set(['aws', 'cloudflare', 'stripe', 'github', 'google-workspace']);
const customVendors = [];

function showToast(msg) {
  const el = $('sp-toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => { el.hidden = true; }, 2800);
}

function getActiveList() {
  const builtIn = SUBPROCESSOR_CATALOG.filter((s) => selectedIds.has(s.id));
  return [...builtIn, ...customVendors];
}

function renderChips() {
  const container = $('sp-chips');
  container.replaceChildren();
  for (const s of SUBPROCESSOR_CATALOG) {
    const lbl = document.createElement('label');
    lbl.className = 'sub-chip';
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = selectedIds.has(s.id);
    cb.addEventListener('change', () => {
      if (cb.checked) selectedIds.add(s.id);
      else selectedIds.delete(s.id);
      renderTable();
    });
    lbl.append(cb, document.createTextNode(s.name));
    container.appendChild(lbl);
  }
}

function renderTable() {
  const list = getActiveList();
  $('sp-count').textContent = String(list.length);
  const tbody = $('sp-tbody');
  tbody.replaceChildren();

  for (const item of list) {
    const tr = document.createElement('tr');
    const td1 = document.createElement('td');
    const strong = document.createElement('strong');
    strong.textContent = item.name;
    td1.appendChild(strong);

    const td2 = document.createElement('td');
    td2.textContent = item.purpose;

    const td3 = document.createElement('td');
    td3.textContent = item.location;

    const td4 = document.createElement('td');
    if (item.dpaUrl) {
      const a = document.createElement('a');
      a.href = item.dpaUrl;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.textContent = 'View DPA';
      td4.appendChild(a);
    } else {
      td4.textContent = 'On file';
    }

    tr.append(td1, td2, td3, td4);
    tbody.appendChild(tr);
  }
}

function buildMarkdown() {
  const co = $('sp-company').value.trim() || 'Our Company';
  const email = $('sp-email').value.trim() || 'privacy@example.com';
  const list = getActiveList();
  return [
    `# ${co} — Authorized Subprocessors`,
    `Last updated: ${new Date().toISOString().slice(0, 10)} · Privacy / DPA contact: ${email}`,
    '',
    '| Subprocessor | Purpose | Hosting Region | DPA Reference |',
    '| :--- | :--- | :--- | :--- |',
    ...list.map((s) => `| ${s.name} | ${s.purpose} | ${s.location} | ${s.dpaUrl || 'Available upon request'} |`)
  ].join('\n');
}

function buildHtmlSnippet() {
  const list = getActiveList();
  const rows = list.map((s) =>
    `    <tr><td><strong>${escapeHtml(s.name)}</strong></td><td>${escapeHtml(s.purpose)}</td><td>${escapeHtml(s.location)}</td></tr>`
  ).join('\n');
  return `<table>\n  <thead><tr><th>Subprocessor</th><th>Purpose</th><th>Hosting Region</th></tr></thead>\n  <tbody>\n${rows}\n  </tbody>\n</table>`;
}

renderChips();
renderTable();

$('custom-sp-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = $('custom-name').value.trim();
  const purpose = $('custom-purpose').value.trim() || 'Cloud service';
  const location = $('custom-region').value.trim() || 'United States';
  if (!name) return;
  customVendors.push({ name, purpose, location, dpaUrl: '' });
  $('custom-name').value = '';
  $('custom-purpose').value = '';
  $('custom-region').value = '';
  renderTable();
  showToast(`Added ${name} to your subprocessor register.`);
});

$('copy-sp-md').addEventListener('click', async () => {
  await navigator.clipboard.writeText(buildMarkdown());
  showToast('Copied Markdown Subprocessor Register to clipboard.');
});

$('copy-sp-html').addEventListener('click', async () => {
  await navigator.clipboard.writeText(buildHtmlSnippet());
  showToast('Copied clean HTML table to clipboard.');
});
