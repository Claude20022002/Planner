# Session du 9 décembre 2026 : plan de DOC-03, demandes de documents et leur suivi

- **Branche** : `doc/doc-03-demandes` (dossier `..\travaux-planner\doc-03-demandes`, depuis `origin/main` `cdbc7b3c`)
- **Agent** : Claude (session principale de la version C du mobile, qui a ouvert ce plan à la demande du chef)
- **Fonction** : DOC-03, demandes de documents (attestation, relevé, certificat) et suivi de leur traitement

## Fait

1. **Plan de conception** : `docs/conception/documents/doc-03-demandes.md` (`c71e9461`).
   - Six états (`envoyee`, `en_cours`, `bloquee`, `prete`, `refusee`, `retiree`), avec une frise des étapes.
   - Deux tables (`DemandesDocuments`, `EtapesDemandesDocuments`) et une colonne `delai_jours` sur `ModelesDocuments`. Seulement de l'ajout.
   - Routes `/api/demandes-documents`. La délivrance passe par le service de DOC-01.
   - Trois lots : 1 serveur, 2 application mobile, 3 site.
2. **Validé par le chef** le 9 décembre (« oui pour tout ») : les douze propositions du § 3 (`9c52737b`, `83325057`).
   - Traitement par l'administration seule (`exigerAdmin`).
   - Une demande ouverte par modèle, 5 au plus.
   - Blocage à la main, avec un motif choisi dans une liste, sans montant.
   - Guichet : l'administration crée la demande pour un étudiant sans appareil.
   - Aucun courriel. Les parents sont hors périmètre.
3. **Migration 0113** : libre sur `main` et sur toutes les branches distantes au 9 déc. (0110 réservé à EDT-02b ; 0111 et 0112 prises par ADM-01).

## Contrôles

- Aucun code dans cette session : seulement le plan.

## État de la fonction

- Plan validé, commité seul. **Aucun code écrit.**
- **Au coordinateur** : inscrire 0113 pour DOC-03 dans le tableau des migrations de `suivi.md`, sur la branche de coordination.
- Prochaine étape : le lot 1, serveur, sur une branche `feat/doc-03-demandes` créée depuis ce plan.

## Commandes pour le chef

```powershell
git -C "..\travaux-planner\doc-03-demandes" push
gh pr create --base main --head doc/doc-03-demandes --title "DOC-03 : plan des demandes de documents (validé, migration 0113)"
```

## Prompt de reprise

> Tu reprends DOC-03, les demandes de documents. Lis AGENTS.md, CLAUDE.md, `docs/conception/documents/doc-03-demandes.md` (validé par le chef le 9 déc., migration 0113) et `docs/sessions/2026-12-09-doc-doc-03-demandes.md`. Crée la branche `feat/doc-03-demandes` depuis `doc/doc-03-demandes`, dans le dossier `..\travaux-planner\doc-03-demandes`. Fais le **lot 1, serveur**, en suivant le § 9 du plan : `backend/migrations/0113-demandes-documents.js` (prendre le style de `0111-placements-examen.js`), les modèles `DemandeDocument` et `EtapeDemandeDocument`, `ETATS_DEMANDE`, `MOTIFS_BLOCAGE` et `transitionPermise` dans `shared/documents.js`, le service `backend/services/documents/demandes.js` (s'appuyer sur `exigerAdmin` et `documentIntrouvable` de `services/documents/commun.js`, et sur la délivrance de DOC-01), les routes `backend/routes/demandeDocumentRoutes.js` montées sur `/api/demandes-documents`, les tests du § 8, et `docs/api/documents.md`. Ne pousse pas. Termine par la fiche de session et les commandes pour le chef.
