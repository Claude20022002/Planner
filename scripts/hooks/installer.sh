#!/bin/sh
# Rôle : installe le crochet pre-commit de verifier-sensible dans le dossier des crochets de ce dépôt
# (core.hooksPath s'il est réglé, .git/hooks sinon), sans toucher aux autres crochets.
racine=$(git rev-parse --show-toplevel) || exit 1
dossier=$(git config core.hooksPath || echo "$(git rev-parse --git-common-dir)/hooks")
mkdir -p "$dossier"
if [ -f "$dossier/pre-commit" ] && ! grep -q verifier-sensible "$dossier/pre-commit"; then
  echo "Un autre crochet pre-commit existe déjà dans $dossier : l'ajouter à la main." >&2
  exit 1
fi
cp "$racine/scripts/hooks/pre-commit" "$dossier/pre-commit" && chmod +x "$dossier/pre-commit"
echo "Crochet pre-commit installé dans $dossier"
