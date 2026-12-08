# One-click Windows PowerShell installer for Joker Bear (自嘲熊) — Codex Desktop Pet (v2)
#
# Usage:
#   irm https://raw.githubusercontent.com/mianbizhe1/codex_pet/main/install.ps1 | iex
#
# Custom ID (to bypass Codex Cloud Pet cache on upgrades):
#   & ([scriptblock]::Create((irm https://raw.githubusercontent.com/mianbizhe1/codex_pet/main/install.ps1))) -PetId joker-bear-v2

param(
  [string]$PetId = "joker-bear",
  [string]$PetsRoot = (Join-Path $env:USERPROFILE ".codex\pets"),
  [switch]$Uninstall
)

$ErrorActionPreference = "Stop"

if ($PetId -notmatch '^[a-z0-9][a-z0-9-]*$') {
  throw "PetId must be lowercase alphanumeric with hyphens (got: '$PetId')"
}

$RepoRawBase = "https://raw.githubusercontent.com/mianbizhe1/codex_pet/main/pets/joker-bear"
$TargetDir = Join-Path $PetsRoot $PetId

if ($Uninstall) {
  if (Test-Path $TargetDir) {
    Remove-Item -Recurse -Force $TargetDir
    Write-Host "Removed Joker Bear pet from: $TargetDir"
  } else {
    Write-Host "Nothing to remove at: $TargetDir"
  }
  exit 0
}

Write-Host "==> Installing Joker Bear (自嘲熊) Codex Pet (v2)..."
Write-Host "    Pet ID:     $PetId"
Write-Host "    Target Dir: $TargetDir"

New-Item -ItemType Directory -Force -Path $TargetDir | Out-Null

$SpriteFile = if ($PetId -eq "joker-bear") { "spritesheet.webp" } else { "spritesheet-$PetId.webp" }
$SpriteDest = Join-Path $TargetDir $SpriteFile
$ManifestDest = Join-Path $TargetDir "pet.json"

Invoke-WebRequest -Uri "$RepoRawBase/spritesheet.webp" -OutFile $SpriteDest -UseBasicParsing

$ManifestObj = [ordered]@{
  id                  = $PetId
  displayName         = "Joker Bear (自嘲熊)"
  description         = "Nagano Joke Bear (自嘲熊) with plush round head, sunglasses strut, crying puddle, and thumbs-up."
  spriteVersionNumber = 2
  spritesheetPath     = $SpriteFile
}
$Utf8NoBom = New-Object System.Text.UTF8Encoding($false)
[System.IO.File]::WriteAllText($ManifestDest, ($ManifestObj | ConvertTo-Json -Depth 4) + "`n", $Utf8NoBom)

Write-Host ""
Write-Host "Installed Joker Bear successfully!" -ForegroundColor Green
Write-Host "  - $ManifestDest"
Write-Host "  - $SpriteDest"
Write-Host ""
Write-Host "Next steps in Codex Desktop:"
Write-Host "  1. Open Codex -> Settings -> Pets (or type /pet)"
Write-Host "  2. Click Refresh (or restart Codex)"
Write-Host "  3. Select `"Joker Bear (自嘲熊)`""
