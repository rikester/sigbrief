"""
Generate crisp brand & marketing assets for SigBrief:
- web/dist/favicon.ico
- web/dist/og-image.png (1200x630)
- store-assets/pinterest-pin-1-sigbrief-60q.png (1000x1500)
- store-assets/pinterest-pin-2-dmarc-securitytxt.png (1000x1500)
"""

from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
WEB_DIST = ROOT / "web" / "dist"
STORE = ROOT / "store-assets"
STORE.mkdir(parents=True, exist_ok=True)

INK = (15, 23, 42)
SLATE = (30, 41, 59)
PAPER = (248, 250, 252)
SURFACE = (255, 255, 255)
LINE = (203, 213, 225)
MUTED = (71, 85, 105)
ACCENT = (29, 78, 216)
PASS_BG = (209, 250, 229)
PASS_FG = (4, 120, 87)
WARN_BG = (254, 243, 199)
WARN_FG = (146, 64, 14)
FAIL_BG = (254, 226, 226)
FAIL_FG = (185, 28, 28)


def get_font(size: int, bold: bool = False, mono: bool = False):
    candidates = []
    if mono:
        candidates += [
            "C:/Windows/Fonts/consolab.ttf" if bold else "C:/Windows/Fonts/consola.ttf",
        ]
    else:
        candidates += [
            "C:/Windows/Fonts/segoeuib.ttf" if bold else "C:/Windows/Fonts/segoeui.ttf",
            "C:/Windows/Fonts/arialbd.ttf" if bold else "C:/Windows/Fonts/arial.ttf",
        ]
    for path in candidates:
        if Path(path).exists():
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


def draw_icon(size: int) -> Image.Image:
    s = size * 4
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    pad = int(s * 0.06)
    d.rounded_rectangle([pad, pad, s - pad, s - pad], radius=int(s * 0.22), fill=INK, outline=ACCENT, width=max(4, int(s * 0.06)))
    # Shield polygon
    cx, cy = s // 2, s // 2
    pts = [
        (cx, int(s * 0.20)),
        (int(s * 0.76), int(s * 0.30)),
        (int(s * 0.72), int(s * 0.62)),
        (cx, int(s * 0.82)),
        (int(s * 0.28), int(s * 0.62)),
        (int(s * 0.24), int(s * 0.30)),
    ]
    d.polygon(pts, fill=ACCENT)
    # Checkmark inside shield
    d.line([(int(s * 0.38), int(s * 0.50)), (int(s * 0.47), int(s * 0.60)), (int(s * 0.64), int(s * 0.40))], fill=SURFACE, width=max(5, int(s * 0.075)), joint="curve")
    return img.resize((size, size), Image.Resampling.LANCZOS)


def draw_badge(d, x, y, text, bg, fg):
    f = get_font(16, bold=True, mono=True)
    bbox = d.textbbox((0, 0), text, font=f)
    w = (bbox[2] - bbox[0]) + 20
    h = (bbox[3] - bbox[1]) + 10
    d.rounded_rectangle([x, y, x + w, y + h], radius=5, fill=bg)
    d.text((x + 10, y + 4), text, fill=fg, font=f)
    return w


def generate_favicon():
    icon = draw_icon(48)
    icon.save(WEB_DIST / "favicon.ico", format="ICO", sizes=[(16, 16), (32, 32), (48, 48)])


def generate_og():
    w, h = 1200, 630
    img = Image.new("RGB", (w, h), PAPER)
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, w, 10], fill=ACCENT)

    icon = draw_icon(54).convert("RGB")
    img.paste(icon, (64, 56))
    d.text((134, 62), "SigBrief", fill=INK, font=get_font(34, bold=True))
    d.text((64, 134), "FOR PRE-SOC 2 B2B SAAS & AGENCIES", fill=ACCENT, font=get_font(18, bold=True, mono=True))

    d.text((64, 174), "Clear enterprise security", fill=INK, font=get_font(50, bold=True))
    d.text((64, 232), "reviews in 5 minutes.", fill=INK, font=get_font(50, bold=True))
    d.text((64, 290), "Skip the $10k/yr GRC tax.", fill=ACCENT, font=get_font(44, bold=True))

    d.text((64, 372), "Live DNS/DMARC/Header scanner · 60-Q SIG-Lite studio", fill=MUTED, font=get_font(21))
    d.text((64, 408), "Browser-local CSV auto-matcher · Self-hosted Trust Center", fill=MUTED, font=get_font(21))

    d.rounded_rectangle([64, 482, 480, 544], radius=10, fill=INK)
    d.text((92, 500), "FREE SCANNER  ·  PRO $49 ONE-TIME", fill=SURFACE, font=get_font(18, bold=True, mono=True))

    # Right Obsidian Vault Panel
    cx, cy, cw, ch = 724, 70, 418, 490
    d.rounded_rectangle([cx, cy, cx + cw, cy + ch], radius=16, fill=INK, outline=ACCENT, width=2)
    d.text((cx + 26, cy + 26), "PROCUREMENT READINESS", fill=(147, 197, 253), font=get_font(15, bold=True, mono=True))
    d.text((cx + 26, cy + 54), "your-saas.io", fill=SURFACE, font=get_font(26, bold=True, mono=True))

    rows = [
        ("DMARC (_dmarc)", "CRITICAL", FAIL_BG, FAIL_FG),
        ("HSTS + CSP Headers", "VERIFIED", PASS_BG, PASS_FG),
        ("RFC 9116 security.txt", "MISSING", WARN_BG, WARN_FG),
        ("60-Q SIG-Lite Library", "READY", PASS_BG, PASS_FG),
        ("Local CSV Auto-Match", "100% LOCAL", PASS_BG, PASS_FG),
        ("Self-Hosted /security", "1 HTML FILE", PASS_BG, PASS_FG),
    ]
    ry = cy + 114
    for label, tag, bg, fg in rows:
        d.rounded_rectangle([cx + 24, ry, cx + cw - 24, ry + 50], radius=8, fill=SLATE)
        d.text((cx + 38, ry + 14), label, fill=SURFACE, font=get_font(16, bold=True))
        draw_badge(d, cx + cw - 156, ry + 11, tag, bg, fg)
        ry += 60

    img.save(WEB_DIST / "og-image.png", "PNG")


def generate_pin_1():
    w, h = 1000, 1500
    img = Image.new("RGB", (w, h), INK)
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, w, 18], fill=ACCENT)

    icon = draw_icon(74).convert("RGB")
    img.paste(icon, (72, 72))
    d.text((166, 86), "SigBrief", fill=SURFACE, font=get_font(42, bold=True))

    d.text((72, 196), "FOR B2B SAAS FOUNDERS & DEV AGENCIES", fill=(147, 197, 253), font=get_font(22, bold=True, mono=True))
    d.text((72, 244), "Pass Enterprise", fill=SURFACE, font=get_font(76, bold=True))
    d.text((72, 328), "Security Reviews", fill=SURFACE, font=get_font(76, bold=True))
    d.text((72, 412), "Without $10k GRC", fill=(96, 165, 250), font=get_font(74, bold=True))

    cx, cy, cw, ch = 72, 540, 856, 656
    d.rounded_rectangle([cx, cy, cx + cw, cy + ch], radius=22, fill=PAPER)
    d.text((cx + 40, cy + 36), "COMPLETE PRE-SOC 2 SECURITY TOOLKIT", fill=ACCENT, font=get_font(20, bold=True, mono=True))
    d.text((cx + 40, cy + 74), "Everything Enterprise Procurement Asks For", fill=INK, font=get_font(30, bold=True))

    rows = [
        ("01", "Live 16-Point DNS & Header Scan", "Checks SPF, DMARC, CAA, HSTS, CSP & security.txt"),
        ("02", "60-Question SIG-Lite Library", "Tailored to your real cloud, DB, auth & AI API stack"),
        ("03", "100% Local CSV Auto-Matcher", "Drop customer RFP CSVs — zero files uploaded to cloud"),
        ("04", "Self-Hosted Trust Center HTML", "Drop 1 zero-dependency file at /security for $0/mo"),
    ]
    ry = cy + 150
    for num, title, sub in rows:
        d.rounded_rectangle([cx + 40, ry, cx + cw - 40, ry + 106], radius=12, fill=SURFACE, outline=LINE, width=1)
        d.text((cx + 64, ry + 20), num, fill=ACCENT, font=get_font(28, bold=True, mono=True))
        d.text((cx + 128, ry + 18), title, fill=INK, font=get_font(25, bold=True))
        d.text((cx + 128, ry + 58), sub, fill=MUTED, font=get_font(20))
        ry += 122

    d.rounded_rectangle([72, 1260, w - 72, 1412], radius=18, fill=ACCENT)
    d.text((112, 1290), "Scan Your Domain Free (No Signup)", fill=SURFACE, font=get_font(36, bold=True))
    d.text((112, 1348), "sigbrief.louis-gilson.workers.dev", fill=SURFACE, font=get_font(26, bold=True, mono=True))

    img.save(STORE / "pinterest-pin-1-sigbrief-60q.png", "PNG")


def generate_pin_2():
    w, h = 1000, 1500
    img = Image.new("RGB", (w, h), PAPER)
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, w, 18], fill=PASS_FG)

    icon = draw_icon(74).convert("RGB")
    img.paste(icon, (72, 72))
    d.text((166, 86), "SigBrief", fill=INK, font=get_font(42, bold=True))

    d.text((72, 196), "FREE LIVE DNS & RFC 9116 CHECKER", fill=PASS_FG, font=get_font(22, bold=True, mono=True))
    d.text((72, 244), "Fix DMARC, HSTS", fill=INK, font=get_font(74, bold=True))
    d.text((72, 326), "& security.txt", fill=INK, font=get_font(74, bold=True))
    d.text((72, 408), "Before InfoSec Asks", fill=PASS_FG, font=get_font(70, bold=True))

    cx, cy, cw, ch = 72, 540, 856, 656
    d.rounded_rectangle([cx, cy, cx + cw, cy + ch], radius=22, fill=SURFACE, outline=INK, width=3)
    d.text((cx + 40, cy + 36), "LIVE CHECK + COPY-PASTE FIX SNIPPETS", fill=MUTED, font=get_font(20, bold=True, mono=True))

    checks = [
        ("FAIL", FAIL_BG, FAIL_FG, "DMARC Enforcement (_dmarc)", "Outputs exact TXT record to block spoofing"),
        ("PASS", PASS_BG, PASS_FG, "SPF & CAA DNS Records", "Verifies live DNS via Cloudflare DoH"),
        ("WARN", WARN_BG, WARN_FG, "RFC 9116 /.well-known/security.txt", "Generates ready-to-host vulnerability file"),
        ("PASS", PASS_BG, PASS_FG, "HSTS, CSP & Clickjacking Headers", "Clears automated BitSight / vendor checks"),
    ]
    ry = cy + 106
    for tag, bg, fg, title, sub in checks:
        d.rounded_rectangle([cx + 40, ry, cx + cw - 40, ry + 114], radius=12, fill=PAPER, outline=LINE, width=1)
        draw_badge(d, cx + 64, ry + 20, tag, bg, fg)
        d.text((cx + 164, ry + 20), title, fill=INK, font=get_font(24, bold=True))
        d.text((cx + 64, ry + 64), sub, fill=MUTED, font=get_font(20))
        ry += 130

    d.rounded_rectangle([72, 1260, w - 72, 1412], radius=18, fill=INK)
    d.text((112, 1290), "Run Free Live Security Check", fill=SURFACE, font=get_font(36, bold=True))
    d.text((112, 1348), "sigbrief.louis-gilson.workers.dev/dmarc-security-check", fill=(147, 197, 253), font=get_font(20, bold=True, mono=True))

    img.save(STORE / "pinterest-pin-2-dmarc-securitytxt.png", "PNG")


def generate_pin_3():
    w, h = 1000, 1500
    img = Image.new("RGB", (w, h), INK)
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, w, 18], fill=ACCENT)

    icon = draw_icon(74).convert("RGB")
    img.paste(icon, (72, 72))
    d.text((166, 86), "SigBrief", fill=SURFACE, font=get_font(42, bold=True))

    d.text((72, 196), "FREE GDPR & ENTERPRISE TRUST TOOL", fill=(147, 197, 253), font=get_font(22, bold=True, mono=True))
    d.text((72, 244), "Generate Your", fill=SURFACE, font=get_font(74, bold=True))
    d.text((72, 326), "GDPR Subprocessor", fill=SURFACE, font=get_font(74, bold=True))
    d.text((72, 408), "List in 30 Seconds", fill=(96, 165, 250), font=get_font(74, bold=True))

    cx, cy, cw, ch = 72, 540, 856, 656
    d.rounded_rectangle([cx, cy, cx + cw, cy + ch], radius=22, fill=PAPER)
    d.text((cx + 40, cy + 36), "CLICK STACK -> COPY MARKDOWN OR HTML", fill=ACCENT, font=get_font(20, bold=True, mono=True))

    vendors = [
        ("AWS / GCP / Cloudflare", "VERIFIED DPA", PASS_BG, PASS_FG, "Cloud hosting, edge CDN & WAF regions"),
        ("Stripe / Supabase / Auth", "VERIFIED DPA", PASS_BG, PASS_FG, "PCI-DSS billing, Postgres & SSO identity"),
        ("OpenAI / Anthropic / Gemini", "ZERO TRAINING", PASS_BG, PASS_FG, "Commercial API zero-retention DPA links"),
        ("Custom Vendor Row", "1-CLICK EXPORT", WARN_BG, WARN_FG, "Exports clean Markdown or HTML table"),
    ]
    ry = cy + 106
    for name, tag, bg, fg, sub in vendors:
        d.rounded_rectangle([cx + 40, ry, cx + cw - 40, ry + 114], radius=12, fill=SURFACE, outline=LINE, width=1)
        d.text((cx + 64, ry + 20), name, fill=INK, font=get_font(24, bold=True))
        draw_badge(d, cx + cw - 235, ry + 20, tag, bg, fg)
        d.text((cx + 64, ry + 64), sub, fill=MUTED, font=get_font(20))
        ry += 130

    d.rounded_rectangle([72, 1260, w - 72, 1412], radius=18, fill=ACCENT)
    d.text((112, 1290), "Build Your Subprocessor Page Free", fill=SURFACE, font=get_font(36, bold=True))
    d.text((112, 1348), "sigbrief.louis-gilson.workers.dev/subprocessor-generator", fill=SURFACE, font=get_font(19, bold=True, mono=True))

    img.save(STORE / "pinterest-pin-3-subprocessors.png", "PNG")


def generate_pin_4():
    w, h = 1000, 1500
    img = Image.new("RGB", (w, h), PAPER)
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, w, 18], fill=ACCENT)

    icon = draw_icon(74).convert("RGB")
    img.paste(icon, (72, 72))
    d.text((166, 86), "SigBrief", fill=INK, font=get_font(42, bold=True))

    d.text((72, 196), "FREE RFC 9116 & HEADER GENERATOR", fill=ACCENT, font=get_font(22, bold=True, mono=True))
    d.text((72, 244), "Generate security.txt", fill=INK, font=get_font(70, bold=True))
    d.text((72, 326), "& HTTP Headers", fill=INK, font=get_font(70, bold=True))
    d.text((72, 408), "in 30 Seconds", fill=ACCENT, font=get_font(70, bold=True))

    cx, cy, cw, ch = 72, 540, 856, 656
    d.rounded_rectangle([cx, cy, cx + cw, cy + ch], radius=22, fill=SURFACE, outline=INK, width=3)
    d.text((cx + 40, cy + 36), "PASS BITSIGHT & VENDOR SCANS FAST", fill=MUTED, font=get_font(20, bold=True, mono=True))

    rows = [
        ("RFC 9116", PASS_BG, PASS_FG, "/.well-known/security.txt", "Contact, Expires, Policy & PGP key ready to host"),
        ("HSTS/CSP", PASS_BG, PASS_FG, "Strict-Transport-Security & CSP", "HSTS Preload, nosniff, X-Frame-Options & Referrer"),
        ("4 FORMATS", WARN_BG, WARN_FG, "Cloudflare, Vercel, Nginx, Netlify", "1-click copy-paste config for your exact stack"),
        ("LIVE TEST", PASS_BG, PASS_FG, "Verify Live Domain Free", "Run the 16-point DNS/Header scanner after deploy"),
    ]
    ry = cy + 106
    for tag, bg, fg, title, sub in rows:
        d.rounded_rectangle([cx + 40, ry, cx + cw - 40, ry + 114], radius=12, fill=PAPER, outline=LINE, width=1)
        draw_badge(d, cx + 64, ry + 20, tag, bg, fg)
        d.text((cx + 188, ry + 20), title, fill=INK, font=get_font(24, bold=True))
        d.text((cx + 64, ry + 64), sub, fill=MUTED, font=get_font(20))
        ry += 130

    d.rounded_rectangle([72, 1260, w - 72, 1412], radius=18, fill=INK)
    d.text((112, 1290), "Build Your security.txt & Headers", fill=SURFACE, font=get_font(34, bold=True))
    d.text((112, 1348), "sigbrief.louis-gilson.workers.dev/security-txt-generator", fill=(147, 197, 253), font=get_font(18, bold=True, mono=True))

    img.save(STORE / "pinterest-pin-4-security-txt.png", "PNG")


def generate_pin_5():
    w, h = 1000, 1500
    img = Image.new("RGB", (w, h), INK)
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, w, 18], fill=PASS_FG)

    icon = draw_icon(74).convert("RGB")
    img.paste(icon, (72, 72))
    d.text((166, 86), "SigBrief", fill=SURFACE, font=get_font(42, bold=True))

    d.text((72, 196), "FREE PRE-SOC 2 & PROCUREMENT TRACKER", fill=(134, 239, 172), font=get_font(22, bold=True, mono=True))
    d.text((72, 244), "24-Point Pre-SOC 2", fill=SURFACE, font=get_font(72, bold=True))
    d.text((72, 326), "Readiness Checklist", fill=SURFACE, font=get_font(72, bold=True))
    d.text((72, 408), "+ Markdown Gap Export", fill=(134, 239, 172), font=get_font(64, bold=True))

    cx, cy, cw, ch = 72, 540, 856, 656
    d.rounded_rectangle([cx, cy, cx + cw, cy + ch], radius=22, fill=PAPER)
    d.text((cx + 40, cy + 36), "6 SECURITY DOMAINS · 100% BROWSER-LOCAL", fill=ACCENT, font=get_font(20, bold=True, mono=True))

    rows = [
        ("01", "Identity, MFA & Offboarding", "SSO, hardware MFA & <24h access revocation"),
        ("02", "DNS, DMARC, SPF & CAA", "Block spoofing & pass BitSight domain scans"),
        ("03", "HSTS, CSP & security.txt", "Enterprise HTTP defense & disclosure paths"),
        ("04", "Encryption, GDPR & IR Plan", "Subprocessors, TLS 1.3 & 1-click Gap Report"),
    ]
    ry = cy + 106
    for num, title, sub in rows:
        d.rounded_rectangle([cx + 40, ry, cx + cw - 40, ry + 114], radius=12, fill=SURFACE, outline=LINE, width=1)
        d.text((cx + 64, ry + 20), num, fill=PASS_FG, font=get_font(28, bold=True, mono=True))
        d.text((cx + 128, ry + 18), title, fill=INK, font=get_font(25, bold=True))
        d.text((cx + 128, ry + 58), sub, fill=MUTED, font=get_font(20))
        ry += 128

    d.rounded_rectangle([72, 1260, w - 72, 1412], radius=18, fill=PASS_FG)
    d.text((112, 1290), "Open Free 24-Point Checklist", fill=SURFACE, font=get_font(36, bold=True))
    d.text((112, 1348), "sigbrief.louis-gilson.workers.dev/soc2-readiness-checklist", fill=SURFACE, font=get_font(18, bold=True, mono=True))

    img.save(STORE / "pinterest-pin-5-soc2-checklist.png", "PNG")


if __name__ == "__main__":
    generate_favicon()
    generate_og()
    generate_pin_1()
    generate_pin_2()
    generate_pin_3()
    generate_pin_4()
    generate_pin_5()
    print("Generated SigBrief favicon, OG image, and 5 Pinterest pins.")
