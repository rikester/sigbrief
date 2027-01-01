# SigBrief — Project Harness (`AGENTS.md`)

## Purpose & Stack
- **Product:** SigBrief — Live Enterprise Vendor Security & DNS/DMARC/Header Procurement Readiness Scanner, 60-Question SIG-Lite / CAIQ Security Questionnaire Builder (with 100% client-side CSV auto-matcher), Self-Hosted Trust Center (`security.html`), and RFC 9116 `security.txt` + Policy Pack Generator for small B2B SaaS teams and agencies.
- **Stack:**
  - **Cloudflare Worker (`worker/index.js`):** Serves static assets (`web/dist/`) + live `/api/trust-scan` (real Cloudflare DoH SPF/DMARC/CAA lookups + live HTTPS security headers + `/.well-known/security.txt` + trust page checks with SSRF guard) + `/api/verify-license` + `/api/claim-key` (automated Stripe checkout session key fulfillment).
  - **Client-Side Questionnaire & Export Core (`web/dist/sigbrief-core.js`):** Pure ESM shared by the browser UI and Node tests — 60 stack-aware enterprise security questions across 8 domains, local CSV parser & keyword matcher, Subprocessor register, Standalone HTML Trust Center builder, Executive PDF print view, and Markdown compliance pack generator.
  - **Tests:** Node built-in test runner (`node --test`).
  - **Visual Assets:** Python + Pillow (`scripts/generate-assets.py`) for icons, favicon, OG image (`1200x630`), and 2 Pinterest pins (`1000x1500`).

## Key Commands (PowerShell)
- Run unit tests: `npm test`
- Generate visual assets: `python scripts/generate-assets.py`
- Deploy Cloudflare Worker live: `npx --yes wrangler deploy`
- Mint verified Pro key locally: `$env:LICENSE_SIGNING_SECRET=(Get-Content .env) -replace '^LICENSE_SIGNING_SECRET=',''; npm run keygen`
- Wire Stripe Payment Link & redeploy: `.\wire-stripe.ps1 -CheckoutUrl "https://buy.stripe.com/..." [-StripeRestrictedKey "rk_live_..."]`

## Guardrails
- **Zero-overlap rule:** Completely independent of `../ai-venture-lab/` and `../pitchscope/`.
- **Truthful compliance:** Never fabricate SOC 2 or ISO 27001 certifications; all 60 generated answers accurately reflect the user's chosen stack and compliance status with explicit `[Verify]` callouts where needed.
- **Privacy & Security:** Customer CSV matching runs 100% locally in the browser (zero server upload); `.env` and `prospects_*.csv` stay gitignored; `PRO_ZIP_IN_DIST=False` enforced.
- **Self-serve default, no cold calling:** Keep outbound prospecting email/self-serve only and never auto-send outreach emails (Gmail drafts only); warm customer/client help calls are allowed if needed.
- **Cloudflare Workers self-scan:** Route matching `selfOrigin` requests through `env.ASSETS.fetch(...)` so the site can scan itself cleanly without external `workers.dev` self-fetch 404s.
- **Windows PowerShell:** Use `;` instead of `&&`.
- **CAN-SPAM & Legal Compliance:** Always include the real physical mailing address (`478 Stonewood Dr, Vacaville, CA 95687, USA`) and opt-out contact (`louis.gilson+unsubscribe@gmail.com`) on legal pages and commercial outreach drafts (never `[your mailing address]` placeholders).
- **Whop & Free Security Tooling:** `/claim` supports both Whop Founder Pass activation + live `/api/verify-license` key checking and Stripe `?session_id=` fallback; `/security-txt-generator` provides a free RFC 9116 `/.well-known/security.txt` & HTTP security headers builder; `/soc2-readiness-checklist` provides a 24-point pre-SOC 2 readiness tracker with Markdown gap export.
