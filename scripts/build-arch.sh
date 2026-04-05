#!/usr/bin/env bash
# Build EMURATION for Arch Linux / SteamOS (Holo/Arch base)
set -e

echo "=== EMURATION Build — Arch Linux ==="

# Install dependencies
echo "Installing dependencies..."
sudo pacman -S --needed --noconfirm nodejs npm electron fuse2

# Install npm dependencies
npm ci

# Build
echo "Building..."
npm run build

# Create AppImage
echo "Packaging AppImage..."
npm run build:appimage

echo ""
echo "Build complete! Output:"
ls -lh release/*.AppImage 2>/dev/null || echo "AppImage not found — check release/ directory"
