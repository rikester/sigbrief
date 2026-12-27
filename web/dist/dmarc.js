(() => {
  const form = document.getElementById('dmarc-form');
  const input = document.getElementById('dmarc-domain');
  const btn = document.getElementById('dmarc-btn');
  const status = document.getElementById('dmarc-status');
  const results = document.getElementById('dmarc-results');

  function setStatus(msg, err = false) {
    status.textContent = msg;
    status.classList.toggle('is-error', err);
    status.hidden = !msg;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const d = input.value.trim();
    if (!d) { setStatus('Enter a domain name.', true); input.focus(); return; }
    btn.disabled = true;
    btn.textContent = 'Checking DNS...';
    setStatus(`Querying live TXT/DMARC/CAA records and /.well-known/security.txt for ${d}...`);
    try {
      const res = await fetch(`/api/trust-scan?domain=${encodeURIComponent(d)}`);
      const data = await res.json();
      if (!res.ok || !data.ok) { setStatus(data.error || 'Scan failed.', true); return; }
      const rep = data.report;
      results.hidden = false;
      document.getElementById('dm-title').textContent = `${rep.domain} — Procurement Score ${rep.overallScore}/100 (${rep.overallGrade})`;

      const focusIds = ['dns-spf', 'dns-dmarc', 'dns-caa', 'trust-security-txt', 'hdr-hsts', 'hdr-csp'];
      const cards = document.getElementById('dm-cards');
      cards.replaceChildren();
      for (const c of rep.checks.filter((x) => focusIds.includes(x.id))) {
        const div = document.createElement('div');
        div.className = 'card';
        const b = document.createElement('span');
        b.className = `badge badge-${c.status}`;
        b.textContent = c.status.toUpperCase();
        const h = document.createElement('h3');
        h.textContent = c.title;
        const p = document.createElement('p');
        p.textContent = c.observed;
        div.append(b, h, p);
        cards.appendChild(div);
      }

      document.getElementById('dm-snip-dmarc').textContent = rep.snippets.dmarcRecord;
      document.getElementById('dm-snip-sec').textContent = rep.snippets.securityTxt;
      setStatus(`Done! Checked live DNS & security.txt for ${rep.domain}.`);
    } catch {
      setStatus('Network error reaching DNS scanner.', true);
    } finally {
      btn.disabled = false;
      btn.textContent = 'Inspect DNS & security.txt';
    }
  });
})();
