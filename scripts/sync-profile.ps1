# Mirror this checkout into a dsh profile's node_modules.
#
# Why a copy instead of a symlink/junction: a running dsh keeps the plugin
# directory open, so replacing it with a junction fails while the app is up.
# A mirror keeps the profile byte-identical to the checkout and works whether
# or not dsh is running (files are rewritten in place).
#
#   powershell -File scripts/sync-profile.ps1                 # desktop profile
#   powershell -File scripts/sync-profile.ps1 -Profile other
#
# After syncing, restart dsh: the hosted client bundle is read at boot.
param(
    [string]$Profile = "desktop"
)

$src = Split-Path -Parent $PSScriptRoot
$root = if ($env:DSH_HOME) { $env:DSH_HOME } else { Join-Path $env:USERPROFILE ".dsh" }
$dst = Join-Path $root "profiles\$Profile\node_modules\dsh-thinking-dial"

if (-not (Test-Path (Split-Path -Parent $dst))) {
    Write-Error "profile not found: $(Split-Path -Parent $dst)"
    exit 1
}

# Rebuild the inlined client first: lib/client.js is what dsh actually serves.
& node (Join-Path $src "scripts\build.mjs")
if ($LASTEXITCODE -ne 0) { Write-Error "build failed"; exit 1 }

robocopy $src $dst /MIR /XD .git node_modules /XF *.log /NFL /NDL /NJH /NJS
$code = $LASTEXITCODE
if ($code -ge 8) { Write-Error "robocopy failed with code $code"; exit $code }

Write-Host "synced -> $dst"
Write-Host "restart dsh to load the new bundle."