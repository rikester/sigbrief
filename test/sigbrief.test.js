import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validatePublicDomainInput,
  evaluateTrustPosture,
  computeLicenseSignature,
  verifySignedLicenseKey,
  deriveSessionLicenseKey
} from '../worker/scan-core.js';
import {
  buildQuestionnaire,
  parseCsv,
  escapeCsvCell,
  matchCustomerQuestions,
  buildQuestionnaireCsv,
  buildTrustCenterHtml,
  buildComplianceMarkdownPack
} from '../web/dist/sigbrief-core.js';

test('validatePublicDomainInput blocks SSRF local/private targets and normalizes apex domain', () => {
  assert.equal(validatePublicDomainInput('localhost').ok, false);
  assert.equal(validatePublicDomainInput('http://127.0.0.1').ok, false);
  assert.equal(validatePublicDomainInput('http://169.254.169.254').ok, false);
  assert.equal(validatePublicDomainInput('http://10.0.0.5').ok, false);
  assert.equal(validatePublicDomainInput('http://[::1]').ok, false);

  const ok = validatePublicDomainInput('www.example.com');
  assert.equal(ok.ok, true);
  assert.equal(ok.apexDomain, 'example.com');
  assert.equal(ok.hostname, 'www.example.com');
});

test('evaluateTrustPosture scores 16 checks accurately across DNS, headers, and security.txt', () => {
  const strong = evaluateTrustPosture({
    hostname: 'acme.example',
    apexDomain: 'acme.example',
    finalUrl: 'https://acme.example/',
    headers: {
      'strict-transport-security': 'max-age=31536000; includeSubDomains; preload',
      'content-security-policy': "default-src 'self'; frame-ancestors 'self'",
      'x-content-type-options': 'nosniff',
      'x-frame-options': 'DENY',
      'referrer-policy': 'strict-origin-when-cross-origin',
      'permissions-policy': 'camera=()'
    },
    html: '<a href="/security">Security</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a><p>GDPR DPA & Subprocessors</p>',
    txtRecords: ['v=spf1 include:_spf.google.com -all'],
    dmarcRecords: ['v=DMARC1; p=reject; rua=mailto:security@acme.example'],
    caaRecords: ['0 issue "letsencrypt.org"'],
    securityTxt: 'Contact: mailto:security@acme.example\nExpires: 2027-12-01T00:00:00Z',
    securityPageOk: true,
    privacyPageOk: true,
    termsPageOk: true
  });

  assert.equal(strong.checks.length, 16);
  assert.equal(strong.overallScore, 100);
  assert.equal(strong.overallGrade, 'A+');
  assert.equal(strong.counts.fail, 0);

  const weak = evaluateTrustPosture({
    hostname: 'weak.example',
    apexDomain: 'weak.example',
    finalUrl: 'http://weak.example/',
    headers: { 'x-powered-by': 'PHP/7.4' },
    html: '<p>Hello</p>',
    txtRecords: [],
    dmarcRecords: [],
    caaRecords: [],
    securityTxt: ''
  });
  assert.ok(weak.overallScore < 20);
  assert.equal(weak.overallGrade, 'F');
  assert.ok(weak.snippets.dmarcRecord.includes('_dmarc.weak.example'));
});

test('buildQuestionnaire returns 60 stack-tailored questions across 8 domains', () => {
  const qs = buildQuestionnaire({
    companyName: 'OrbitOps LLC',
    domain: 'orbitops.io',
    securityEmail: 'sec@orbitops.io',
    hosting: 'Google Cloud Platform (us-central1)'
  });
  assert.equal(qs.length, 60);
  const domains = new Set(qs.map((q) => q.domain));
  assert.equal(domains.size, 8);
  assert.ok(qs.some((q) => q.answer.includes('OrbitOps LLC')));
  assert.ok(qs.some((q) => q.id === 'PRV-01' && q.question.toLowerCase().includes('ai/llm')));
});

test('parseCsv and matchCustomerQuestions match buyer RFPs locally and sanitize CSV formulas', () => {
  const sampleCsv = 'ID,Question\n1,"Is data encrypted at rest with AES-256?"\n2,"Do you train external AI or LLM models on customer data?"\n3,"What is your DMARC email authentication setup?"';
  const rows = parseCsv(sampleCsv);
  assert.equal(rows.length, 4);

  const lib = buildQuestionnaire({ companyName: 'OrbitOps' });
  const matched = matchCustomerQuestions(rows.slice(1).map((r) => r[1]), lib);
  assert.equal(matched.length, 3);
  assert.equal(matched[0].matchedId, 'ENC-02');
  assert.equal(matched[1].matchedId, 'PRV-01');
  assert.equal(matched[2].matchedId, 'INF-04');

  assert.equal(escapeCsvCell('=HYPERLINK("bad")'), '"\'=HYPERLINK(""bad"")"');
  const fullCsv = buildQuestionnaireCsv(lib);
  assert.ok(fullCsv.includes('GOV-01'));
  assert.ok(fullCsv.includes('BCP-06'));
});

test('Trust Center HTML escapes XSS and honors Pro white-label flag + Markdown pack builds cleanly', () => {
  const freeHtml = buildTrustCenterHtml({ companyName: '<script>x()</script>', domain: 'safe.io' }, false);
  assert.ok(!freeHtml.includes('<script>x()</script>'));
  assert.ok(freeHtml.includes('Generated with SigBrief'));

  const proHtml = buildTrustCenterHtml({ companyName: 'OrbitOps', domain: 'orbitops.io', accentColor: '#047857' }, true);
  assert.ok(proHtml.includes('OrbitOps Security Overview'));
  assert.ok(!proHtml.includes('Generated with SigBrief'));

  const pack = buildComplianceMarkdownPack({ companyName: 'OrbitOps', domain: 'orbitops.io' });
  assert.ok(pack.includes('RFC 9116'));
  assert.ok(pack.includes('Authorized Subprocessor Register'));
});

test('SBPRO HMAC-SHA256 license key and Stripe session derivation round-trip', async () => {
  const secret = 'sigbrief-test-secret';
  const sig = await computeLicenseSignature('XYZ789', secret);
  const key = `SBPRO-XYZ789-${sig}`;
  assert.equal(await verifySignedLicenseKey(key, secret), true);
  assert.equal(await verifySignedLicenseKey('SBPRO-XYZ789-00000000', secret), false);

  const d1 = await deriveSessionLicenseKey('cs_live_1234567890abcdef', secret);
  const d2 = await deriveSessionLicenseKey('cs_live_1234567890abcdef', secret);
  assert.equal(d1, d2);
  assert.match(d1, /^SBPRO-[A-Z0-9]{6}-[A-F0-9]{8}$/);
  assert.equal(await verifySignedLicenseKey(d1, secret), true);
});
