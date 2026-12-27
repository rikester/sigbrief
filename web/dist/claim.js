(async () => {
  const status = document.getElementById('claim-status');
  const box = document.getElementById('key-box');
  const keyEl = document.getElementById('claimed-key');
  const sessionId = new URLSearchParams(window.location.search).get('session_id') || '';

  if (!sessionId) {
    status.classList.add('is-error');
    status.textContent = 'No Stripe session_id found. Open this page from your Stripe post-checkout redirect or email louis.gilson@gmail.com with your receipt.';
    return;
  }

  try {
    const res = await fetch(`/api/claim-key?session_id=${encodeURIComponent(sessionId)}`);
    const data = await res.json();
    if (res.ok && data.ok && data.key) {
      status.textContent = 'Payment verified! Your SigBrief Pro Founder Pass key is ready below.';
      keyEl.textContent = data.key;
      box.hidden = false;
    } else {
      status.classList.add('is-error');
      status.textContent = data.error || 'Could not confirm payment session. Email louis.gilson@gmail.com with your Stripe receipt.';
    }
  } catch {
    status.classList.add('is-error');
    status.textContent = 'Network error checking payment status. Refresh or email louis.gilson@gmail.com.';
  }

  document.getElementById('copy-key').addEventListener('click', async () => {
    if (!keyEl.textContent) return;
    await navigator.clipboard.writeText(keyEl.textContent);
    status.classList.remove('is-error');
    status.textContent = 'Copied SigBrief Pro license key to clipboard.';
  });
})();
