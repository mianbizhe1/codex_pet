# One-click Windows PowerShell multi-pet installer for Codex Desktop Pets (v2)
# Available pets: joker-bear (自嘲熊), mimi-bee (小蜜蜂蜜蜜), all
#
# Usage:
#   # Install Joker Bear (default):
#   irm https://raw.githubusercontent.com/mianbizhe1/codex_pet/main/install.ps1 | iex
#
#   # Install 小蜜蜂蜜蜜 (Mimi Bee):
#   & ([scriptblock]::Create((irm https://raw.githubusercontent.com/mianbizhe1/codex_pet/main/install.ps1))) -Pet mimi-bee
#
#   # Install BOTH pets:
#   & ([scriptblock]::Create((irm https://raw.githubusercontent.com/mianbizhe1/codex_pet/main/install.ps1))) -Pet all

param(
  [ValidateSet("joker-bear", "mimi-bee", "all")]
  [string]$Pet = "joker-bear",
  [string]$PetId = "",
  [string]$DisplayName = "",
  [string]$PetsRoot = (Join-Path $env:USERPROFILE ".codex\pets"),
  [switch]$Uninstall
)

$ErrorActionPreference = "Stop"

$Catalog = @{
  "joker-bear" = @{
    displayName = "Joker Bear (自嘲熊)"
    description = "Nagano Joke Bear (自嘲熊) with plush round head, sunglasses strut, crying puddle, and thumbs-up."
  }
  "mimi-bee" = @{
    displayName = "小蜜蜂蜜蜜 (Mimi Bee)"
    description = "Chubby crayon-style honey bee Mimi (小蜜蜂蜜蜜) with cloud collar, buzzing wings, burger munching, and glowing hearts."
  }
}

$RepoRawRoot = "https://raw.githubusercontent.com/mianbizhe1/codex_pet/main/pets"

function Install-OnePet([string]$PetKey) {
  $Id = if ($PetId) { $PetId } else { $PetKey }
  if ($Id -notmatch '^[a-z0-9][a-z0-9-]*$') {
    throw "PetId must be lowercase alphanumeric with hyphens (got: '$Id')"
  }

  $TargetDir = Join-Path $PetsRoot $Id
  if ($Uninstall) {
    if (Test-Path $TargetDir) {
      Remove-Item -Recurse -Force $TargetDir
      Write-Host "Removed pet from: $TargetDir"
    } else {
      Write-Host "Nothing to remove at: $TargetDir"
    }
    return
  }

  $Meta = $Catalog[$PetKey]
  $Name = if ($DisplayName) { $DisplayName } else { $Meta.displayName }
  $SpriteFile = if ($Id -eq $PetKey) { "spritesheet.webp" } else { "spritesheet-$Id.webp" }

  Write-Host "==> Installing $Name (Codex Pet v2)..."
  Write-Host "    Pet ID:     $Id"
  Write-Host "    Target Dir: $TargetDir"

  New-Item -ItemType Directory -Force -Path $TargetDir | Out-Null

  $SpriteDest = Join-Path $TargetDir $SpriteFile
  $ManifestDest = Join-Path $TargetDir "pet.json"

  Invoke-WebRequest -Uri "$RepoRawRoot/$PetKey/spritesheet.webp" -OutFile $SpriteDest -UseBasicParsing

  $ManifestObj = [ordered]@{
    id                  = $Id
    displayName         = $Name
    description         = $Meta.description
    spriteVersionNumber = 2
    spritesheetPath     = $SpriteFile
  }
  $Utf8NoBom = New-Object System.Text.UTF8Encoding($false)
  [System.IO.File]::WriteAllText($ManifestDest, ($ManifestObj | ConvertTo-Json -Depth 4) + "`n", $Utf8NoBom)

  Write-Host "Installed $Name successfully!" -ForegroundColor Green
  Write-Host "  - $ManifestDest"
  Write-Host "  - $SpriteDest"
}

if ($Pet -eq "all") {
  Install-OnePet "joker-bear"
  Write-Host ""
  Install-OnePet "mimi-bee"
} else {
  Install-OnePet $Pet
}

if (-not $Uninstall) {
  Write-Host ""
  Write-Host "Next steps in Codex Desktop:"
  Write-Host "  1. Open Codex -> Settings -> Pets (or type /pet)"
  Write-Host "  2. Click Refresh (or restart Codex)"
  Write-Host "  3. Select your new pet!"
}
