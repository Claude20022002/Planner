> Fiche de mission, tenue par le coordinateur. Agent : agent de Cursor, après le correctif B2 de VSC-08. Dossier : `..\travaux-planner\sta-05-plan`. État : **à remettre** (après la mission en cours de l'agent). Inscrite le 18 déc.

# STA-05 · « Mon stage » : déclaration, suivi avec l'encadrant, dépôt du rapport et du livrable (plan court, au chef)

Le chef (18 déc.) : « pour les stages, tout se passe dans **Mon stage** : suivi avec l'encadrant, déclaration de stage, dépôt du rapport et du livrable pptx ». Aujourd'hui, le dépôt du rapport de stage n'existe nulle part. **Plan seul, aucun code** : il contient des choix de produit (et sans doute une migration), le chef le vise.

## Où

Dossier `sta-05-plan`, branche `doc/sta-05-mon-stage`, partie de `origin/main`. Le plan : à côté des plans STA existants (cherche `docs/conception/` pour STA-02), d'après `docs/plan/modeles/conception.md`.

## Ce qui existe (à lire avant d'écrire)

- **STA-02** : conventions et tuteur (lot 1, #400, migration 0105) ; présences et jalons (lot 2 conçu, #409, migration 0106) ; plan et module `docs/plan/modules/STA-stages-alternance.md`.
- **Mobile** : `stage/moi/` (convention : brouillon, déposer, supprimer), `stage/index`, offres, anciens, partager — sur `origin/feat/mob-ab-c` (`git show`).
- **VSC-15b** (livrables d'équipes, migration 0118, `origin/feat/vsc-15b-livrables-equipes`, pas encore fusionnée) : dépôt de fichier ou de lien, reprise après coupure, remise papier attestée, jalons et échéances. **Réutilise ce mécanisme** plutôt que d'en écrire un second.
- **Types de fichier** : le pptx n'est permis nulle part aujourd'hui (`shared/documents.js`). Le plan fixe le type, la taille maximale (un pptx pèse vite plusieurs dizaines de Mio), le stockage et la reprise.

## Ce que le plan établit

1. **« Mon stage », un seul espace**, sur le site et dans l'app : la déclaration (ce qu'est la convention de STA-02, ou ce qui s'y ajoute), le suivi avec l'encadrant (jalons, échanges, présences), le dépôt du rapport et du livrable.
2. **Qui voit et fait quoi** : l'étudiant, l'encadrant de l'école, le tuteur en entreprise, la scolarité ; à partir de quand le dépôt est fermé ; ce qui se garde et combien de temps.
3. **Les données** : ce qui manque au modèle, colonne par colonne ; toute migration remonte au chef (numéro réservé par le coordinateur).
4. **Le découpage en lots** (serveur, site, mobile), fichiers par lot, sans écrire dans les fichiers d'une autre branche ouverte.
5. **EP-18** (connexion lente : un gros pptx), sécurité, tests, risques, et **les questions au chef**, numérotées, chacune avec sa proposition.

## Rendre

Fichiers permis : ce plan, et ta fiche `docs/sessions/2026-12-18-doc-sta-05-mon-stage.md`. Commits sur la branche, sans push, sans co-auteur. Rapport dans `sortie/`.

Modèle : le plus fort, effort élevé (choix de produit, données d'étudiants).
