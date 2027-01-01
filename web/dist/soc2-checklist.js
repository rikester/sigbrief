(() => {
  const STORAGE_KEY = 'sigbrief_soc2_v1';

  const DOMAINS = [
    {
      name: '1. Identity & Access Management',
      items: [
        { id: 'iam-mfa', title: 'Enforce phishing-resistant MFA across cloud, code & email', hint: 'Required on AWS/GCP/Cloudflare, GitHub, and workspace email.' },
        { id: 'iam-sso', title: 'Centralize employee logins with SSO or hardware-backed IdP', hint: 'Google Workspace, Okta, or Entra ID for onboarding/offboarding.' },
        { id: 'iam-offboard', title: 'Documented <24h offboarding revocation checklist', hint: 'Revoke SSH keys, API tokens, GitHub org seats, and VPN access.' },
        { id: 'iam-least', title: 'Quarterly least-privilege review for production DB & admin roles', hint: 'Separate read-only support access from production root credentials.' }
      ]
    },
    {
      name: '2. DNS & Email Authentication',
      items: [
        { id: 'dns-spf', title: 'Publish strict SPF record (~all or -all)', hint: 'Verify via SigBrief DMARC Checker.', toolHref: '/dmarc-security-check', toolLabel: 'DMARC Checker' },
        { id: 'dns-dmarc', title: 'Enforce _dmarc TXT policy (p=quarantine or p=reject)', hint: 'Prevents domain spoofing flagged by BitSight & vendor scanners.', toolHref: '/dmarc-security-check', toolLabel: 'DMARC Checker' },
        { id: 'dns-dkim', title: 'Sign all outbound transactional & corporate mail with DKIM', hint: 'Verify 2048-bit keys where supported by your mail provider.' },
        { id: 'dns-caa', title: 'Publish DNS CAA records restricting TLS certificate issuance', hint: 'Limits issuance to your chosen CA (e.g., letsencrypt.org, pki.goog).', toolHref: '/', toolLabel: 'Live Scanner' }
      ]
    },
    {
      name: '3. AppSec & HTTP Security Headers',
      items: [
        { id: 'app-hsts', title: 'Enable Strict-Transport-Security (HSTS Preload)', hint: 'Enforce HTTPS with max-age >= 31536000.', toolHref: '/security-txt-generator', toolLabel: 'Headers Generator' },
        { id: 'app-csp', title: 'Deploy Content-Security-Policy & X-Frame-Options', hint: 'Mitigates XSS and clickjacking on marketing & app origins.', toolHref: '/security-txt-generator', toolLabel: 'Headers Generator' },
        { id: 'app-sectxt', title: 'Host RFC 9116 /.well-known/security.txt', hint: 'Gives researchers & enterprise scanners a verified disclosure path.', toolHref: '/security-txt-generator', toolLabel: 'security.txt Builder' },
        { id: 'app-deps', title: 'Enable automated dependency & secret scanning (Dependabot / CI)', hint: 'Block leaked API keys on push and patch critical CVEs within SLAs.' }
      ]
    },
    {
      name: '4. Cloud Infrastructure & Encryption',
      items: [
        { id: 'cld-tls', title: 'Enforce TLS 1.2+ (prefer TLS 1.3) for all data in transit', hint: 'Disable legacy TLS 1.0/1.1 ciphers on edge load balancers.' },
        { id: 'cld-aes', title: 'Verify AES-256 encryption at rest on databases, buckets & backups', hint: 'Cloud provider KMS-managed or customer-managed keys.' },
        { id: 'cld-bak', title: 'Automated encrypted backups with quarterly restore drill', hint: 'Log at least one test restore timestamp for enterprise buyers.' },
        { id: 'cld-env', title: 'Strict staging vs. production isolation (no prod PII in dev)', hint: 'Separate VPC/projects, credentials, and synthetic seed data.' }
      ]
    },
    {
      name: '5. Privacy & Vendor Governance',
      items: [
        { id: 'prv-sub', title: 'Publish up-to-date GDPR Subprocessor Register', hint: 'List cloud, DB, auth, and AI API vendors with regions & DPAs.', toolHref: '/subprocessor-generator', toolLabel: 'Subprocessor Builder' },
        { id: 'prv-dpa', title: 'Prepare countersign-ready Data Processing Addendum (DPA)', hint: 'Include SCCs where cross-border EU/UK data transfers occur.' },
        { id: 'prv-pol', title: 'Maintain accessible /privacy and /terms pages', hint: 'Verified automatically by SigBrief external posture checks.', toolHref: '/', toolLabel: 'Live Scanner' },
        { id: 'prv-ai', title: 'Confirm zero-training / zero-retention commercial AI API terms', hint: 'Critical question on modern enterprise SIG-Lite & CAIQ reviews.' }
      ]
    },
    {
      name: '6. Incident Response & Trust Transparency',
      items: [
        { id: 'ir-plan', title: 'Written Incident Response Plan with 24–72h customer SLA', hint: 'Define severity levels, escalation owners, and breach notice steps.' },
        { id: 'ir-logs', title: 'Centralized immutable audit & auth logs (>= 90 days retention)', hint: 'Track admin actions, role changes, and failed sign-ins.' },
        { id: 'ir-stat', title: 'Public /status page or uptime monitoring commitment', hint: 'Shows operational maturity during procurement evaluation.' },
        { id: 'ir-tc', title: 'Publish self-hosted Trust Center (/security) & 60-Q SIG-Lite pack', hint: 'Cut questionnaire turnaround from days to minutes.', toolHref: '/questionnaire', toolLabel: '60-Q Studio' }
      ]
    }
  ];

  let checkedMap = {};
  try {
    checkedMap = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') || {};
  } catch {
    checkedMap = {};
  }
  let activeFilter = 'all';

  const domainsEl = document.getElementById('chk-domains');
  const pctEl = document.getElementById('chk-pct');
  const countEl = document.getElementById('chk-count');
  const barEl = document.getElementById('chk-bar');
  const toastEl = document.getElementById('chk-toast');

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(checkedMap));
    } catch {
      // Ignore storage quota issues
    }
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
  }

  function updateScore() {
    const allItems = DOMAINS.flatMap((d) => d.items);
    const done = allItems.filter((it) => Boolean(checkedMap[it.id])).length;
    const pct = Math.round((done / allItems.length) * 100);
    countEl.textContent = String(done);
    pctEl.textContent = String(pct);
    barEl.style.width = `${pct}%`;
  }

  function render() {
    domainsEl.replaceChildren();
    for (const domain of DOMAINS) {
      const visible = domain.items.filter((it) => {
        const isDone = Boolean(checkedMap[it.id]);
        if (activeFilter === 'remaining') return !isDone;
        if (activeFilter === 'done') return isDone;
        return true;
      });
      if (!visible.length) continue;

      const card = document.createElement('section');
      card.className = 'card';

      const heading = document.createElement('h2');
      heading.style.margin = '0 0 12px';
      heading.style.fontSize = '1.15rem';
      heading.textContent = domain.name;
      card.appendChild(heading);

      const list = document.createElement('div');
      list.style.display = 'grid';
      list.style.gap = '10px';

      for (const it of visible) {
        const row = document.createElement('div');
        row.style.display = 'flex';
        row.style.justifyContent = 'space-between';
        row.style.alignItems = 'flex-start';
        row.style.gap = '12px';
        row.style.padding = '10px 12px';
        row.style.border = '1px solid var(--line)';
        row.style.borderRadius = '8px';
        row.style.background = checkedMap[it.id] ? '#F0FDF4' : 'var(--paper)';

        const lbl = document.createElement('label');
        lbl.style.display = 'flex';
        lbl.style.alignItems = 'flex-start';
        lbl.style.gap = '10px';
        lbl.style.cursor = 'pointer';
        lbl.style.flex = '1';

        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = Boolean(checkedMap[it.id]);
        cb.style.marginTop = '4px';
        cb.addEventListener('change', () => {
          checkedMap[it.id] = cb.checked;
          saveState();
          updateScore();
          render();
        });

        const textWrap = document.createElement('div');
        const titleEl = document.createElement('strong');
        titleEl.style.display = 'block';
        titleEl.textContent = it.title;
        const hintEl = document.createElement('span');
        hintEl.style.fontSize = '0.88rem';
        hintEl.style.color = 'var(--muted)';
        hintEl.textContent = it.hint;
        textWrap.append(titleEl, hintEl);

        lbl.append(cb, textWrap);
        row.appendChild(lbl);

        if (it.toolHref) {
          const link = document.createElement('a');
          link.href = it.toolHref;
          link.className = 'btn btn-secondary';
          link.style.minHeight = '34px';
          link.style.padding = '4px 10px';
          link.style.fontSize = '0.82rem';
          link.style.whiteSpace = 'nowrap';
          link.textContent = it.toolLabel;
          row.appendChild(link);
        }

        list.appendChild(row);
      }

      card.appendChild(list);
      domainsEl.appendChild(card);
    }

    if (!domainsEl.children.length) {
      const empty = document.createElement('section');
      empty.className = 'card';
      empty.textContent = activeFilter === 'remaining'
        ? 'All 24 pre-SOC 2 controls are marked complete!'
        : 'No controls completed yet — check off items above as you verify them.';
      domainsEl.appendChild(empty);
    }

    updateScore();
  }

  function buildGapMarkdown() {
    const allItems = DOMAINS.flatMap((d) => d.items);
    const doneCount = allItems.filter((it) => Boolean(checkedMap[it.id])).length;
    const pct = Math.round((doneCount / allItems.length) * 100);
    const lines = [
      '# Pre-SOC 2 & Enterprise Vendor Readiness Gap Report',
      '',
      `- Generated: ${new Date().toISOString().slice(0, 10)}`,
      `- Readiness Score: ${pct}% (${doneCount} / ${allItems.length} controls complete)`,
      ''
    ];
    for (const domain of DOMAINS) {
      lines.push(`## ${domain.name}`);
      for (const it of domain.items) {
        const mark = checkedMap[it.id] ? 'x' : ' ';
        lines.push(`- [${mark}] **${it.title}** — ${it.hint}`);
      }
      lines.push('');
    }
    lines.push('---', 'Generated with SigBrief (https://sigbrief.louis-gilson.workers.dev/soc2-readiness-checklist)');
    return lines.join('\n');
  }

  document.querySelectorAll('[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.dataset.filter;
      render();
    });
  });

  document.getElementById('copy-gap-btn').addEventListener('click', async () => {
    await navigator.clipboard.writeText(buildGapMarkdown());
    showToast('Copied Markdown Pre-SOC 2 gap report to clipboard.');
  });

  document.getElementById('dl-gap-btn').addEventListener('click', () => {
    const blob = new Blob([buildGapMarkdown()], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'soc2-readiness-gap-report.md';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Downloaded soc2-readiness-gap-report.md.');
  });

  document.getElementById('reset-chk-btn').addEventListener('click', () => {
    checkedMap = {};
    saveState();
    render();
    showToast('Checklist reset.');
  });

  render();
})();
