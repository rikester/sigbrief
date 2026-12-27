/**
 * SigBrief Core — Pure 60-Question SIG-Lite / CAIQ Enterprise Security Engine,
 * Local CSV Questionnaire Parser & Keyword Matcher, Subprocessor Catalog,
 * White-Label Self-Hosted Trust Center (security.html) Builder, and Compliance Pack Exporter.
 */

export const SUBPROCESSOR_CATALOG = [
  { id: 'aws', name: 'Amazon Web Services (AWS)', purpose: 'Cloud compute, storage & managed database hosting', location: 'United States / EU (configurable)', dpaUrl: 'https://aws.amazon.com/compliance/gdpr-center/' },
  { id: 'cloudflare', name: 'Cloudflare, Inc.', purpose: 'Edge CDN, DNS, WAF, DDoS mitigation & serverless Workers', location: 'Global Edge / United States', dpaUrl: 'https://www.cloudflare.com/cloudflare-customer-dpa/' },
  { id: 'gcp', name: 'Google Cloud Platform (GCP)', purpose: 'Cloud infrastructure, compute & managed services', location: 'United States / Global', dpaUrl: 'https://cloud.google.com/terms/data-processing-addendum' },
  { id: 'vercel', name: 'Vercel Inc.', purpose: 'Frontend web hosting & edge deployment platform', location: 'United States / Global Edge', dpaUrl: 'https://vercel.com/legal/dpa' },
  { id: 'supabase', name: 'Supabase Inc.', purpose: 'Managed PostgreSQL database & authentication', location: 'United States / EU', dpaUrl: 'https://supabase.com/legal/dpa' },
  { id: 'stripe', name: 'Stripe, Inc.', purpose: 'PCI-DSS Level 1 payment processing & invoicing', location: 'United States / Ireland', dpaUrl: 'https://stripe.com/legal/dpa' },
  { id: 'github', name: 'GitHub, Inc.', purpose: 'Source code hosting & CI/CD automation', location: 'United States', dpaUrl: 'https://docs.github.com/en/site-policy/privacy-policies' },
  { id: 'google-workspace', name: 'Google Workspace', purpose: 'Corporate email, SSO & internal productivity', location: 'United States', dpaUrl: 'https://workspace.google.com/terms/dpa_terms.html' },
  { id: 'posthog', name: 'PostHog, Inc.', purpose: 'Product analytics & session telemetry', location: 'United States / EU', dpaUrl: 'https://posthog.com/dpa' },
  { id: 'sentry', name: 'Functional Software (Sentry)', purpose: 'Application error tracking & diagnostics', location: 'United States', dpaUrl: 'https://sentry.io/legal/dpa/' },
  { id: 'resend', name: 'Resend / Postmark', purpose: 'Transactional email delivery', location: 'United States', dpaUrl: 'https://resend.com/legal/dpa' },
  { id: 'openai', name: 'OpenAI, LLC (API)', purpose: 'LLM inference API (zero training on API data)', location: 'United States', dpaUrl: 'https://openai.com/policies/data-processing-addendum' },
  { id: 'anthropic', name: 'Anthropic, PBC (API)', purpose: 'LLM inference API (zero training on commercial API)', location: 'United States', dpaUrl: 'https://www.anthropic.com/legal/commercial-terms' },
  { id: 'gemini', name: 'Google Gemini API', purpose: 'AI inference API (paid tier zero training)', location: 'United States', dpaUrl: 'https://ai.google.dev/gemini-api/terms' },
  { id: 'clerk', name: 'Clerk / Auth0', purpose: 'Customer authentication, MFA & SSO identity provider', location: 'United States', dpaUrl: 'https://clerk.com/legal/dpa' },
  { id: 'mongodb', name: 'MongoDB Atlas', purpose: 'Managed encrypted document database', location: 'United States / EU', dpaUrl: 'https://www.mongodb.com/legal/dpa' }
];

export const DEFAULT_PROFILE = {
  companyName: 'Acme SaaS, Inc.',
  domain: 'acme-saas.example',
  securityEmail: 'security@acme-saas.example',
  privacyEmail: 'privacy@acme-saas.example',
  hosting: 'Cloudflare & AWS (us-east-1)',
  database: 'Managed PostgreSQL (AES-256 encrypted at rest)',
  authStack: 'SSO / OAuth 2.0 with enforced MFA',
  paymentStack: 'Stripe (PCI-DSS Level 1 — zero card data touches our servers)',
  aiUsage: 'No customer data used to train external AI models (zero-retention API terms)',
  complianceStage: 'Pre-SOC 2 (Formal Information Security Controls Documented; SOC 2 Type I planned)',
  backupSchedule: 'Automated encrypted daily snapshots with 30-day retention (RPO 24h / RTO 4h)',
  dataRegion: 'United States (EU hosting available on Enterprise plans)',
  accentColor: '#1D4ED8',
  subprocessors: ['aws', 'cloudflare', 'stripe', 'github', 'google-workspace']
};

/**
 * Generate 60 structured, stack-aware enterprise security questionnaire Q&As
 * across 8 standard SIG-Lite / CAIQ procurement domains.
 */
export function buildQuestionnaire(rawProfile = {}) {
  const p = { ...DEFAULT_PROFILE, ...rawProfile };
  const co = p.companyName.trim() || DEFAULT_PROFILE.companyName;
  const dom = p.domain.trim() || DEFAULT_PROFILE.domain;
  const secEmail = p.securityEmail.trim() || `security@${dom}`;
  const privEmail = p.privacyEmail.trim() || `privacy@${dom}`;
  const subNames = (p.subprocessors || [])
    .map((id) => SUBPROCESSOR_CATALOG.find((s) => s.id === id)?.name || id)
    .join(', ') || 'None disclosed';

  const q = (id, domain, question, answer, keywords, needsReview = false) => ({
    id,
    domain,
    question,
    answer,
    keywords,
    status: needsReview ? 'Verify' : 'Ready'
  });

  return [
    // DOMAIN 1: Governance & Compliance (8)
    q('GOV-01', 'Governance & Compliance', 'Does your organization maintain a formal Information Security Policy reviewed at least annually?',
      `Yes. ${co} maintains a written Information Security Policy covering access control, data handling, SDLC, and incident response, reviewed annually by leadership.`,
      ['policy', 'information security', 'annual', 'governance']),
    q('GOV-02', 'Governance & Compliance', 'Who is accountable for information security oversight within your organization?',
      `Security oversight at ${co} is led directly by executive engineering leadership (contact: ${secEmail}), with formal escalation paths for vulnerabilities and customer inquiries.`,
      ['ciso', 'owner', 'accountable', 'oversight', 'security contact']),
    q('GOV-03', 'Governance & Compliance', 'What is your current third-party compliance certification status (SOC 2, ISO 27001, etc.)?',
      `${p.complianceStage}. Written control documentation and architecture summaries are available under NDA upon request.`,
      ['soc 2', 'soc2', 'iso 27001', 'certification', 'audit', 'attestation'], true),
    q('GOV-04', 'Governance & Compliance', 'Do employees and contractors complete security awareness training upon hire and annually?',
      `Yes. All personnel with system access complete onboarding and annual security, phishing, and data-handling training.`,
      ['training', 'awareness', 'phishing', 'onboarding', 'employees']),
    q('GOV-05', 'Governance & Compliance', 'Are background checks conducted prior to granting employees access to production data?',
      `Personnel with access to production systems undergo identity verification and background screening in accordance with applicable local laws. [Verify per-hire HR records]`,
      ['background check', 'screening', 'hiring', 'vetting'], true),
    q('GOV-06', 'Governance & Compliance', 'Are all personnel required to sign confidentiality / NDA agreements?',
      `Yes. Every employee and contractor executes a binding confidentiality and acceptable-use agreement prior to receiving system credentials.`,
      ['nda', 'confidentiality', 'contractor', 'agreement']),
    q('GOV-07', 'Governance & Compliance', 'Do you maintain a formal Vendor / Third-Party Risk Management process?',
      `Yes. Critical subprocessors (${subNames}) are evaluated annually for SOC 2 / ISO 27001 attestations, DPA terms, and breach-notification commitments.`,
      ['vendor', 'third party', 'subprocessor', 'risk management']),
    q('GOV-08', 'Governance & Compliance', 'Do you maintain Cyber Liability / Errors & Omissions insurance?',
      `${co} maintains commercial coverage appropriate to contract scale; current Certificate of Insurance (COI) details are provided upon procurement request. [Verify policy limits]`,
      ['insurance', 'cyber liability', 'coi', 'e&o'], true),

    // DOMAIN 2: Encryption & Data Protection (8)
    q('ENC-01', 'Encryption & Data Protection', 'Is customer data encrypted in transit across public networks?',
      `Yes. All external traffic to ${dom} and API endpoints enforces HTTPS with TLS 1.2+ (TLS 1.3 preferred) and HTTP Strict Transport Security (HSTS).`,
      ['encryption', 'in transit', 'tls', 'https', 'ssl', 'hsts']),
    q('ENC-02', 'Encryption & Data Protection', 'Is customer data encrypted at rest in databases and object storage?',
      `Yes. Customer records stored in ${p.database} and backups are encrypted at rest using industry-standard AES-256 encryption.`,
      ['encryption', 'at rest', 'aes-256', 'database', 'storage']),
    q('ENC-03', 'Encryption & Data Protection', 'How are encryption keys generated, stored, and rotated?',
      `Encryption keys and application secrets are managed through our cloud provider KMS / encrypted secrets store (${p.hosting}), restricted via least-privilege IAM, and never committed to source control.`,
      ['key management', 'kms', 'rotation', 'secrets', 'cryptographic']),
    q('ENC-04', 'Encryption & Data Protection', 'How are customer data tenants isolated from one another?',
      `Customer workspaces are logically isolated via strict tenant-ID scoping enforced on every authenticated query and API boundary, backed by automated authorization tests.`,
      ['multi-tenant', 'isolation', 'segregation', 'tenant']),
    q('ENC-05', 'Encryption & Data Protection', 'Do you process, store, or transmit payment cardholder data (PCI-DSS)?',
      `No. ${p.paymentStack}. ${co} never collects, processes, or stores raw credit card numbers or CVV values.`,
      ['pci', 'credit card', 'payment', 'billing', 'stripe']),
    q('ENC-06', 'Encryption & Data Protection', 'How are user passwords stored and protected?',
      `Where password authentication is used, credentials are salted and hashed using modern adaptive hashing (Argon2id / bcrypt / scrypt) or delegated entirely to ${p.authStack}; plaintext passwords are never stored or logged.`,
      ['password', 'hash', 'bcrypt', 'argon2', 'salted']),
    q('ENC-07', 'Encryption & Data Protection', 'Is production customer data ever copied into development or staging environments?',
      `No. Development and staging environments use synthetic or anonymized test fixtures; production customer datasets are prohibited from non-production environments.`,
      ['staging', 'development', 'test data', 'anonymized', 'non-production']),
    q('ENC-08', 'Encryption & Data Protection', 'How is customer data deleted upon contract termination or customer request?',
      `Upon written request to ${privEmail} or workspace deletion, customer data is purged from active datastores within 30 days and aged out of encrypted rolling backups within the backup retention window.`,
      ['deletion', 'retention', 'termination', 'purge', 'offboarding']),

    // DOMAIN 3: Identity, Access Control & MFA (8)
    q('IAM-01', 'Identity & Access Control', 'Is Multi-Factor Authentication (MFA) enforced for internal engineering and administrative access?',
      `Yes. Hardware or TOTP-based MFA is strictly enforced for all personnel across cloud infrastructure (${p.hosting}), source control, email, and administrative consoles.`,
      ['mfa', '2fa', 'multi-factor', 'admin access', 'internal']),
    q('IAM-02', 'Identity & Access Control', 'Does your application support SSO / MFA for customer accounts?',
      `Customer authentication is powered by ${p.authStack}, supporting strong session expiration and MFA/SSO controls.`,
      ['sso', 'saml', 'oauth', 'oidc', 'customer mfa']),
    q('IAM-03', 'Identity & Access Control', 'How do you enforce the Principle of Least Privilege?',
      `Role-Based Access Control (RBAC) restricts production infrastructure and database permissions strictly to named engineers who require access for active duties.`,
      ['least privilege', 'rbac', 'role based', 'permissions']),
    q('IAM-04', 'Identity & Access Control', 'How quickly is access revoked when an employee or contractor departs?',
      `Offboarding checklists revoke SSO, GitHub, cloud IAM, and API credentials immediately upon termination (within 24 hours maximum).`,
      ['offboarding', 'revocation', 'termination', 'deprovisioning']),
    q('IAM-05', 'Identity & Access Control', 'How frequently are production access privileges reviewed?',
      `Production IAM roles, admin accounts, and API keys are reviewed quarterly and cleaned up whenever job responsibilities change.`,
      ['access review', 'quarterly', 'audit', 'privileges']),
    q('IAM-06', 'Identity & Access Control', 'Are shared or generic administrative accounts permitted?',
      `No. Every individual accesses infrastructure and code repositories using a uniquely attributable, MFA-protected named account.`,
      ['shared account', 'generic account', 'unique id', 'attribution']),
    q('IAM-07', 'Identity & Access Control', 'How are customer sessions and authentication tokens secured?',
      `Session cookies enforce Secure, HttpOnly, and SameSite attributes over HTTPS with short token lifetimes and immediate server-side revocation on logout.`,
      ['session', 'cookie', 'jwt', 'httponly', 'token', 'timeout']),
    q('IAM-08', 'Identity & Access Control', 'Are internal endpoints and admin panels isolated from public access?',
      `Administrative actions require authenticated, MFA-verified operator sessions with strict authorization checks and audit trails.`,
      ['admin panel', 'internal', 'bastion', 'vpn', 'zero trust']),

    // DOMAIN 4: Cloud Infrastructure & Network Security (8)
    q('INF-01', 'Cloud & Network Security', 'Where is your production infrastructure hosted and what physical security applies?',
      `Production services run on ${p.hosting} (${p.dataRegion}). Physical data center security, environmental controls, and SOC 2 / ISO 27001 physical certifications are maintained by our tier-1 cloud providers.`,
      ['hosting', 'data center', 'physical security', 'aws', 'cloudflare', 'region']),
    q('INF-02', 'Cloud & Network Security', 'Do you deploy Web Application Firewall (WAF) and DDoS protection?',
      `Yes. Public endpoints sit behind edge DDoS mitigation, rate limiting, and TLS termination provided by ${p.hosting}.`,
      ['waf', 'ddos', 'firewall', 'rate limit', 'network']),
    q('INF-03', 'Cloud & Network Security', 'Are production and non-production networks logically separated?',
      `Yes. Production accounts, secrets, and databases are segregated from local development and staging environments.`,
      ['network segmentation', 'vpc', 'separation', 'environment']),
    q('INF-04', 'Cloud & Network Security', 'What email security controls (SPF, DKIM, DMARC) protect your corporate domain?',
      `${dom} implements SPF, DKIM, and DMARC authentication policies to mitigate domain spoofing and email phishing. [Confirm DMARC is set to quarantine/reject via SigBrief Live Scanner]`,
      ['dmarc', 'spf', 'dkim', 'email security', 'phishing'], true),
    q('INF-05', 'Cloud & Network Security', 'Are HTTP security headers (HSTS, CSP, X-Frame-Options, nosniff) enforced?',
      `Yes. Web applications enforce HSTS, Content-Security-Policy (CSP), X-Content-Type-Options: nosniff, X-Frame-Options/frame-ancestors, and Referrer-Policy headers.`,
      ['security headers', 'csp', 'x-frame-options', 'xss', 'clickjacking']),
    q('INF-06', 'Cloud & Network Security', 'How are employee endpoints (laptops/workstations) secured?',
      `Workstations enforce full-disk encryption (BitLocker/FileVault), automatic screen locking, OS auto-updates, password managers, and endpoint malware protection.`,
      ['endpoint', 'laptop', 'disk encryption', 'filevault', 'bitlocker', 'antivirus']),
    q('INF-07', 'Cloud & Network Security', 'Are databases directly exposed to the public internet?',
      `No. Managed databases (${p.database}) enforce TLS, strict credential/IAM authentication, and network/firewall allowlists blocking unauthorized public access.`,
      ['database exposure', 'public internet', 'firewall', 'ports']),
    q('INF-08', 'Cloud & Network Security', 'How are infrastructure changes tracked and deployed?',
      `Infrastructure and application deployments follow version-controlled Git workflows with automated build checks and immutable deployment logs.`,
      ['iac', 'change management', 'deployment', 'terraform', 'ci/cd']),

    // DOMAIN 5: SDLC & Vulnerability Management (8)
    q('SDL-01', 'SDLC & Vulnerability Management', 'Do all production code changes undergo review and automated testing prior to release?',
      `Yes. Code changes are tracked in Git with automated test suites and peer/engineering review prior to production release.`,
      ['code review', 'pull request', 'sdlc', 'testing', 'change control']),
    q('SDL-02', 'SDLC & Vulnerability Management', 'How do you track and remediate vulnerabilities in third-party dependencies?',
      `Automated dependency scanning monitors open-source packages continuously; critical CVEs are triaged within 24 hours and patched within 7 days (high within 30 days).`,
      ['dependency', 'sca', 'dependabot', 'cve', 'patching', 'vulnerability']),
    q('SDL-03', 'SDLC & Vulnerability Management', 'How do you protect against OWASP Top 10 vulnerabilities (SQLi, XSS, SSRF, CSRF)?',
      `We enforce parameterized queries, strict output escaping/sanitization, SSRF URL allowlisting on outbound fetches, strict CSP headers, and anti-CSRF protections.`,
      ['owasp', 'sql injection', 'xss', 'csrf', 'ssrf', 'secure coding']),
    q('SDL-04', 'SDLC & Vulnerability Management', 'Are automated secret scanners used to prevent credentials from entering source code?',
      `Yes. Repository secret scanning and strict .gitignore rules block API keys, signing secrets, and .env files from being committed to Git.`,
      ['secret scanning', 'hardcoded', 'credentials', 'git']),
    q('SDL-05', 'SDLC & Vulnerability Management', 'Do you conduct regular vulnerability scanning or penetration testing?',
      `Automated external security posture and dependency scans run continuously; third-party penetration testing is scheduled alongside enterprise roadmap milestones. [Verify latest test date]`,
      ['penetration test', 'pentest', 'vulnerability scan', 'dast', 'sast'], true),
    q('SDL-06', 'SDLC & Vulnerability Management', 'Do you maintain a Vulnerability Disclosure Policy or /.well-known/security.txt?',
      `Yes. Security researchers and customers can report vulnerabilities directly to ${secEmail} (published via https://${dom}/.well-known/security.txt) with initial acknowledgment within 48 hours.`,
      ['security.txt', 'bug bounty', 'vulnerability disclosure', 'report']),
    q('SDL-07', 'SDLC & Vulnerability Management', 'What are your standard SLAs for patching security vulnerabilities?',
      `Target remediation SLAs: Critical = 72 hours, High = 14 days, Medium = 30 days, Low = 90 days from confirmed triage.`,
      ['sla', 'remediation', 'patching timeline', 'critical']),
    q('SDL-08', 'SDLC & Vulnerability Management', 'Is software composition / SBOM tracking maintained for production builds?',
      `Yes. Locked manifest files (package-lock.json / uv.lock) pin exact dependency versions for reproducible builds and rapid CVE impact checks.`,
      ['sbom', 'lockfile', 'supply chain', 'open source']),

    // DOMAIN 6: Logging, Backups & Incident Response (7)
    q('OPS-01', 'Logging, Backups & Incident Response', 'What security and audit events are logged and how long are logs retained?',
      `Authentication events, administrative changes, API errors, and edge request metadata are logged with UTC timestamps and retained for at least 90 days (365 days on enterprise plans where configured).`,
      ['logging', 'audit log', 'siem', 'retention', 'monitoring']),
    q('OPS-02', 'Logging, Backups & Incident Response', 'Are sensitive secrets, passwords, or PII scrubbed from application logs?',
      `Yes. Logging handlers exclude passwords, bearer tokens, payment details, and raw secrets from telemetry and error reports.`,
      ['log scrubbing', 'pii', 'masking', 'sensitive data']),
    q('OPS-03', 'Logging, Backups & Incident Response', 'Do you maintain a documented Incident Response Plan (IRP)?',
      `Yes. ${co} maintains a formal Incident Response Plan defining severity classification, containment, forensic preservation, customer notification, and post-incident root cause analysis.`,
      ['incident response', 'irp', 'breach', 'playbook']),
    q('OPS-04', 'Logging, Backups & Incident Response', 'Within what timeframe will you notify affected customers of a confirmed data breach?',
      `Affected customers are notified without undue delay and within 72 hours (or 48 hours where contractually specified) of confirming a security incident impacting their data.`,
      ['breach notification', '72 hours', '48 hours', 'gdpr notification']),
    q('OPS-05', 'Logging, Backups & Incident Response', 'How frequently is customer data backed up and are backups encrypted?',
      `${p.backupSchedule}. All backups are encrypted at rest using AES-256 and stored in geographically redundant cloud storage.`,
      ['backup', 'snapshot', 'rpo', 'rto', 'encrypted backup']),
    q('OPS-06', 'Logging, Backups & Incident Response', 'Do you test backup restoration procedures periodically?',
      `Yes. Restoration procedures are validated at least semi-annually to confirm data integrity and meet documented Recovery Time Objectives.`,
      ['restore test', 'disaster recovery', 'dr test', 'tabletop']),
    q('OPS-07', 'Logging, Backups & Incident Response', 'How do you monitor production uptime and system availability?',
      `Automated health checks and error alerting monitor core endpoints continuously with automated incident escalation to on-call engineering.`,
      ['uptime', 'availability', 'monitoring', 'alerting', 'status']),

    // DOMAIN 7: Privacy, GDPR/CCPA, AI Data & Subprocessors (7)
    q('PRV-01', 'Privacy, AI Data & Subprocessors', 'Are customer data or inputs ever used to train third-party or foundational AI/LLM models?',
      `No. ${p.aiUsage}. Customer content is processed strictly to deliver contracted product functionality.`,
      ['ai', 'llm', 'training', 'openai', 'anthropic', 'machine learning', 'generative']),
    q('PRV-02', 'Privacy, AI Data & Subprocessors', 'Do you offer a GDPR / CCPA Data Processing Addendum (DPA) with Standard Contractual Clauses (SCCs)?',
      `Yes. A standard GDPR/CCPA Data Processing Addendum incorporating EU Standard Contractual Clauses is available upon request via ${privEmail}.`,
      ['gdpr', 'ccpa', 'dpa', 'scc', 'privacy', 'data processing']),
    q('PRV-03', 'Privacy, AI Data & Subprocessors', 'Do you publish a current list of subprocessors and notify customers prior to adding new ones?',
      `Yes. Active subprocessors (${subNames}) are published on our Trust Page (https://${dom}/security), with advance notice prior to material subprocessor additions.`,
      ['subprocessor', 'sub-processor', 'list', 'notice']),
    q('PRV-04', 'Privacy, AI Data & Subprocessors', 'Where is customer data geographically hosted and processed?',
      `Primary data hosting region: ${p.dataRegion}. Cross-border transfers rely on lawful transfer mechanisms (SCCs / Data Privacy Framework).`,
      ['data residency', 'region', 'location', 'eu', 'cross-border']),
    q('PRV-05', 'Privacy, AI Data & Subprocessors', 'How do you handle Data Subject Access Requests (DSAR) for export or erasure?',
      `Customers and data subjects can submit export, correction, or deletion requests to ${privEmail}; verified requests are fulfilled within 30 days.`,
      ['dsar', 'right to be forgotten', 'export', 'erasure', 'subject access']),
    q('PRV-06', 'Privacy, AI Data & Subprocessors', 'Do you sell customer data or share it with third-party data brokers or advertisers?',
      `No. ${co} never sells, rents, or monetizes customer data with advertisers or data brokers.`,
      ['sell data', 'data broker', 'advertising', 'third party sharing']),
    q('PRV-07', 'Privacy, AI Data & Subprocessors', 'Does your product collect only the minimum personal data required (Data Minimization)?',
      `Yes. We apply privacy-by-design and collect only account and operational fields strictly required to provide the service.`,
      ['data minimization', 'privacy by design', 'pii collection']),

    // DOMAIN 8: Business Continuity & Legal (6)
    q('BCP-01', 'Business Continuity & Legal', 'Do you maintain a Business Continuity and Disaster Recovery (BCDR) plan?',
      `Yes. Our BCDR plan leverages multi-availability-zone cloud architecture (${p.hosting}) and automated encrypted backups (${p.backupSchedule}) to maintain service continuity.`,
      ['business continuity', 'bcp', 'bcdr', 'disaster recovery']),
    q('BCP-02', 'Business Continuity & Legal', 'What is your target Recovery Point Objective (RPO) and Recovery Time Objective (RTO)?',
      `${p.backupSchedule}. Core serverless/cloud stateless services redeploy from Git within minutes.`,
      ['rpo', 'rto', 'recovery time', 'recovery point']),
    q('BCP-03', 'Business Continuity & Legal', 'Are your services protected against single points of failure?',
      `Yes. Edge routing, stateless application tiers, and managed cloud datastores run across redundant availability zones with automated failover.`,
      ['redundancy', 'high availability', 'single point of failure', 'failover']),
    q('BCP-04', 'Business Continuity & Legal', 'Can customers export their data in standard machine-readable formats at any time?',
      `Yes. Customers retain 100% ownership of their data and can export records in standard formats (CSV/JSON/HTML) without lock-in fees.`,
      ['portability', 'export', 'ownership', 'lock-in']),
    q('BCP-05', 'Business Continuity & Legal', 'Do you notify customers of scheduled maintenance or material service changes?',
      `Deployments are zero-downtime by default; any rare scheduled maintenance window is announced in advance via email or status notice.`,
      ['maintenance', 'downtime', 'sla', 'notice']),
    q('BCP-06', 'Business Continuity & Legal', 'Who is the direct contact for security, compliance, and privacy due diligence?',
      `Security & vendor assessments: ${secEmail} | Privacy & DPA requests: ${privEmail} | Trust summary: https://${dom}/security.`,
      ['contact', 'due diligence', 'procurement', 'email'])
  ];
}

/**
 * RFC 4180 CSV parser (client-side, zero dependencies) handling quoted cells & newlines.
 */
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;
  const src = String(text || '').replace(/^\uFEFF/, '');

  for (let i = 0; i < src.length; i += 1) {
    const ch = src[i];
    const next = src[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
      i += 1;
    } else if (ch === '\n' || ch === '\r') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c.trim().length > 0));
}

export function escapeCsvCell(value) {
  let str = value == null ? '' : String(value);
  if (/^[=+\-@\t\r]/.test(str)) str = `'${str}`;
  if (/[",\r\n]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
  return str;
}

const STOPWORDS = new Set([
  'the', 'and', 'for', 'are', 'you', 'your', 'with', 'that', 'this', 'from', 'have',
  'does', 'how', 'what', 'when', 'where', 'who', 'all', 'any', 'into', 'within', 'their', 'our', 'can'
]);

function tokenize(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9/\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOPWORDS.has(w));
}

/**
 * Match a list of incoming customer questionnaire questions against the 60-Q library locally.
 */
export function matchCustomerQuestions(incomingQuestions, library) {
  return (incomingQuestions || []).map((rawQ, idx) => {
    const qText = String(rawQ || '').trim();
    const qLower = qText.toLowerCase();
    const qTokens = new Set(tokenize(qText));

    let best = null;
    let bestScore = 0;

    for (const item of library) {
      let score = 0;
      for (const kw of item.keywords || []) {
        if (qLower.includes(kw.toLowerCase())) score += 4;
      }
      const libTokens = tokenize(`${item.question} ${item.domain}`);
      let overlap = 0;
      for (const t of libTokens) {
        if (qTokens.has(t)) overlap += 1;
      }
      score += overlap * 1.5;

      if (score > bestScore) {
        bestScore = score;
        best = item;
      }
    }

    const confidence = Math.min(99, Math.round((bestScore / 10) * 100));
    const matched = best && bestScore >= 3;

    return {
      rowNum: idx + 1,
      customerQuestion: qText,
      matchedId: matched ? best.id : 'MANUAL',
      domain: matched ? best.domain : 'Custom / Manual Review',
      confidence: matched ? Math.max(35, confidence) : 0,
      draftAnswer: matched
        ? best.answer
        : '[Manual review needed — no strong automated match in 60-question baseline library]'
    };
  });
}

export function buildQuestionnaireCsv(library) {
  const headers = ['ID', 'Domain', 'Security Question', 'Tailored Vendor Answer', 'Review Status'];
  const lines = [headers.map(escapeCsvCell).join(',')];
  for (const item of library) {
    lines.push([item.id, item.domain, item.question, item.answer, item.status].map(escapeCsvCell).join(','));
  }
  return lines.join('\r\n');
}

export function buildMatchedCsv(matchedRows) {
  const headers = ['Row', 'Customer Question', 'Matched Control ID', 'Domain', 'Confidence %', 'Draft Vendor Response'];
  const lines = [headers.map(escapeCsvCell).join(',')];
  for (const r of matchedRows) {
    lines.push([r.rowNum, r.customerQuestion, r.matchedId, r.domain, `${r.confidence}%`, r.draftAnswer].map(escapeCsvCell).join(','));
  }
  return lines.join('\r\n');
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeHex(val, fallback = '#1D4ED8') {
  return /^#[0-9A-Fa-f]{6}$/.test(String(val || '').trim()) ? String(val).trim() : fallback;
}

/**
 * Build a zero-dependency, self-hosted Trust Center HTML page (security.html).
 * Strips SigBrief watermark when isPro === true.
 */
export function buildTrustCenterHtml(rawProfile = {}, isPro = false) {
  const p = { ...DEFAULT_PROFILE, ...rawProfile };
  const accent = safeHex(isPro ? p.accentColor : '#1D4ED8', '#1D4ED8');
  const subs = (p.subprocessors || [])
    .map((id) => SUBPROCESSOR_CATALOG.find((s) => s.id === id))
    .filter(Boolean);
  const library = buildQuestionnaire(p);
  const topFaqs = library.filter((x) => ['GOV-03', 'ENC-01', 'ENC-02', 'IAM-01', 'PRV-01', 'OPS-04', 'OPS-05', 'PRV-02'].includes(x.id));

  const subRows = subs.map((s) => `
    <tr>
      <td><strong>${escapeHtml(s.name)}</strong></td>
      <td>${escapeHtml(s.purpose)}</td>
      <td>${escapeHtml(s.location)}</td>
    </tr>`).join('');

  const faqBlocks = topFaqs.map((f) => `
    <div class="faq-card">
      <div class="code">${escapeHtml(f.id)} · ${escapeHtml(f.domain)}</div>
      <h3>${escapeHtml(f.question)}</h3>
      <p>${escapeHtml(f.answer)}</p>
    </div>`).join('');

  const footerNote = isPro
    ? `© ${new Date().getFullYear()} ${escapeHtml(p.companyName)} · Security Contact: ${escapeHtml(p.securityEmail)}`
    : `Generated with SigBrief Trust Center Preview — Upgrade at sigbrief.louis-gilson.workers.dev for watermark-free self-hosted Trust Centers`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Security &amp; Trust Center | ${escapeHtml(p.companyName)}</title>
  <style>
    :root { --accent:${accent}; --ink:#0F172A; --muted:#475569; --paper:#F8FAFC; --card:#FFFFFF; --line:#CBD5E1; --pass:#047857; }
    * { box-sizing:border-box; }
    body { margin:0; font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif; background:var(--paper); color:var(--ink); line-height:1.6; }
    .hero { background:var(--ink); color:#fff; padding:44px 24px; border-bottom:4px solid var(--accent); }
    .wrap { max-width:960px; margin:0 auto; padding:0 20px; }
    .eyebrow { font-family:ui-monospace,monospace; font-size:0.78rem; letter-spacing:0.08em; text-transform:uppercase; color:#93C5FD; font-weight:800; }
    h1 { margin:8px 0 10px; font-size:2.1rem; letter-spacing:-0.03em; }
    .lead { margin:0; color:#CBD5E1; max-width:65ch; }
    .grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(210px,1fr)); gap:14px; margin:28px 0; }
    .card { background:var(--card); border:1px solid var(--line); border-radius:10px; padding:18px; }
    .card h2 { margin:0 0 6px; font-size:1rem; }
    .card p { margin:0; font-size:0.9rem; color:var(--muted); }
    .section { padding:26px 0; }
    .section > h2 { font-size:1.35rem; margin:0 0 14px; border-bottom:1px solid var(--line); padding-bottom:8px; }
    table { width:100%; border-collapse:collapse; background:var(--card); border:1px solid var(--line); font-size:0.9rem; }
    th, td { text-align:left; padding:11px 13px; border-bottom:1px solid var(--line); }
    th { background:#EFF6FF; font-size:0.78rem; text-transform:uppercase; letter-spacing:0.04em; }
    .faq-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(320px,1fr)); gap:14px; }
    .faq-card { background:var(--card); border:1px solid var(--line); border-radius:10px; padding:16px 18px; page-break-inside:avoid; }
    .faq-card h3 { margin:5px 0 6px; font-size:0.98rem; }
    .faq-card p { margin:0; font-size:0.89rem; color:var(--muted); }
    .code { font-family:ui-monospace,monospace; font-size:0.74rem; color:var(--accent); font-weight:700; }
    .contact { margin:28px 0 42px; background:var(--ink); color:#fff; border-radius:12px; padding:24px; display:flex; justify-content:space-between; align-items:center; gap:16px; flex-wrap:wrap; }
    .contact a { background:var(--accent); color:#fff; text-decoration:none; font-weight:700; padding:11px 18px; border-radius:8px; }
    footer { padding:20px 0 36px; border-top:1px solid var(--line); font-size:0.82rem; color:var(--muted); }
    @media print { body { background:#fff; } .hero { background:#fff; color:var(--ink); border-bottom:2px solid var(--ink); padding:0 0 16px; } .lead, .eyebrow { color:var(--muted); } .contact { background:#F1F5F9; color:var(--ink); } }
  </style>
</head>
<body>
  <header class="hero">
    <div class="wrap">
      <div class="eyebrow">SECURITY &amp; TRUST CENTER · ${escapeHtml(p.domain)}</div>
      <h1>${escapeHtml(p.companyName)} Security Overview</h1>
      <p class="lead">Transparent documentation of our cloud architecture, encryption, access controls, AI data governance, and approved subprocessors for enterprise procurement teams.</p>
    </div>
  </header>

  <main class="wrap">
    <section class="grid" aria-label="Core security controls">
      <div class="card"><h2>Encryption</h2><p>TLS 1.2/1.3 in transit (HSTS) · AES-256 at rest in ${escapeHtml(p.database)}.</p></div>
      <div class="card"><h2>Infrastructure</h2><p>${escapeHtml(p.hosting)} (${escapeHtml(p.dataRegion)}).</p></div>
      <div class="card"><h2>Access &amp; Identity</h2><p>${escapeHtml(p.authStack)} with least-privilege RBAC and MFA.</p></div>
      <div class="card"><h2>AI &amp; Privacy</h2><p>${escapeHtml(p.aiUsage)}.</p></div>
    </section>

    <section class="section">
      <h2>Compliance Posture &amp; Backups</h2>
      <div class="card">
        <p><strong>Compliance Status:</strong> ${escapeHtml(p.complianceStage)}</p>
        <p style="margin-top:8px;"><strong>Backup &amp; Recovery:</strong> ${escapeHtml(p.backupSchedule)}</p>
        <p style="margin-top:8px;"><strong>Payment Security:</strong> ${escapeHtml(p.paymentStack)}</p>
      </div>
    </section>

    <section class="section">
      <h2>Authorized Subprocessors (${subs.length})</h2>
      <table>
        <thead><tr><th>Subprocessor</th><th>Purpose</th><th>Hosting Region</th></tr></thead>
        <tbody>${subRows || '<tr><td colspan="3">No third-party subprocessors configured.</td></tr>'}</tbody>
      </table>
    </section>

    <section class="section">
      <h2>Enterprise Procurement FAQ</h2>
      <div class="faq-grid">${faqBlocks}</div>
    </section>

    <section class="contact">
      <div>
        <strong style="font-size:1.1rem;display:block;margin-bottom:4px;">Need our completed SIG-Lite questionnaire or GDPR DPA?</strong>
        <span style="opacity:0.86;font-size:0.92rem;">Direct security &amp; vulnerability disclosure contact: ${escapeHtml(p.securityEmail)}</span>
      </div>
      <a href="mailto:${escapeHtml(p.securityEmail)}?subject=Security%20Documentation%20Request">Contact Security Team</a>
    </section>

    <footer>${footerNote}</footer>
  </main>
</body>
</html>`;
}

/**
 * Build a complete Markdown Policy Starter Pack (security.txt + Incident Response + Access Control + Subprocessors).
 */
export function buildComplianceMarkdownPack(rawProfile = {}) {
  const p = { ...DEFAULT_PROFILE, ...rawProfile };
  const nextYear = new Date(Date.now() + 365 * 24 * 3600 * 1000).toISOString().replace(/\.\d+Z$/, 'Z');
  const subs = (p.subprocessors || [])
    .map((id) => SUBPROCESSOR_CATALOG.find((s) => s.id === id))
    .filter(Boolean);

  return [
    `# ${p.companyName} — Enterprise Security & Compliance Starter Pack`,
    `> Domain: \`${p.domain}\` | Security Contact: \`${p.securityEmail}\` | Privacy Contact: \`${p.privacyEmail}\``,
    '',
    '## 1. RFC 9116 Vulnerability Disclosure (`/.well-known/security.txt`)',
    '```text',
    `Contact: mailto:${p.securityEmail}`,
    `Expires: ${nextYear}`,
    `Preferred-Languages: en`,
    `Canonical: https://${p.domain}/.well-known/security.txt`,
    `Policy: https://${p.domain}/security`,
    '```',
    '',
    '## 2. Incident Response Policy Summary',
    `- **Intake & Triage:** Report suspected vulnerabilities or incidents to \`${p.securityEmail}\`. Initial acknowledgment within 48 hours (critical security incidents triaged immediately).`,
    `- **Containment & Eradication:** Rotate affected credentials/keys, isolate affected services on ${p.hosting}, and preserve immutable audit logs.`,
    `- **Customer Notification:** Confirmed incidents impacting customer data are communicated within 72 hours (or per customer DPA) with scope, remediation steps, and root-cause analysis.`,
    '',
    '## 3. Access Control & Encryption Baseline',
    `- **Authentication:** ${p.authStack}; mandatory MFA for all internal engineering, Git, and cloud IAM access.`,
    `- **Encryption:** TLS 1.2/1.3 in transit (HSTS); AES-256 encryption at rest across ${p.database} and backups.`,
    `- **AI Data Governance:** ${p.aiUsage}.`,
    `- **Backup & Recovery:** ${p.backupSchedule}.`,
    '',
    '## 4. Authorized Subprocessor Register',
    '| Subprocessor | Purpose | Region | DPA Reference |',
    '| :--- | :--- | :--- | :--- |',
    ...subs.map((s) => `| ${s.name} | ${s.purpose} | ${s.location} | ${s.dpaUrl} |`)
  ].join('\n');
}
