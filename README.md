# SigBrief — Enterprise Security Questionnaire, DNS/DMARC Scanner & Self-Hosted Trust Center Kit

**Live Web App & Edge Scanner:** https://sigbrief.louis-gilson.workers.dev  
**60-Question SIG-Lite Studio & Local CSV Matcher:** https://sigbrief.louis-gilson.workers.dev/questionnaire  
**Free DMARC / SPF / `security.txt` Checker:** https://sigbrief.louis-gilson.workers.dev/dmarc-security-check  
**Self-Hosted Trust Center Demo:** https://sigbrief.louis-gilson.workers.dev/security

Built for pre-SOC 2 B2B SaaS founders and boutique dev agencies who want to clear their first 1–10 enterprise vendor security reviews cleanly—without paying $10,000/yr for enterprise GRC suites.

## Features
- **Live 16-Point Edge Posture Scanner (`/api/trust-scan`):** Inspects live DNS (`SPF`, `DMARC`, `CAA`) via Cloudflare DNS-over-HTTPS, HTTPS security headers (`HSTS`, `CSP`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`), RFC 9116 `/.well-known/security.txt`, and public trust docs.
- **60-Question SIG-Lite & AI Governance Engine:** Stack-tailored answers across 8 procurement domains, explicitly marking human-review items so teams never overstate compliance.
- **100% Client-Side Customer CSV Auto-Matcher:** Drop any buyer's `.csv` questionnaire directly in the browser—zero files leave your machine.
- **Self-Hosted Standalone Trust Center (`security.html`):** Zero-dependency single HTML file you host on `/security` for $0/month.
- **Automated Self-Serve Stripe Fulfillment:** `/claim?session_id={CHECKOUT_SESSION_ID}` + `/api/claim-key` deterministically derives verified HMAC-SHA256 `SBPRO-...` keys.

## Local Commands
```powershell
npm test                           # Run unit tests (node --test)
python scripts/generate-assets.py  # Regenerate favicon, OG image & Pinterest pins
npx --yes wrangler deploy          # Deploy live to Cloudflare Workers
```
