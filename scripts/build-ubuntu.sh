#!/usr/bin/env bash
# Build EMURATION for Ubuntu / Debian
set -e

echo "=== EMURATION Build — Ubuntu/Debian ==="

# Install dependencies
echo "Installing dependencies..."
sudo apt-get update -qq
sudo apt-get install -y nodejs npm fuse libfuse2

# Install npm dependencies
npm ci

# Build
echo "Building..."
npm run build

# Create .deb
echo "Packaging .deb..."
npm run build:deb

echo ""
echo "Build complete! Output:"
ls -lh release/*.deb 2>/dev/null || echo "deb not found — check release/ directory"
