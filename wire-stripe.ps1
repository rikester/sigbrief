param(
    [Parameter(Mandatory = $true)]
    [string]$CheckoutUrl,
    [string]$StripeRestrictedKey = ""
)

$ErrorActionPreference = "Stop"

if ($CheckoutUrl -notmatch '^https://buy\.stripe\.com/|^https://checkout\.stripe\.com/|^https://.+\.lemonsqueezy\.com/|^https://whop\.com/') {
    Write-Error "CheckoutUrl must be a valid Stripe, Lemon Squeezy, or Whop checkout URL."
    exit 1
}

$targets = @(
    "web/dist/index.html",
    "web/dist/questionnaire.html",
    "web/dist/dmarc-security-check.html"
)

foreach ($rel in $targets) {
    $full = Join-Path $PSScriptRoot $rel
    if (-not (Test-Path $full)) { continue }
    $content = Get-Content -Raw -Path $full
    $updated = $content -replace 'data-stripe-cta="pro"[\s\S]*?href="[^"]+"', ('data-stripe-cta="pro" href="' + $CheckoutUrl + '"')
    Set-Content -Path $full -Value $updated -NoNewline
    Write-Output "Wired checkout URL into $rel"
}

if ($StripeRestrictedKey) {
    $StripeRestrictedKey | npx --yes wrangler secret put STRIPE_SECRET_KEY | Out-Null
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
    Write-Output "Configured STRIPE_SECRET_KEY on Cloudflare Worker for instant /claim?session_id={CHECKOUT_SESSION_ID} key delivery."
}

npm test
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
npx --yes wrangler deploy
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
Write-Output "Done! Stripe checkout link is live on https://sigbrief.louis-gilson.workers.dev"
