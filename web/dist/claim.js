(async () => {
  const status = document.getElementById('claim-status');
  const box = document.getElementById('key-box');
  const keyEl = document.getElementById('claimed-key');
  const verifyForm = document.getElementById('verify-form');
  const verifyInput = document.getElementById('verify-key-input');
  const verifyBtn = document.getElementById('verify-key-btn');
  const verifyStatus = document.getElementById('verify-status');
  const sessionId = new URLSearchParams(window.location.search).get('session_id') || '';

  function setStatus(el, msg, isError = false) {
    el.textContent = msg;
    el.classList.toggle('is-error', isError);
    el.hidden = !msg;
  }

  if (sessionId) {
    setStatus(status, 'Verifying your Stripe payment session...');
    try {
      const res = await fetch(`/api/claim-key?session_id=${encodeURIComponent(sessionId)}`);
      const data = await res.json();
      if (res.ok && data.ok && data.key) {
        setStatus(status, 'Payment verified! Your SigBrief Pro Founder Pass key is ready below.');
        keyEl.textContent = data.key;
        box.hidden = false;
        verifyInput.value = data.key;
      } else {
        setStatus(status, data.error || 'Could not confirm payment session. Email louis.gilson@gmail.com with your Stripe receipt.', true);
      }
    } catch {
      setStatus(status, 'Network error checking payment status. Refresh or email louis.gilson@gmail.com.', true);
    }
  }

  document.getElementById('copy-key').addEventListener('click', async () => {
    if (!keyEl.textContent) return;
    await navigator.clipboard.writeText(keyEl.textContent);
    setStatus(status, 'Copied SigBrief Pro license key to clipboard.');
  });

  verifyForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const key = String(verifyInput.value || '').trim().toUpperCase();
    if (!key) {
      setStatus(verifyStatus, 'Enter your SBPRO-... license key to verify.', true);
      verifyInput.focus();
      return;
    }
    verifyBtn.disabled = true;
    verifyBtn.textContent = 'Verifying...';
    setStatus(verifyStatus, 'Checking license signature...');
    try {
      const res = await fetch('/api/verify-license', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key })
      });
      const data = await res.json();
      if (res.ok && data.ok && data.valid) {
        setStatus(verifyStatus, `Valid SigBrief Pro (${data.plan || 'founder-pro'}) license key! Open 60-Q Studio to activate.`);
      } else {
        setStatus(verifyStatus, data.error || 'License key not recognized.', true);
      }
    } catch {
      setStatus(verifyStatus, 'Network error verifying key. Please retry.', true);
    } finally {
      verifyBtn.disabled = false;
      verifyBtn.textContent = 'Verify Key';
    }
  });
})();
