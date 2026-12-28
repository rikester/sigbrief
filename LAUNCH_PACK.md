# SigBrief — Launch & Distribution Copy Pack

> **Constraint Reminder:** Never auto-send cold outreach emails. Save drafts only for manual review. Self-serve checkout only — zero sales calls.

**Live URL:** `https://sigbrief.louis-gilson.workers.dev`  
**60-Question Studio:** `https://sigbrief.louis-gilson.workers.dev/questionnaire`  
**DMARC & `security.txt` Checker:** `https://sigbrief.louis-gilson.workers.dev/dmarc-security-check`

---

## 1. Show HN (`news.ycombinator.com/submit`)

**Title:**
`Show HN: SigBrief – Local-first 60-Q SIG-Lite security questionnaire & self-hosted Trust Center`

**Text:**
Every early-stage B2B SaaS hits the same wall on deal #1–5: an enterprise prospect drops a 100-row Excel vendor security questionnaire on your desk, and Vanta/SafeBase/Conveyor want $10k+/year.

I built SigBrief (https://sigbrief.louis-gilson.workers.dev) as a lightweight, honest alternative for pre-SOC 2 teams:
- Live 16-point edge scanner on the homepage checks what external risk scanners (BitSight/SecurityScorecard) flag first: live SPF, DMARC (`p=quarantine`/`reject`), CAA via Cloudflare DoH, HSTS/CSP/clickjacking headers, and RFC 9116 `/.well-known/security.txt` — plus copy-paste fix snippets.
- 60-question SIG-Lite / CAIQ answer studio across 8 domains (including 2026 AI/LLM zero-training governance) that adapts to your actual cloud/DB/auth/billing stack and explicitly flags fields for human review rather than fabricating SOC 2 claims.
- 100% browser-local CSV auto-matcher: upload a buyer's blank security questionnaire `.csv` and match rows against your library without uploading sensitive RFPs to a server.
- Exports a single zero-dependency `security.html` Trust Center you can host at `/security` for $0/mo.

Source is up at https://github.com/rikester/sigbrief — curious which procurement questions tripped you up most on your first enterprise deals.

---

## 2. Reddit (`r/SaaS`, `r/startups`, `r/SideProject`)

**Title:**
`Built a lightweight alternative to $10k/yr GRC portals for clearing your first 1–5 enterprise security questionnaires`

**Body:**
Seeing a lot of threads here about founders getting hit with a 100-row enterprise security spreadsheet right before closing their first $15k+ B2B deal—when Vanta/Drata/Conveyor cost $10k–$20k/yr.

So I built **SigBrief** (https://sigbrief.louis-gilson.workers.dev):
1. **Free live 16-point DNS & Header scanner:** Checks live SPF, DMARC enforcement, CAA, HSTS, CSP, and `/.well-known/security.txt` (with copy-paste fixes).
2. **60-question SIG-Lite Studio + 100% browser-local CSV matcher:** Configure your actual cloud/DB/auth/AI stack, edit answers inline, and drop a customer's `.csv` RFP right in your browser to auto-draft matching responses (nothing uploaded to a server).
3. **Self-hosted Trust Center (`security.html`):** Generates a clean standalone HTML page with your encryption summary, compliance posture, and subprocessor list you can drop on `/security` for $0/mo.

Scanner, full 60-Q preview, and 10-row CSV matcher are free forever (no signup). Optional $49 one-time Founder Pass unlocks full CSV exports, watermark-free Trust Center HTML, and the Markdown policy starter pack.

Would love feedback from anyone currently slogging through vendor security reviews.

---

## 3. CAN-SPAM Compliance Footer (For Any Commercial Outreach Drafts)

```text
Louis Gilson · 478 Stonewood Dr, Vacaville, CA 95687, USA
Reply "unsubscribe" or email louis.gilson+unsubscribe@gmail.com to opt out.
```
