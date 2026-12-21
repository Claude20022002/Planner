# Session du 2026-12-20 · QUA-18 · `doc/qua-18-cahier-des-charges`

| | |
|---|---|
| Fait par | Claude (session de rédaction, VS Code), rouverte par le chef le 20 déc. (proposition 2 du coordinateur) |
| Chantier | QUA |
| Dossier de travail | `..\travaux-planner\qua-18-cahier` |
| Dernier commit | voir `git log -1` de la branche (la fiche est commitée avec le dernier lot) |

## Objectif de la session

Révision 1.1 du cahier des charges : les résultats d'E6b (verdict du coordinateur du 20 déc., 16 h 26), et l'annexe des routes de l'API, toutes deux prévues par le plan (§ 9 et écart 4). Fiche de session précédente : [2026-12-19](2026-12-19-doc-qua-18-cahier-des-charges.md).

## Plan

[qua-18-cahier-des-charges.md](../conception/qualite/qua-18-cahier-des-charges.md), visé le 19 déc. ; section « Révision 1.1 (20 déc.) » ajoutée et commitée seule (`0a38f2d8`), avec les réponses du chef (questions 9 et 10) et les écarts 5 à 7.

## Fait

- Branche remise sur `origin/main` (`de18c364`) avant tout commit : elle n'était pas poussée, aucun conflit.
- **Partie 9** : E6a et E6b réécrites. Grille (120 instances, 720 calculs, 360 paires), conditions, tableau des sept critères gelés avec seuil, noyau, Timefold et provenance ; explication du PAR10 et des 132 « invalides » de Timefold ; portée (cas synthétiques), contre-mesure demandée par le chef et bascule laissée à sa décision. E6b n'entre **pas** dans le tableau par taille d'école (taille des scénarios non écrite sur `main`). Hypothèse de travail et « ce qui reste à mesurer » mis à jour.
- **Parties 12, 13, 14** : risques R7, R8 (probabilité ramenée à « moyenne depuis E6b »), R14 ; recette du moteur ; glossaire (PAR10, E6b).
- **Annexe D** : `routes-api.mjs` produit `routes-api.md` (préfixe, nombre de routes, routes par verbe, rôle et fichier) depuis `backend/routes/`. 614 routes montées, 71 fichiers sur 72 (l'historique des affectations est désactivé). `generer.ps1` le lance ; `verifier.mjs` contrôle aussi les deux tableaux produits.
- **Gabarit** : dans un tableau, tout code en ligne est sécable (`cdc.lua`).
- Tableau des révisions : version courante 1.1, la 1.0 n'est pas publiée.
- **Révision 1.2 (20 déc. au soir, demande du chef)** : partie 9, section « Machine de mesure (banc) », marquée « décidé » (chef, 20 déc., 22 h 54) ; provenance « décidé » ajoutée au tableau des provenances ; ligne 1.2 au tableau des révisions (la 1.1 n'est plus publiée) ; section « Révision 1.2 » au plan (question 11).
- Ligne QUA-18 du module QUA ; nom d'école retiré d'une ligne du plan (réponse 8).
- **Relecture de l'agent de Cursor (21 déc., « à corriger », transmise par le coordinateur)** : point 1 déjà fait (glossaire) ; MOT-02 limitée à la version après #182, dans la série et dans le dimensionnement ; 96 fichiers de migration numérotés (dernier 0124), numéro réservé lu dans le `suivi.md` du coordinateur ; durées d'E6c et de CX-33 en « calculé (estimation du coordinateur) » ; « 16 à 32 Go » sans règle de calcul ; six provenances dans le `README.md` ; critère de « terminé » de QUA-18 au module ; écarts 8 à 11 au plan. Puis fusion d'`origin/main` dans la branche.

## Vérifié

- `verifier.mjs` : 18 fichiers contrôlés, aucun écart (dont la somme mémoire 4 224 Mio).
- `generer.ps1` de bout en bout pour la 1.1, puis régénéré le 21 déc. pour la 1.2 après la fusion de `origin/main` : `build\cahier-des-charges-V1.2.pdf`, 49 pages, environ 2 Mo. Pages relues à l'image : tableau d'E6b, annexe D, annexes A et B (codes dans les tableaux), machine de mesure et dimensionnement (p. 32), série MOT-02 (p. 29).
- 21 déc., après la fusion de `origin/main` (#574, #575) : `scripts/verifier-neutre.mjs`, `scripts/verifier-sensible.mjs` (5 053 fichiers suivis) et `verifier.mjs` passent.
- Total des routes recompté par `grep`, indépendamment du script : 614.
- Chaque chiffre d'E6b recoupé avec la ligne du 20 déc., 16 h 26, de `decisions.md` (branche de coordination) et le protocole `e2a37cba`. Le pic de 211,5 Mio est écrit « au plus » pour le noyau, car le verdict ne dit pas de quel moteur il est.
- Aucune adresse IP dans ce qu'ajoute la branche (recherche à la main sur le diff) ; le contrôle de secrets du dépôt a passé à chaque commit.
- **Non fait** : impression en niveaux de gris (EP-18 C), relecture par un tiers.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 9 | Numéro de la révision avec E6b | 1.1, seule publiée (marque `doc-cdc-V1.1`) | tranchée, chef, 20 déc. |
| 10 | Forme de la table des routes | résumé par préfixe, produit par script | tranchée, chef, 20 déc. |
| 11 | Numéro de la révision avec la machine de mesure | 1.2, seule publiée (marque `doc-cdc-V1.2`) | tranchée, chef, 20 déc. au soir |

## État laissé

- État de la fonction, pour `suivi.md` : QUA-18 → **V1.2 écrite** (E6b, annexe des routes, machine de mesure du solveur), relecture du coordinateur à faire.
- Chantier QUA : QUA-13, QUA-15 restent.

## À savoir pour le coordinateur

1. **Sources hors de `main`** : le verdict d'E6b est dans `decisions.md` de la branche de coordination, et le protocole sur `etude/mot-14-e6`. Le cahier les cite en texte, sans lien (les liens du cahier visent `main`).
2. **Taille des scénarios S3 et S5** : si le banc l'écrit un jour sur `main`, E6b pourra entrer dans le tableau de dimensionnement par taille.
3. **Le chiffre de 602 routes** donné au chef dans la question 10 venait d'un comptage à la main ; le bon est 614 (écart 7 du plan).
4. `etat-modules.md` est produit d'après le `suivi.md` de `main` : il retarde sur la branche de coordination tant qu'elle n'est pas fusionnée.
5. **E6c et CX-33** sont définis au glossaire (demande du chef du 20 déc. au soir), d'après les fiches de mission CX-32 et CX-33 et `decisions.md` de la branche de coordination (17 h 30 et 18 h 32) ; aucun nom d'école, aucune donnée du cas réel.

## Reste à faire, dans l'ordre

1. Relecture du coordinateur (périmètre, chiffres d'E6b, annexe D).
2. Le chef pousse, ouvre la PR, pose la marque `doc-cdc-V1.2` après la fusion et joint le PDF à la version.
3. Révisions suivantes : contre-mesure d'E6 (graines 301 à 303, ITC-2007), essai de charge quand son plan existera, consommation réelle des conteneurs.

## Commandes pour le chef de projet

```powershell
git -C "C:\Users\clusa\Desktop\Github Project\travaux-planner\qua-18-cahier" push -u origin doc/qua-18-cahier-des-charges
gh pr create --repo Claude20022002/Planner --base main --head doc/qua-18-cahier-des-charges --title "QUA-18 : cahier des charges d'ingénieur (V1.2)" --fill
# Produire le PDF (Docker, Node et MiKTeX requis) :
powershell -File "C:\Users\clusa\Desktop\Github Project\travaux-planner\qua-18-cahier\docs\cahier-des-charges\generer.ps1"
```

## Prompt de reprise

```text
Tu reprends QUA-18 (cahier des charges d'ingénieur) du chantier QUA, sur la branche doc/qua-18-cahier-des-charges,
dans le dossier ..\travaux-planner\qua-18-cahier.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
le plan docs/conception/qualite/qua-18-cahier-des-charges.md (dont « Révision 1.1 » et « Révision 1.2 »), docs/cahier-des-charges/README.md
et la fiche docs/sessions/2026-12-20-doc-qua-18-cahier-des-charges.md.
Fait : V1.2 (14 parties, annexes A à D, E6b et machine de mesure en partie 9, routes de l'API produites par routes-api.mjs, chaîne de génération).
Reste : corriger après la relecture du coordinateur ; révisions suivantes avec la contre-mesure d'E6, l'essai de charge, la consommation réelle des conteneurs.
Règles : dépôt public (aucune IP, aucun nom d'école, rien de donnees-terrain) ; tout chiffre avec sa provenance ;
node docs/cahier-des-charges/verifier.mjs avant chaque génération ; suivi.md non modifié ; jamais de git push ; aucun co-auteur dans les commits.
```
