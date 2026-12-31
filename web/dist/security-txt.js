(() => {
  const HEADERS = [
    {
      id: 'hsts',
      label: 'Strict-Transport-Security (HSTS Preload)',
      name: 'Strict-Transport-Security',
      value: 'max-age=31536000; includeSubDomains; preload',
      enabled: true
    },
    {
      id: 'csp',
      label: 'Content-Security-Policy (Baseline)',
      name: 'Content-Security-Policy',
      value: "default-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'self'",
      enabled: true
    },
    {
      id: 'nosniff',
      label: 'X-Content-Type-Options: nosniff',
      name: 'X-Content-Type-Options',
      value: 'nosniff',
      enabled: true
    },
    {
      id: 'xfo',
      label: 'Clickjacking Protection (X-Frame-Options: DENY)',
      name: 'X-Frame-Options',
      value: 'DENY',
      enabled: true
    },
    {
      id: 'referrer',
      label: 'Referrer-Policy (strict-origin-when-cross-origin)',
      name: 'Referrer-Policy',
      value: 'strict-origin-when-cross-origin',
      enabled: true
    },
    {
      id: 'permissions',
      label: 'Permissions-Policy (Disable camera/mic/geo)',
      name: 'Permissions-Policy',
      value: 'camera=(), microphone=(), geolocation=()',
      enabled: true
    }
  ];

  const domainEl = document.getElementById('st-domain');
  const contactEl = document.getElementById('st-contact');
  const policyEl = document.getElementById('st-policy');
  const langsEl = document.getElementById('st-langs');
  const expiresEl = document.getElementById('st-expires');
  const encEl = document.getElementById('st-encryption');
  const ackEl = document.getElementById('st-ack');
  const stOutput = document.getElementById('st-output');

  const formatEl = document.getElementById('hdr-format');
  const togglesEl = document.getElementById('hdr-toggles');
  const hdrOutput = document.getElementById('hdr-output');
  const toastEl = document.getElementById('st-toast');

  const oneYear = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000);
  expiresEl.value = oneYear.toISOString().replace(/\.\d{3}Z$/, 'Z');

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
  }

  function renderSecurityTxt() {
    const cleanDomain = (domainEl.value || 'acme.example').trim().replace(/^https?:\/\//i, '').replace(/\/.*$/, '');
    const contact = (contactEl.value || `mailto:security@${cleanDomain}`).trim();
    const policy = (policyEl.value || `https://${cleanDomain}/security`).trim();
    const langs = (langsEl.value || 'en').trim();
    const expires = (expiresEl.value || oneYear.toISOString().replace(/\.\d{3}Z$/, 'Z')).trim();
    const enc = (encEl.value || '').trim();
    const ack = (ackEl.value || '').trim();

    const lines = [
      `# RFC 9116 security.txt for ${cleanDomain}`,
      `Contact: ${contact}`,
      `Expires: ${expires}`,
      `Preferred-Languages: ${langs}`,
      `Canonical: https://${cleanDomain}/.well-known/security.txt`,
      `Policy: ${policy}`
    ];
    if (enc) lines.push(`Encryption: ${enc}`);
    if (ack) lines.push(`Acknowledgments: ${ack}`);

    stOutput.textContent = lines.join('\n');
  }

  function renderHeaderToggles() {
    togglesEl.replaceChildren();
    for (const h of HEADERS) {
      const lbl = document.createElement('label');
      lbl.style.display = 'flex';
      lbl.style.alignItems = 'center';
      lbl.style.gap = '8px';
      lbl.style.fontSize = '0.92rem';
      lbl.style.cursor = 'pointer';

      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = h.enabled;
      cb.addEventListener('change', () => {
        h.enabled = cb.checked;
        renderHeadersOutput();
      });

      const txt = document.createElement('span');
      txt.textContent = h.label;
      lbl.append(cb, txt);
      togglesEl.appendChild(lbl);
    }
  }

  function renderHeadersOutput() {
    const active = HEADERS.filter((h) => h.enabled);
    const fmt = formatEl.value;
    if (fmt === 'vercel') {
      const obj = {
        headers: [
          {
            source: '/(.*)',
            headers: active.map((h) => ({ key: h.name, value: h.value }))
          }
        ]
      };
      hdrOutput.textContent = JSON.stringify(obj, null, 2);
      return;
    }
    if (fmt === 'nginx') {
      const lines = active.map((h) => `add_header ${h.name} "${h.value}" always;`);
      hdrOutput.textContent = lines.join('\n') || '# Select at least one header';
      return;
    }
    const headerLines = ['/*', ...active.map((h) => `  ${h.name}: ${h.value}`)];
    hdrOutput.textContent = headerLines.join('\n');
  }

  [domainEl, contactEl, policyEl, langsEl, expiresEl, encEl, ackEl].forEach((el) => {
    el.addEventListener('input', renderSecurityTxt);
  });
  formatEl.addEventListener('change', renderHeadersOutput);

  document.getElementById('copy-st-btn').addEventListener('click', async () => {
    await navigator.clipboard.writeText(stOutput.textContent);
    showToast('Copied security.txt to clipboard. Host it at /.well-known/security.txt.');
  });

  document.getElementById('dl-st-btn').addEventListener('click', () => {
    const blob = new Blob([stOutput.textContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'security.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Downloaded security.txt.');
  });

  document.getElementById('copy-hdr-btn').addEventListener('click', async () => {
    await navigator.clipboard.writeText(hdrOutput.textContent);
    showToast('Copied HTTP security headers configuration to clipboard.');
  });

  renderSecurityTxt();
  renderHeaderToggles();
  renderHeadersOutput();
})();
