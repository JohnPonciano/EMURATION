#!/usr/bin/env bash
# Build EMURATION for Steam Deck (SteamOS / Arch base)
# Run inside Desktop Mode
set -e

echo "=== EMURATION Build — Steam Deck ==="
echo "Running in: $(uname -a)"

# On Steam Deck, /usr may be read-only. Use ~/.local prefix.
export npm_config_prefix="$HOME/.local"
export PATH="$HOME/.local/bin:$PATH"

# Check Node.js
if ! command -v node &>/dev/null; then
  echo "Node.js not found. Install via:"
  echo "  curl -fsSL https://fnm.vercel.app/install | bash"
  echo "  fnm install 20"
  exit 1
fi

echo "Node: $(node --version)"
echo "npm: $(npm --version)"

# Install npm dependencies
npm ci

# Build
echo "Building..."
npm run build

# Package AppImage (Steam Deck needs AppImage for portability)
echo "Creating AppImage..."
npx electron-builder --linux AppImage \
  --config.appImage.synopsis="Game & Emulation Frontend" \
  --config.linux.executableName="emuration"

echo ""
echo "Build complete!"
echo ""
echo "To install on Steam Deck:"
echo "  chmod +x release/Emuration-*.AppImage"
echo "  ./release/Emuration-*.AppImage"
echo ""
echo "To add to Steam:"
echo "  Games > Add Non-Steam Game > browse to AppImage"
