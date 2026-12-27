(() => {
  const form = document.getElementById('scan-form');
  const input = document.getElementById('scan-domain-input');
  const btn = document.getElementById('scan-submit-btn');
  const statusEl = document.getElementById('scan-status');
  const resultEl = document.getElementById('scan-result');
  let latest = null;

  function setStatus(msg, isError = false) {
    statusEl.textContent = msg;
    statusEl.classList.toggle('is-error', isError);
    statusEl.hidden = !msg;
  }

  function renderScan(report) {
    latest = report;
    resultEl.hidden = false;
    document.getElementById('res-domain').textContent = report.domain;
    document.getElementById('res-dns-line').textContent = `SPF: ${report.dns.spf ? 'Present' : 'Missing'} · DMARC: ${report.dns.dmarc ? 'Present' : 'Missing'} · CAA: ${report.dns.caa.length} record(s)`;
    document.getElementById('res-score').textContent = String(report.overallScore);
    document.getElementById('res-grade').textContent = `GRADE ${report.overallGrade}`;
    document.getElementById('res-counts').textContent = `${report.counts.pass} pass · ${report.counts.warn} warn · ${report.counts.fail} fail`;

    const tbody = document.getElementById('res-checks-body');
    tbody.replaceChildren();
    for (const c of report.checks) {
      const tr = document.createElement('tr');
      const tdS = document.createElement('td');
      const badge = document.createElement('span');
      badge.className = `badge badge-${c.status}`;
      badge.textContent = c.status.toUpperCase();
      tdS.appendChild(badge);

      const tdT = document.createElement('td');
      const strong = document.createElement('strong');
      strong.textContent = c.title;
      const cat = document.createElement('div');
      cat.style.fontSize = '0.76rem';
      cat.style.color = '#475569';
      cat.textContent = c.category;
      tdT.append(strong, cat);

      const tdO = document.createElement('td');
      tdO.textContent = c.observed;

      const tdF = document.createElement('td');
      tdF.textContent = c.fix;

      tr.append(tdS, tdT, tdO, tdF);
      tbody.appendChild(tr);
    }

    document.getElementById('snip-sectxt').textContent = report.snippets.securityTxt;
    document.getElementById('snip-dmarc').textContent = `${report.snippets.dmarcRecord}\n\n${report.snippets.headersConfig}`;
  }

  async function runScan(rawDomain) {
    const cleaned = String(rawDomain || '').trim();
    if (!cleaned) {
      setStatus('Enter a public company domain like stripe.com.', true);
      input.focus();
      return;
    }
    btn.disabled = true;
    btn.textContent = 'Scanning DNS & Headers...';
    setStatus(`Inspecting live HTTPS headers, SPF/DMARC/CAA DNS records, and /.well-known/security.txt on ${cleaned}...`);
    try {
      const res = await fetch(`/api/trust-scan?domain=${encodeURIComponent(cleaned)}`);
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setStatus(data.error || 'Unable to scan that domain.', true);
        return;
      }
      renderScan(data.report);
      setStatus(`Procurement posture scan complete for ${data.report.domain}: ${data.report.overallScore}/100 (${data.report.overallGrade}).`);
    } catch {
      setStatus('Network error reaching scanner API. Please retry.', true);
    } finally {
      btn.disabled = false;
      btn.textContent = 'Run 16-Point Security Scan';
    }
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    runScan(input.value);
  });

  document.querySelectorAll('[data-scan-domain]').forEach((b) => {
    b.addEventListener('click', () => {
      input.value = b.dataset.scanDomain;
      runScan(b.dataset.scanDomain);
    });
  });

  document.getElementById('copy-sectxt').addEventListener('click', async () => {
    if (!latest) return;
    await navigator.clipboard.writeText(latest.snippets.securityTxt);
    setStatus('Copied RFC 9116 security.txt snippet to clipboard.');
  });
})();
