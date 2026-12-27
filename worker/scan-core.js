/**
 * SigBrief Edge Scanner Core — Pure SSRF guard, 16-check Enterprise Procurement
 * Readiness evaluator (HTTPS headers, DNS SPF/DMARC/CAA, RFC 9116 security.txt,
 * public trust docs), copy-paste remediation generator, and HMAC-SHA256 SBPRO licensing.
 */

const PRIVATE_IPV4 = [
  /^127\./,
  /^10\./,
  /^0\./,
  /^169\.254\./,
  /^192\.168\./,
  /^172\.(1[6-9]|2\d|3[0-1])\./,
  /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./
];

export function validatePublicDomainInput(rawInput) {
  let candidate = String(rawInput || '').trim();
  if (!candidate) {
    return { ok: false, error: 'Enter a public company domain or URL (e.g. stripe.com).' };
  }
  if (!/^https?:\/\//i.test(candidate)) {
    candidate = `https://${candidate}`;
  }
  let parsed;
  try {
    parsed = new URL(candidate);
  } catch {
    return { ok: false, error: 'Invalid domain or URL format.' };
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return { ok: false, error: 'Only http:// and https:// domains are supported.' };
  }
  if (parsed.username || parsed.password) {
    return { ok: false, error: 'URLs with embedded credentials are not allowed.' };
  }
  const host = parsed.hostname.toLowerCase();
  if (
    !host ||
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    !host.includes('.') ||
    host.startsWith('[') ||
    host.includes(':')
  ) {
    return { ok: false, error: 'Private, local, or IP-literal hosts cannot be scanned.' };
  }
  for (const pat of PRIVATE_IPV4) {
    if (pat.test(host)) {
      return { ok: false, error: 'Private IP ranges cannot be scanned.' };
    }
  }
  // Compute apex/root domain for DMARC/SPF/CAA queries when user passes www.example.com
  const parts = host.split('.');
  const apexDomain = (parts.length > 2 && parts[0] === 'www') ? parts.slice(1).join('.') : host;
  return {
    ok: true,
    url: `https://${host}${parsed.pathname || '/'}`,
    origin: `https://${host}`,
    hostname: host,
    apexDomain
  };
}

function makeCheck({ id, category, title, status, severity, observed, fix, procurementImpact, points }) {
  const earned = status === 'pass' ? points : status === 'warn' ? Math.round(points * 0.5) : 0;
  return {
    id,
    category,
    title,
    status,
    severity,
    observed,
    fix,
    procurementImpact,
    maxPoints: points,
    earnedPoints: earned
  };
}

export function scoreToGrade(score) {
  if (score >= 93) return 'A+';
  if (score >= 86) return 'A';
  if (score >= 78) return 'B+';
  if (score >= 70) return 'B';
  if (score >= 60) return 'C';
  if (score >= 48) return 'D';
  return 'F';
}

export function evaluateTrustPosture(input) {
  const safe = input || {};
  const domain = safe.apexDomain || safe.hostname || 'example.com';
  const headers = {};
  for (const [k, v] of Object.entries(safe.headers || {})) {
    headers[k.toLowerCase()] = String(v || '');
  }

  const txtRecords = Array.isArray(safe.txtRecords) ? safe.txtRecords : [];
  const dmarcRecords = Array.isArray(safe.dmarcRecords) ? safe.dmarcRecords : [];
  const caaRecords = Array.isArray(safe.caaRecords) ? safe.caaRecords : [];
  const html = String(safe.html || '');
  const securityTxt = String(safe.securityTxt || '');

  const checks = [];

  // 1. HTTPS Transport
  const isHttps = String(safe.finalUrl || '').startsWith('https://');
  checks.push(makeCheck({
    id: 'tls-https',
    category: 'Transport & Headers',
    title: 'HTTPS Encryption Active',
    status: isHttps ? 'pass' : 'fail',
    severity: 'critical',
    observed: isHttps ? `Served over HTTPS (${safe.finalUrl})` : 'Site did not resolve over HTTPS',
    fix: 'Enforce HTTPS with TLS 1.2/1.3 across all apex and www subdomains.',
    procurementImpact: 'Mandatory baseline requirement in every SIG Lite and CAIQ security review.',
    points: 10
  }));

  // 2. HSTS
  const hsts = headers['strict-transport-security'] || '';
  const maxAgeMatch = hsts.match(/max-age=(\d+)/i);
  const maxAge = maxAgeMatch ? Number(maxAgeMatch[1]) : 0;
  checks.push(makeCheck({
    id: 'hdr-hsts',
    category: 'Transport & Headers',
    title: 'HSTS (Strict-Transport-Security)',
    status: maxAge >= 15552000 ? 'pass' : (hsts ? 'warn' : 'fail'),
    severity: 'high',
    observed: hsts ? hsts.slice(0, 90) : 'Missing Strict-Transport-Security header',
    fix: 'Add header: Strict-Transport-Security: max-age=31536000; includeSubDomains; preload',
    procurementImpact: 'Prevents SSL stripping / downgrade attacks flagged by enterprise automated vendor scanners (SecurityScorecard / BitSight).',
    points: 9
  }));

  // 3. CSP
  const csp = headers['content-security-policy'] || '';
  checks.push(makeCheck({
    id: 'hdr-csp',
    category: 'Transport & Headers',
    title: 'Content-Security-Policy (CSP)',
    status: csp.length >= 20 ? 'pass' : 'fail',
    severity: 'high',
    observed: csp ? `Present (${csp.slice(0, 80)}${csp.length > 80 ? '...' : ''})` : 'Missing Content-Security-Policy header',
    fix: "Deploy a baseline CSP header restricting script-src, object-src 'none', and frame-ancestors 'self'.",
    procurementImpact: 'Primary browser defense against XSS; checked on almost all SaaS security questionnaires.',
    points: 9
  }));

  // 4. X-Content-Type-Options
  const xcto = (headers['x-content-type-options'] || '').toLowerCase();
  checks.push(makeCheck({
    id: 'hdr-xcto',
    category: 'Transport & Headers',
    title: 'X-Content-Type-Options (nosniff)',
    status: xcto.includes('nosniff') ? 'pass' : 'fail',
    severity: 'medium',
    observed: xcto || 'Missing X-Content-Type-Options header',
    fix: 'Set HTTP response header: X-Content-Type-Options: nosniff',
    procurementImpact: 'Stops MIME-confusion attacks and clears automated penetration test findings.',
    points: 6
  }));

  // 5. Clickjacking protection
  const xfo = headers['x-frame-options'] || '';
  const hasFrameAncestors = /frame-ancestors/i.test(csp);
  checks.push(makeCheck({
    id: 'hdr-clickjacking',
    category: 'Transport & Headers',
    title: 'Clickjacking Defense (X-Frame-Options / frame-ancestors)',
    status: (xfo || hasFrameAncestors) ? 'pass' : 'fail',
    severity: 'medium',
    observed: xfo ? `X-Frame-Options: ${xfo}` : (hasFrameAncestors ? 'Protected via CSP frame-ancestors' : 'No clickjacking header detected'),
    fix: "Add X-Frame-Options: DENY (or SAMEORIGIN) and CSP frame-ancestors 'self'.",
    procurementImpact: 'Prevents UI redressing attacks against customer admin sessions.',
    points: 6
  }));

  // 6. Referrer-Policy
  const refPol = headers['referrer-policy'] || '';
  checks.push(makeCheck({
    id: 'hdr-referrer',
    category: 'Transport & Headers',
    title: 'Referrer-Policy Header',
    status: refPol ? 'pass' : 'warn',
    severity: 'low',
    observed: refPol || 'Missing Referrer-Policy header',
    fix: 'Set Referrer-Policy: strict-origin-when-cross-origin',
    procurementImpact: 'Prevents leaking sensitive internal URL paths or invite tokens to third-party domains.',
    points: 5
  }));

  // 7. Permissions-Policy
  const permPol = headers['permissions-policy'] || '';
  checks.push(makeCheck({
    id: 'hdr-permissions',
    category: 'Transport & Headers',
    title: 'Permissions-Policy Header',
    status: permPol ? 'pass' : 'warn',
    severity: 'low',
    observed: permPol ? permPol.slice(0, 80) : 'Missing Permissions-Policy header',
    fix: 'Set Permissions-Policy: camera=(), microphone=(), geolocation=()',
    procurementImpact: 'Restricts unnecessary browser hardware APIs on web apps.',
    points: 4
  }));

  // 8. Server version disclosure
  const serverHdr = headers['server'] || '';
  const poweredBy = headers['x-powered-by'] || '';
  const leaksVersion = /\d+\.\d+/.test(serverHdr) || Boolean(poweredBy);
  checks.push(makeCheck({
    id: 'hdr-banner',
    category: 'Transport & Headers',
    title: 'Minimal Server Fingerprint Disclosure',
    status: leaksVersion ? 'warn' : 'pass',
    severity: 'low',
    observed: leaksVersion ? `Discloses: ${[serverHdr, poweredBy && `X-Powered-By: ${poweredBy}`].filter(Boolean).join(' | ')}` : (serverHdr ? `Generic banner (${serverHdr})` : 'No version headers leaked'),
    fix: 'Strip X-Powered-By and exact version numbers from Server headers.',
    procurementImpact: 'Reduces automated recon noise in third-party external risk ratings.',
    points: 4
  }));

  // 9. SPF DNS Record
  const spfRecord = txtRecords.find((r) => /v=spf1\b/i.test(r)) || '';
  const spfStrict = /[-~]all\b/i.test(spfRecord);
  checks.push(makeCheck({
    id: 'dns-spf',
    category: 'Email & DNS Security',
    title: 'SPF Email Authentication Record',
    status: spfRecord && spfStrict ? 'pass' : (spfRecord ? 'warn' : 'fail'),
    severity: 'high',
    observed: spfRecord ? spfRecord.slice(0, 100) : `No v=spf1 TXT record found for ${domain}`,
    fix: `Publish an SPF TXT record on ${domain} listing authorized mail senders ending in -all or ~all.`,
    procurementImpact: 'Protects buyers from spoofed invoices and phishing emails pretending to come from your domain.',
    points: 8
  }));

  // 10. DMARC DNS Record
  const dmarcRecord = dmarcRecords.find((r) => /v=DMARC1\b/i.test(r)) || '';
  const dmarcEnforced = /p=(reject|quarantine)\b/i.test(dmarcRecord);
  checks.push(makeCheck({
    id: 'dns-dmarc',
    category: 'Email & DNS Security',
    title: 'DMARC Enforcement Policy (_dmarc)',
    status: dmarcEnforced ? 'pass' : (dmarcRecord ? 'warn' : 'fail'),
    severity: 'critical',
    observed: dmarcRecord ? dmarcRecord.slice(0, 105) : `No DMARC record found at _dmarc.${domain}`,
    fix: `Publish _dmarc.${domain} TXT: "v=DMARC1; p=quarantine; pct=100; rua=mailto:security@${domain}" (graduate to p=reject).`,
    procurementImpact: 'Heavily weighted by BitSight, SecurityScorecard, and Fortune 500 email gateways.',
    points: 10
  }));

  // 11. CAA DNS Record
  checks.push(makeCheck({
    id: 'dns-caa',
    category: 'Email & DNS Security',
    title: 'CAA Certificate Authority Restriction',
    status: caaRecords.length > 0 ? 'pass' : 'warn',
    severity: 'low',
    observed: caaRecords.length > 0 ? `${caaRecords.length} CAA record(s): ${caaRecords.slice(0, 2).join('; ')}` : `No CAA record found for ${domain}`,
    fix: `Add DNS CAA record (e.g. 0 issue "letsencrypt.org" or "pki.goog") to restrict who can issue TLS certificates.`,
    procurementImpact: 'Demonstrates mature DNS/PKI hygiene during technical due diligence.',
    points: 5
  }));

  // 12. /.well-known/security.txt (RFC 9116)
  const hasSecContact = /Contact:/i.test(securityTxt);
  const hasSecExpires = /Expires:/i.test(securityTxt);
  checks.push(makeCheck({
    id: 'trust-security-txt',
    category: 'Public Trust Artifacts',
    title: 'RFC 9116 Vulnerability Disclosure (/.well-known/security.txt)',
    status: hasSecContact && hasSecExpires ? 'pass' : (hasSecContact ? 'warn' : 'fail'),
    severity: 'medium',
    observed: hasSecContact ? `Found /.well-known/security.txt (Expires: ${hasSecExpires ? 'set' : 'missing'})` : 'Missing /.well-known/security.txt',
    fix: 'Host /.well-known/security.txt with Contact: mailto:security@... and a valid Expires timestamp.',
    procurementImpact: 'Proves you have a formal vulnerability disclosure intake channel for researchers and enterprise SOC teams.',
    points: 7
  }));

  // 13. Public Security / Trust Page
  const hasSecurityPage = Boolean(safe.securityPageOk) || /href=["'][^"']*(security|trust)[^"']*["']/i.test(html);
  checks.push(makeCheck({
    id: 'trust-security-page',
    category: 'Public Trust Artifacts',
    title: 'Public Security / Trust Center Page',
    status: hasSecurityPage ? 'pass' : 'fail',
    severity: 'high',
    observed: hasSecurityPage ? 'Public /security or trust center link detected' : 'No public /security or Trust Center page found',
    fix: 'Publish a self-hosted /security trust page detailing encryption, subprocessors, incident response, and security contact.',
    procurementImpact: 'Cuts inbound enterprise security questions by 40–60% before procurement even opens a spreadsheet.',
    points: 7
  }));

  // 14. Public Privacy Policy
  const hasPrivacy = Boolean(safe.privacyPageOk) || /privacy/i.test(html);
  checks.push(makeCheck({
    id: 'trust-privacy',
    category: 'Public Trust Artifacts',
    title: 'Accessible Privacy Policy',
    status: hasPrivacy ? 'pass' : 'fail',
    severity: 'high',
    observed: hasPrivacy ? 'Privacy policy detected' : 'No Privacy Policy link or /privacy page found',
    fix: 'Publish a clear Privacy Policy covering GDPR/CCPA rights, data retention, and subprocessors.',
    procurementImpact: 'Hard legal gate for EU/UK/US enterprise vendor onboarding.',
    points: 5
  }));

  // 15. Terms of Service
  const hasTerms = Boolean(safe.termsPageOk) || /\bterms\b|terms of service/i.test(html);
  checks.push(makeCheck({
    id: 'trust-terms',
    category: 'Public Trust Artifacts',
    title: 'Public Terms of Service',
    status: hasTerms ? 'pass' : 'warn',
    severity: 'medium',
    observed: hasTerms ? 'Terms of Service link detected' : 'No Terms of Service link detected',
    fix: 'Link public Terms of Service / MSA overview from the website footer.',
    procurementImpact: 'Required by legal review alongside DPA during B2B contract redlines.',
    points: 3
  }));

  // 16. Status / Subprocessors / DPA signals
  const hasOpsTrust = /(subprocessor|data processing|dpa\b|status\.|uptime|soc\s?2|iso\s?27001|gdpr)/i.test(html);
  checks.push(makeCheck({
    id: 'trust-ops-signals',
    category: 'Public Trust Artifacts',
    title: 'Enterprise Trust Signals (DPA / Subprocessors / Status)',
    status: hasOpsTrust ? 'pass' : 'warn',
    severity: 'low',
    observed: hasOpsTrust ? 'Enterprise trust/compliance keywords detected on homepage' : 'No DPA, subprocessor list, or status page link visible on homepage',
    fix: 'Link your Trust Center, Subprocessor List, and DPA request instructions in the site footer.',
    procurementImpact: 'Signals enterprise maturity to VP Engineering and InfoSec reviewers on first visit.',
    points: 2
  }));

  const maxTotal = checks.reduce((s, c) => s + c.maxPoints, 0) || 1;
  const earnedTotal = checks.reduce((s, c) => s + c.earnedPoints, 0);
  const overallScore = Math.round((earnedTotal / maxTotal) * 100);
  const overallGrade = scoreToGrade(overallScore);

  const severityRank = { critical: 0, high: 1, medium: 2, low: 3 };
  const statusRank = { fail: 0, warn: 1, pass: 2 };
  const topFixes = checks
    .filter((c) => c.status !== 'pass')
    .sort((a, b) => (statusRank[a.status] - statusRank[b.status]) || (severityRank[a.severity] - severityRank[b.severity]))
    .slice(0, 5);

  const nextYear = new Date(Date.now() + 365 * 24 * 3600 * 1000).toISOString().replace(/\.\d+Z$/, 'Z');
  const snippets = {
    securityTxt: [
      `Contact: mailto:security@${domain}`,
      `Expires: ${nextYear}`,
      `Preferred-Languages: en`,
      `Canonical: https://${domain}/.well-known/security.txt`,
      `Policy: https://${domain}/security`
    ].join('\n'),
    dmarcRecord: `Host: _dmarc.${domain}\nType: TXT\nValue: v=DMARC1; p=quarantine; pct=100; rua=mailto:security@${domain}`,
    headersConfig: [
      'Strict-Transport-Security: max-age=31536000; includeSubDomains; preload',
      'X-Content-Type-Options: nosniff',
      'X-Frame-Options: SAMEORIGIN',
      'Referrer-Policy: strict-origin-when-cross-origin',
      'Permissions-Policy: camera=(), microphone=(), geolocation=()',
      "Content-Security-Policy: default-src 'self'; object-src 'none'; frame-ancestors 'self'"
    ].join('\n')
  };

  return {
    domain,
    scannedAt: new Date().toISOString(),
    overallScore,
    overallGrade,
    counts: {
      total: checks.length,
      pass: checks.filter((c) => c.status === 'pass').length,
      warn: checks.filter((c) => c.status === 'warn').length,
      fail: checks.filter((c) => c.status === 'fail').length
    },
    dns: {
      spf: spfRecord || null,
      dmarc: dmarcRecord || null,
      caa: caaRecords
    },
    topFixes,
    checks,
    snippets
  };
}

/**
 * HMAC-SHA256 license helpers for SigBrief Pro (SBPRO-XXXXXX-XXXXXXXX)
 */
export async function computeLicenseSignature(codeSegment, secret) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(String(secret)),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sigBuf = await crypto.subtle.sign('HMAC', key, enc.encode(`SBPRO:${codeSegment.toUpperCase()}`));
  return Array.from(new Uint8Array(sigBuf)).map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 8).toUpperCase();
}

export async function verifySignedLicenseKey(rawKey, secret) {
  const cleaned = String(rawKey || '').trim().toUpperCase();
  const match = cleaned.match(/^SBPRO-([A-Z0-9]{6})-([A-F0-9]{8})$/);
  if (!match || !secret) return false;
  const expected = await computeLicenseSignature(match[1], secret);
  if (expected.length !== match[2].length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i += 1) {
    diff |= expected.charCodeAt(i) ^ match[2].charCodeAt(i);
  }
  return diff === 0;
}

export async function deriveSessionLicenseKey(sessionId, secret) {
  const cleanedId = String(sessionId || '').trim();
  if (!cleanedId || !secret) throw new Error('sessionId and secret are required');
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(String(secret)),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const digest = new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(`SB_SESSION:${cleanedId}`)));
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let seg = '';
  for (let i = 0; i < 6; i += 1) seg += alphabet[digest[i] % alphabet.length];
  const sig = await computeLicenseSignature(seg, secret);
  return `SBPRO-${seg}-${sig}`;
}
