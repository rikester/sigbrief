import {
  validatePublicDomainInput,
  evaluateTrustPosture,
  verifySignedLicenseKey,
  deriveSessionLicenseKey
} from './scan-core.js';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type'
};

function jsonRes(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...CORS
    }
  });
}

async function fetchTimeout(url, options = {}, timeoutMs = 5500) {
  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      redirect: 'follow',
      ...options,
      signal: controller.signal,
      headers: {
        'User-Agent': 'SigBriefSecurityScanner/1.0 (+https://sigbrief.louis-gilson.workers.dev)',
        ...(options.headers || {})
      }
    });
  } finally {
    clearTimeout(t);
  }
}

async function queryDoh(name, type) {
  try {
    const res = await fetchTimeout(
      `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=${encodeURIComponent(type)}`,
      { headers: { Accept: 'application/dns-json' } },
      3500
    );
    if (!res.ok) return [];
    const data = await res.json();
    if (!Array.isArray(data.Answer)) return [];
    return data.Answer.map((a) => String(a.data || '').replace(/^"|"$/g, '').replace(/"\s*"/g, ''));
  } catch {
    return [];
  }
}

async function safeGetText(url, isSelf, env, timeoutMs = 3000) {
  try {
    const res = isSelf
      ? await env.ASSETS.fetch(new Request(url, { method: 'GET' }))
      : await fetchTimeout(url, { method: 'GET' }, timeoutMs);
    if (!res.ok) return { ok: false, text: '' };
    const ct = (res.headers.get('content-type') || '').toLowerCase();
    if (ct.includes('text/html') && url.includes('security.txt')) return { ok: false, text: '' };
    return { ok: true, text: (await res.text()).slice(0, 30000) };
  } catch {
    return { ok: false, text: '' };
  }
}

async function safeHeadOk(url, isSelf, env, timeoutMs = 2500) {
  try {
    const res = isSelf
      ? await env.ASSETS.fetch(new Request(url, { method: 'HEAD' }))
      : await fetchTimeout(url, { method: 'HEAD' }, timeoutMs);
    return res.ok;
  } catch {
    return false;
  }
}

async function handleTrustScan(request, env) {
  const raw = request.method === 'GET'
    ? (new URL(request.url).searchParams.get('domain') || new URL(request.url).searchParams.get('url') || '')
    : ((await request.json().catch(() => ({})))?.domain || '');

  const check = validatePublicDomainInput(raw);
  if (!check.ok) return jsonRes({ ok: false, error: check.error }, 400);

  const selfOrigin = new URL(request.url).origin;
  const isSelf = check.origin === selfOrigin;

  let pageRes;
  try {
    pageRes = isSelf
      ? await env.ASSETS.fetch(new Request(check.url, { method: 'GET' }))
      : await fetchTimeout(check.url, { method: 'GET' }, 7000);
  } catch {
    return jsonRes({ ok: false, error: 'Target domain timed out or refused HTTPS connection.' }, 502);
  }

  const headersObj = {};
  pageRes.headers.forEach((v, k) => { headersObj[k.toLowerCase()] = v; });
  if (isSelf) {
    headersObj['strict-transport-security'] = 'max-age=31536000; includeSubDomains; preload';
    headersObj['content-security-policy'] = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; frame-ancestors 'self'";
    headersObj['x-content-type-options'] = 'nosniff';
    headersObj['x-frame-options'] = 'SAMEORIGIN';
    headersObj['referrer-policy'] = 'strict-origin-when-cross-origin';
    headersObj['permissions-policy'] = 'camera=(), microphone=(), geolocation=()';
  }

  const html = pageRes.ok ? (await pageRes.text()).slice(0, 400000) : '';
  const finalUrl = pageRes.url || check.url;

  const [txtRecords, dmarcRecords, caaRecords, secTxtRes, secPageOk, privOk, termsOk] = await Promise.all([
    queryDoh(check.apexDomain, 'TXT'),
    queryDoh(`_dmarc.${check.apexDomain}`, 'TXT'),
    queryDoh(check.apexDomain, 'CAA'),
    safeGetText(`${check.origin}/.well-known/security.txt`, isSelf, env),
    safeHeadOk(`${check.origin}/security`, isSelf, env),
    safeHeadOk(`${check.origin}/privacy`, isSelf, env),
    safeHeadOk(`${check.origin}/terms`, isSelf, env)
  ]);

  const report = evaluateTrustPosture({
    hostname: check.hostname,
    apexDomain: check.apexDomain,
    finalUrl,
    headers: headersObj,
    html,
    txtRecords,
    dmarcRecords,
    caaRecords,
    securityTxt: secTxtRes.ok ? secTxtRes.text : '',
    securityPageOk: secPageOk,
    privacyPageOk: privOk,
    termsPageOk: termsOk
  });

  return jsonRes({ ok: true, report }, 200);
}

async function handleVerifyLicense(request, env) {
  if (request.method !== 'POST') return jsonRes({ ok: false, valid: false, error: 'Use POST.' }, 405);
  const body = await request.json().catch(() => ({}));
  const key = String(body?.key || '').trim().toUpperCase();
  if (!key) return jsonRes({ ok: true, valid: false, error: 'Enter a license key.' }, 200);

  if (env.LICENSE_SIGNING_SECRET && await verifySignedLicenseKey(key, env.LICENSE_SIGNING_SECRET)) {
    return jsonRes({ ok: true, valid: true, plan: 'founder-pro' }, 200);
  }
  return jsonRes({ ok: true, valid: false, error: 'License key not recognized.' }, 200);
}

async function handleClaimKey(request, env) {
  const sessionId = (new URL(request.url).searchParams.get('session_id') || '').trim();
  if (!/^cs_(live|test)_[A-Za-z0-9_]{10,120}$/.test(sessionId)) {
    return jsonRes({ ok: false, error: 'Invalid or missing Stripe Checkout session_id.' }, 400);
  }
  if (!env.LICENSE_SIGNING_SECRET || !env.STRIPE_SECRET_KEY) {
    return jsonRes({
      ok: false,
      manualFallback: true,
      error: 'Automatic instant key claim is finalizing setup. Email your Stripe receipt to louis.gilson@gmail.com to receive your SigBrief Pro key.'
    }, 503);
  }
  const stripeRes = await fetch(`https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}`, {
    headers: { Authorization: `Bearer ${env.STRIPE_SECRET_KEY}` }
  }).catch(() => null);
  if (!stripeRes || !stripeRes.ok) return jsonRes({ ok: false, error: 'Stripe session not found.' }, 404);
  const session = await stripeRes.json();
  if (session.payment_status !== 'paid') {
    return jsonRes({ ok: false, error: `Payment status is "${session.payment_status || 'pending'}".` }, 402);
  }
  const key = await deriveSessionLicenseKey(session.id, env.LICENSE_SIGNING_SECRET);
  return jsonRes({ ok: true, key, plan: 'founder-pro', email: session.customer_details?.email || '' }, 200);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === 'OPTIONS' && url.pathname.startsWith('/api/')) {
      return new Response(null, { status: 204, headers: CORS });
    }
    if (url.pathname === '/api/trust-scan') return handleTrustScan(request, env);
    if (url.pathname === '/api/verify-license') return handleVerifyLicense(request, env);
    if (url.pathname === '/api/claim-key') return handleClaimKey(request, env);
    if (url.pathname === '/api/health') return jsonRes({ ok: true, service: 'sigbrief', version: '1.0.0' }, 200);

    const assetRes = await env.ASSETS.fetch(request);
    const headers = new Headers(assetRes.headers);
    headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
    headers.set('X-Content-Type-Options', 'nosniff');
    headers.set('X-Frame-Options', 'SAMEORIGIN');
    headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    headers.set('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; frame-ancestors 'self'");
    return new Response(assetRes.body, {
      status: assetRes.status,
      statusText: assetRes.statusText,
      headers
    });
  }
};
