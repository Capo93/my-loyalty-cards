#!/usr/bin/env bash
# Setup automatico: rende `claude` usabile dall'utente non-root `node` nel container.
# Basato su docs/claude-setup.md. Pensato per essere richiamato da /root/.bashrc
# ogni volta che si entra nel container come root: e' idempotente, quindi si puo'
# rieseguire senza rischi (skippa i passi gia' completi).

set -euo pipefail

CLAUDE_VERSIONS_DIR="/root/.local/share/claude/versions"
CLAUDE_LIB_DIR="/usr/local/lib/claude-code"
CLAUDE_BIN="$CLAUDE_LIB_DIR/claude"
NODE_HOME="/home/node"
WORKSPACE="/workspace"

log() { echo "[claude-setup] $*"; }

log "start"
# ===== wavelop-devkit =====  (FORGE: gh | glab)
FORGE=gh
DEVKIT_REPO="https://github.com/Wavelop/wavelop_agent-devkit.git"
DEVKIT_REF=""   # opzionale: branch o tag (es. v0.2.0)
(
  SUDO=""; [ "$(id -u)" -ne 0 ] && SUDO="sudo"
  apt_i() { $SUDO apt-get update -qq && $SUDO DEBIAN_FRONTEND=noninteractive apt-get install -y -qq "$@"; }
  for t in git python3 curl; do command -v $t >/dev/null || apt_i $t ca-certificates; done
  if ! command -v "$FORGE" >/dev/null; then
    if [ "$FORGE" = gh ]; then
      $SUDO mkdir -p -m 755 /etc/apt/keyrings
      curl -fsSL https://cli.github.com/packages/githubcli-archive-keyring.gpg | $SUDO tee /etc/apt/keyrings/githubcli.gpg >/dev/null
      echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/githubcli.gpg] https://cli.github.com/packages stable main" | $SUDO tee /etc/apt/sources.list.d/github-cli.list >/dev/null
      apt_i gh
    else
      v=$(curl -fsSL "https://gitlab.com/api/v4/projects/34675721/releases/permalink/latest" | python3 -c 'import sys,json;print(json.load(sys.stdin)["tag_name"].lstrip("v"))')
      curl -fsSL -o /tmp/glab.deb "https://gitlab.com/gitlab-org/cli/-/releases/v${v}/downloads/glab_${v}_linux_$(dpkg --print-architecture).deb" \
        && $SUDO dpkg -i /tmp/glab.deb && rm -f /tmp/glab.deb
    fi
  fi
  { printf '#!/usr/bin/env bash\nFORGE=%s\nDEVKIT_REPO=%s\nDEVKIT_REF=%s\n' "$FORGE" "$DEVKIT_REPO" "$DEVKIT_REF"; cat <<'EOS'
# devkit-install: da lanciare come utente normale (non root), dalla root del progetto, dopo il login al forge.
set -u
say() { echo "[devkit] $*"; }
export PATH="$HOME/.local/bin:$PATH"
CACHE="$HOME/.cache/wavelop-devkit"
SETUP="$CACHE/templates/devcontainer/devkit_setup.py"
if [ "${1:-}" = "--reconfigure" ]; then exec python3 "$SETUP" --reconfigure; fi
[ "$(id -u)" -eq 0 ] && { say "lancialo come utente normale, non root"; exit 1; }
"$FORGE" auth status >/dev/null 2>&1 || { say "prima autenticati: $FORGE auth login"; exit 1; }
[ "$FORGE" = gh ] && gh auth setup-git
command -v claude >/dev/null || curl -fsSL https://claude.ai/install.sh | bash
command -v claude >/dev/null || { say "claude non installato"; exit 1; }
src="$DEVKIT_REPO${DEVKIT_REF:+#$DEVKIT_REF}"
claude plugin marketplace list 2>/dev/null | grep -q wavelop || claude plugin marketplace add "$src" || exit 1
claude plugin list 2>/dev/null | grep -q wavelop-devkit || claude plugin install wavelop-devkit@wavelop --scope project || exit 1
rm -rf "$CACHE"
git clone -q --depth 1 ${DEVKIT_REF:+--branch "$DEVKIT_REF"} "$DEVKIT_REPO" "$CACHE" || exit 1
python3 "$SETUP"
say "fatto: committa .claude/settings.json, .claude/devkit.json e AGENTS.md"
EOS
  } | $SUDO tee /usr/local/bin/devkit-install >/dev/null
  printf '#!/usr/bin/env bash\nexec devkit-install --reconfigure\n' | $SUDO tee /usr/local/bin/devkit-reconfigure >/dev/null
  $SUDO chmod +x /usr/local/bin/devkit-install /usr/local/bin/devkit-reconfigure
) || echo "[devkit] WARN setup tool non completato"
# ===== fine wavelop-devkit =====

# --- 4. Permessi sulla cartella di lavoro ---
if [[ -d "$WORKSPACE" ]]; then
  current_owner="$(stat -c '%U' "$WORKSPACE" 2>/dev/null || echo '')"
  if [[ "$current_owner" != "node" ]]; then
    chown -R node:node "$WORKSPACE" 2>/dev/null || true
    log "ownership di $WORKSPACE impostata a node:node (eventuali file bind-mount read-only sono stati skippati)"
  fi
fi

log "setup completato. Uso: su - node -c 'cd $WORKSPACE && claude --dangerously-skip-permissions'"
