#!/usr/bin/env bash

set -euo pipefail

usage() {
  cat <<'EOF'
Usage:
  scripts/png_to_svg.sh [input_dir] [output_dir]

Defaults:
  input_dir  = src/assets/img/icons
  output_dir = src/assets/img/icons

Environment overrides:
  THRESHOLD=70      # 0-100, higher = stricter black/white separation
  TURD_SIZE=2       # Potrace despeckle threshold
  ALPHAMAX=1.0      # Potrace corner smoothness (0-1.333)

Requirements:
  - ImageMagick (`magick`)
  - Potrace (`potrace`)

Example:
  scripts/png_to_svg.sh src/assets/img/icons src/assets/img/icons
EOF
}

if [[ "${1:-}" == "-h" || "${1:-}" == "--help" ]]; then
  usage
  exit 0
fi

INPUT_DIR="${1:-src/assets/img/icons}"
OUTPUT_DIR="${2:-src/assets/img/icons}"
THRESHOLD="${THRESHOLD:-70}"
TURD_SIZE="${TURD_SIZE:-2}"
ALPHAMAX="${ALPHAMAX:-1.0}"

if ! command -v magick >/dev/null 2>&1; then
  echo "Error: ImageMagick not found. Install with: brew install imagemagick" >&2
  exit 1
fi

if ! command -v potrace >/dev/null 2>&1; then
  echo "Error: Potrace not found. Install with: brew install potrace" >&2
  exit 1
fi

if [[ ! -d "$INPUT_DIR" ]]; then
  echo "Error: input directory not found: $INPUT_DIR" >&2
  exit 1
fi

mkdir -p "$OUTPUT_DIR"

tmp_dir="$(mktemp -d)"
cleanup() {
  rm -rf "$tmp_dir"
}
trap cleanup EXIT

converted=0
skipped=0

while IFS= read -r -d '' png; do
  base_name="$(basename "${png%.*}")"
  pbm_path="$tmp_dir/$base_name.pbm"
  svg_path="$OUTPUT_DIR/$base_name.svg"

  if [[ -f "$svg_path" ]]; then
    skipped=$((skipped + 1))
    echo "skip  $base_name.svg (already exists)"
    continue
  fi

  magick "$png" -alpha on -background white -flatten -colorspace Gray -threshold "${THRESHOLD}%" "$pbm_path"
  potrace "$pbm_path" -s -o "$svg_path" -t "$TURD_SIZE" -a "$ALPHAMAX"

  converted=$((converted + 1))
  echo "ok    $base_name.svg"
done < <(find "$INPUT_DIR" -type f \( -name '*.png' -o -name '*.PNG' \) -print0)

echo
echo "Done. Converted: $converted | Skipped: $skipped"
