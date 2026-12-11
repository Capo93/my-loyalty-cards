#!/usr/bin/env bash
set -e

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
echo ""
echo "  Avvia l'applicazione:     pnpm install && pnpm dev"
echo "  UI  → http://localhost:3000"
echo ""
echo "  Configura GitHub CLI:     ghub            (alias per gh auth login, poi: gh auth status)"
echo "  Avvia Claude Code:        claude"
echo "  Se 'claude' non c'è:      sudo bash .devcontainer/setup-claude-node.sh"
