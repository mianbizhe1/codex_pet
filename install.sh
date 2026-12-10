#!/usr/bin/env bash
# One-click installer for Joker Bear (自嘲熊) — Codex Desktop Pet (v2)
#
# Usage:
#   curl -fsSL https://raw.githubusercontent.com/mianbizhe1/codex_pet/main/install.sh | bash
#
# Options:
#   --id <pet-id>       Install under a custom pet ID (useful to bypass Codex Cloud Pet cache on updates)
#   --dir <path>        Override target Codex pets directory (default: $HOME/.codex/pets)
#   --uninstall         Remove the installed pet folder
#   -h, --help          Show this help message

set -euo pipefail

REPO_RAW_BASE="https://raw.githubusercontent.com/mianbizhe1/codex_pet/main/pets/joker-bear"
DEFAULT_PET_ID="joker-bear"
PET_ID="$DEFAULT_PET_ID"
DISPLAY_NAME="Joker Bear (自嘲熊)"
PETS_ROOT="${CODEX_PETS_DIR:-$HOME/.codex/pets}"
UNINSTALL=0

print_help() {
  cat <<'EOF'
Joker Bear (自嘲熊) — Codex Desktop Pet One-Click Installer

Usage:
  curl -fsSL https://raw.githubusercontent.com/mianbizhe1/codex_pet/main/install.sh | bash
  bash install.sh [options]

Options:
  --id <pet-id>    Custom lowercase pet ID (default: joker-bear)
                   Tip: Pass a new ID (e.g. --id joker-bear-v2) when upgrading an
                   already-synced Cloud Pet in Codex Desktop.
  --dir <path>     Target Codex pets root directory (default: ~/.codex/pets)
  --uninstall      Remove the installed pet directory
  -h, --help       Show help
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --id)
      [[ $# -ge 2 ]] || { echo "Error: --id requires a value" >&2; exit 1; }
      PET_ID="$2"
      shift 2
      ;;
    --name)
      [[ $# -ge 2 ]] || { echo "Error: --name requires a value" >&2; exit 1; }
      DISPLAY_NAME="$2"
      shift 2
      ;;
    --dir)
      [[ $# -ge 2 ]] || { echo "Error: --dir requires a value" >&2; exit 1; }
      PETS_ROOT="$2"
      shift 2
      ;;
    --uninstall)
      UNINSTALL=1
      shift
      ;;
    -h|--help)
      print_help
      exit 0
      ;;
    *)
      echo "Unknown option: $1" >&2
      print_help >&2
      exit 1
      ;;
  esac
done

# Validate pet ID format (lowercase letters, digits, hyphens)
if [[ ! "$PET_ID" =~ ^[a-z0-9][a-z0-9-]*$ ]]; then
  echo "Error: --id must be lowercase alphanumeric with hyphens (got: '$PET_ID')" >&2
  exit 1
fi

TARGET_DIR="$PETS_ROOT/$PET_ID"

if [[ "$UNINSTALL" -eq 1 ]]; then
  if [[ -d "$TARGET_DIR" ]]; then
    rm -rf "$TARGET_DIR"
    echo "Removed Joker Bear pet from: $TARGET_DIR"
  else
    echo "Nothing to remove at: $TARGET_DIR"
  fi
  exit 0
fi

echo "==> Installing Joker Bear (自嘲熊) Codex Pet (v2)..."
echo "    Pet ID:     $PET_ID"
echo "    Target Dir: $TARGET_DIR"

mkdir -p "$TARGET_DIR"

# Detect whether running from a local git clone or piped via curl
SCRIPT_DIR=""
if [[ -n "${BASH_SOURCE[0]:-}" && -f "${BASH_SOURCE[0]}" ]]; then
  SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
fi

LOCAL_PET_DIR="$SCRIPT_DIR/pets/joker-bear"
SPRITE_FILENAME="spritesheet.webp"
if [[ "$PET_ID" != "$DEFAULT_PET_ID" ]]; then
  SPRITE_FILENAME="spritesheet-${PET_ID}.webp"
fi

download_file() {
  local url="$1"
  local dest="$2"
  if command -v curl >/dev/null 2>&1; then
    curl -fsSL "$url" -o "$dest"
  elif command -v wget >/dev/null 2>&1; then
    wget -qO "$dest" "$url"
  else
    echo "Error: Neither curl nor wget is installed." >&2
    exit 1
  fi
}

if [[ -n "$SCRIPT_DIR" && -f "$LOCAL_PET_DIR/spritesheet.webp" && -f "$LOCAL_PET_DIR/pet.json" ]]; then
  echo "==> Using local pet assets from $LOCAL_PET_DIR"
  cp "$LOCAL_PET_DIR/spritesheet.webp" "$TARGET_DIR/$SPRITE_FILENAME"
  cp "$LOCAL_PET_DIR/pet.json" "$TARGET_DIR/pet.json"
else
  echo "==> Downloading pet assets from GitHub (mianbizhe1/codex_pet)..."
  download_file "$REPO_RAW_BASE/spritesheet.webp" "$TARGET_DIR/$SPRITE_FILENAME"
  download_file "$REPO_RAW_BASE/pet.json" "$TARGET_DIR/pet.json"
fi

# Update pet.json if a custom --id or --name was requested
if [[ "$PET_ID" != "$DEFAULT_PET_ID" || "$DISPLAY_NAME" != "Joker Bear (自嘲熊)" ]]; then
  cat > "$TARGET_DIR/pet.json" <<EOF
{
  "id": "$PET_ID",
  "displayName": "$DISPLAY_NAME",
  "description": "Nagano Joke Bear (自嘲熊) with plush round head, sunglasses strut, crying puddle, and thumbs-up.",
  "spriteVersionNumber": 2,
  "spritesheetPath": "$SPRITE_FILENAME"
}
EOF
fi

# Verify downloaded WebP header (RIFF....WEBP) and non-empty JSON
HEADER="$(LC_ALL=C head -c 12 "$TARGET_DIR/$SPRITE_FILENAME" | LC_ALL=C tr -cd 'A-Za-z')"
if [[ "$HEADER" != *"RIFF"* || "$HEADER" != *"WEBP"* ]]; then
  echo "Error: Downloaded spritesheet does not look like a valid WebP file." >&2
  exit 1
fi

if [[ ! -s "$TARGET_DIR/pet.json" ]]; then
  echo "Error: pet.json is missing or empty." >&2
  exit 1
fi

echo ""
echo "✅ Installed Joker Bear successfully!"
echo "   Files:"
echo "   - $TARGET_DIR/pet.json"
echo "   - $TARGET_DIR/$SPRITE_FILENAME"
echo ""
echo "Next steps in Codex Desktop:"
echo "  1. Open Codex -> Settings -> Pets (or type /pet)"
echo "  2. Click Refresh (or restart Codex)"
echo "  3. Select \"Joker Bear (自嘲熊)\""
echo ""
echo "Tip: If you previously installed an older version with the same ID and Codex"
echo "     still shows the cached cloud pet, re-run with a new ID:"
echo "     curl -fsSL https://raw.githubusercontent.com/mianbizhe1/codex_pet/main/install.sh | bash -s -- --id joker-bear-v2"
