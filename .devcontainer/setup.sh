#!/usr/bin/env bash
set -e

echo "→ Dipendenze npm nel volume node_modules del container..."
sudo chown node:node /workspace/node_modules
npm ci

echo "→ Setup claude per utente node..."
sudo bash /workspace/.devcontainer/setup-claude-node.sh

echo "→ Abilitazione pnpm (versione fissata in package.json → packageManager)..."
sudo corepack enable pnpm

echo "→ Installazione skill grill-me..."
npx -y skills add mattpocock/skills --skill grill-me --agent claude-code -y

echo "→ Configurazione comando ghub (GitHub CLI)..."
GHUB_ALIAS="alias ghub='gh auth login'"
grep -qF "$GHUB_ALIAS" ~/.bashrc 2>/dev/null || echo "$GHUB_ALIAS" >> ~/.bashrc

echo ""
echo "✓ Setup completato!"

echo "  Configura GitHub CLI:     gh auth login"
echo "  Configura devkit:         devkit-install"
echo "  Run claude:               claude"
