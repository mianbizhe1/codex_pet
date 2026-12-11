#!/usr/bin/env bash
# One-click multi-pet installer for Codex Desktop Pets (v2)
# Available pets: joker-bear (自嘲熊), mimi-bee (小蜜蜂蜜蜜), all
#
# Usage:
#   # Install Joker Bear (default):
#   curl -fsSL https://raw.githubusercontent.com/mianbizhe1/codex_pet/main/install.sh | bash
#
#   # Install 小蜜蜂蜜蜜 (Mimi Bee):
#   curl -fsSL https://raw.githubusercontent.com/mianbizhe1/codex_pet/main/install.sh | bash -s -- --pet mimi-bee
#
#   # Install ALL pets:
#   curl -fsSL https://raw.githubusercontent.com/mianbizhe1/codex_pet/main/install.sh | bash -s -- --pet all

set -euo pipefail

REPO_RAW_ROOT="https://raw.githubusercontent.com/mianbizhe1/codex_pet/main/pets"
PET_CHOICE="joker-bear"
CUSTOM_ID=""
CUSTOM_NAME=""
PETS_ROOT="${CODEX_PETS_DIR:-$HOME/.codex/pets}"
UNINSTALL=0

print_help() {
  cat <<'EOF'
Codex Desktop Pets (v2) — One-Click Installer

Available pets:
  joker-bear   Joker Bear (自嘲熊)
  mimi-bee     小蜜蜂蜜蜜 (Mimi Bee)
  all          Install both pets

Usage:
  curl -fsSL https://raw.githubusercontent.com/mianbizhe1/codex_pet/main/install.sh | bash
  curl -fsSL https://raw.githubusercontent.com/mianbizhe1/codex_pet/main/install.sh | bash -s -- --pet mimi-bee
  curl -fsSL https://raw.githubusercontent.com/mianbizhe1/codex_pet/main/install.sh | bash -s -- --pet all

Options:
  --pet <name>     Pet to install: joker-bear | mimi-bee | all (default: joker-bear)
  --id <pet-id>    Custom lowercase pet ID (single pet only; bypasses Codex Cloud Pet cache)
  --name <label>   Custom displayName in Codex Settings -> Pets (single pet only)
  --dir <path>     Target Codex pets root directory (default: ~/.codex/pets)
  --uninstall      Remove the selected pet directory
  -h, --help       Show help
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --pet)
      [[ $# -ge 2 ]] || { echo "Error: --pet requires a value" >&2; exit 1; }
      PET_CHOICE="$2"
      shift 2
      ;;
    --id)
      [[ $# -ge 2 ]] || { echo "Error: --id requires a value" >&2; exit 1; }
      CUSTOM_ID="$2"
      shift 2
      ;;
    --name)
      [[ $# -ge 2 ]] || { echo "Error: --name requires a value" >&2; exit 1; }
      CUSTOM_NAME="$2"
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

case "$PET_CHOICE" in
  joker-bear|mimi-bee|all) ;;
  *)
    echo "Error: Unknown --pet '$PET_CHOICE' (expected: joker-bear | mimi-bee | all)" >&2
    exit 1
    ;;
esac

if [[ "$PET_CHOICE" == "all" && ( -n "$CUSTOM_ID" || -n "$CUSTOM_NAME" ) ]]; then
  echo "Error: --id and --name cannot be combined with --pet all" >&2
  exit 1
fi

SCRIPT_DIR=""
if [[ -n "${BASH_SOURCE[0]:-}" && -f "${BASH_SOURCE[0]}" ]]; then
  SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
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

get_default_meta() {
  local key="$1"
  if [[ "$key" == "mimi-bee" ]]; then
    DEFAULT_DISPLAY_NAME="小蜜蜂蜜蜜 (Mimi Bee)"
    DEFAULT_DESC="Chubby crayon-style honey bee Mimi (小蜜蜂蜜蜜) with cloud collar, buzzing wings, burger munching, and glowing hearts."
  else
    DEFAULT_DISPLAY_NAME="Joker Bear (自嘲熊)"
    DEFAULT_DESC="Nagano Joke Bear (自嘲熊) with plush round head, sunglasses strut, crying puddle, and thumbs-up."
  fi
}

install_one_pet() {
  local pet_key="$1"
  local pet_id="${CUSTOM_ID:-$pet_key}"
  get_default_meta "$pet_key"
  local display_name="${CUSTOM_NAME:-$DEFAULT_DISPLAY_NAME}"

  if [[ ! "$pet_id" =~ ^[a-z0-9][a-z0-9-]*$ ]]; then
    echo "Error: --id must be lowercase alphanumeric with hyphens (got: '$pet_id')" >&2
    exit 1
  fi

  local target_dir="$PETS_ROOT/$pet_id"

  if [[ "$UNINSTALL" -eq 1 ]]; then
    if [[ -d "$target_dir" ]]; then
      rm -rf "$target_dir"
      echo "Removed pet from: $target_dir"
    else
      echo "Nothing to remove at: $target_dir"
    fi
    return 0
  fi

  echo "==> Installing $display_name (Codex Pet v2)..."
  echo "    Pet ID:     $pet_id"
  echo "    Target Dir: $target_dir"

  mkdir -p "$target_dir"

  local local_pet_dir="$SCRIPT_DIR/pets/$pet_key"
  local sprite_file="spritesheet.webp"
  if [[ "$pet_id" != "$pet_key" ]]; then
    sprite_file="spritesheet-${pet_id}.webp"
  fi

  if [[ -n "$SCRIPT_DIR" && -f "$local_pet_dir/spritesheet.webp" && -f "$local_pet_dir/pet.json" ]]; then
    echo "==> Using local pet assets from $local_pet_dir"
    cp "$local_pet_dir/spritesheet.webp" "$target_dir/$sprite_file"
    cp "$local_pet_dir/pet.json" "$target_dir/pet.json"
  else
    echo "==> Downloading $pet_key assets from GitHub (mianbizhe1/codex_pet)..."
    download_file "$REPO_RAW_ROOT/$pet_key/spritesheet.webp" "$target_dir/$sprite_file"
    download_file "$REPO_RAW_ROOT/$pet_key/pet.json" "$target_dir/pet.json"
  fi

  if [[ "$pet_id" != "$pet_key" || "$display_name" != "$DEFAULT_DISPLAY_NAME" ]]; then
    cat > "$target_dir/pet.json" <<EOF
{
  "id": "$pet_id",
  "displayName": "$display_name",
  "description": "$DEFAULT_DESC",
  "spriteVersionNumber": 2,
  "spritesheetPath": "$sprite_file"
}
EOF
  fi

  local header
  header="$(LC_ALL=C head -c 12 "$target_dir/$sprite_file" | LC_ALL=C tr -cd 'A-Za-z')"
  if [[ "$header" != *"RIFF"* || "$header" != *"WEBP"* ]]; then
    echo "Error: Downloaded spritesheet does not look like a valid WebP file." >&2
    exit 1
  fi

  if [[ ! -s "$target_dir/pet.json" ]]; then
    echo "Error: pet.json is missing or empty." >&2
    exit 1
  fi

  echo "✅ Installed $display_name!"
  echo "   - $target_dir/pet.json"
  echo "   - $target_dir/$sprite_file"
}

if [[ "$PET_CHOICE" == "all" ]]; then
  install_one_pet "joker-bear"
  echo ""
  install_one_pet "mimi-bee"
else
  install_one_pet "$PET_CHOICE"
fi

if [[ "$UNINSTALL" -eq 0 ]]; then
  echo ""
  echo "Next steps in Codex Desktop:"
  echo "  1. Open Codex -> Settings -> Pets (or type /pet)"
  echo "  2. Click Refresh (or restart Codex)"
  echo "  3. Pick your newly installed pet!"
fi
