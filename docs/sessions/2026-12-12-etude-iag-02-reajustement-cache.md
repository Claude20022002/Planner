# Session du 2026-12-12 · IAG-02 : réajustement, cache, consignes du studio (lot 1) · `etude/iag-02-reajustement-cache`

| | |
|---|---|
| Fait par | la session Claude Code de RLufwa (Claude Sonnet 5.5) |
| Chantier | IAG-02, conception seule ; enjeu de sécurité et de données : le chef seul valide |
| Dossier de travail | `..\travaux-planner\iag-02-reajustement-cache` |
| Dernier commit | `a0de7e11` (plan) ; la fiche suit dans le commit suivant |

## Objectif de la session

Lot 1 de la mission [iag-02-edt-09-planification-assistee](../plan/missions/iag-02-edt-09-planification-assistee.md) : compléter le plan d'IAG-02 d'après les consignes du chef des 9 et 12 déc. (réajustement automatique, cache, consignes du studio, plusieurs emplois du temps, assistant en membre de la planification). Aucun code.

## Plan

[`docs/conception/ia/iag-02-assistant-planification.md`](../conception/ia/iag-02-assistant-planification.md), depuis `origin/main` (`4be59141`, #467 fusionnée). Ligne d'IAG-02 mise à jour dans `docs/plan/modules/IAG-ia.md`.

## Fait

1. **Réajustement automatique** (§ 4) : le **code** réajuste (chaîne locale d'EDT-09, E7), pas le modèle ; groupe de modifications dans le lot non publié, marque « à vérifier », gestes **Garder, Ajuster, Annuler** (groupe ou une par une), annulation d'une seule avec cascade **explicite**, liste de ce qu'il ne touche jamais seul (séance passée ou du jour, `realise`, appel commencé, verrouillée, demande de report en cours, hors portée, enseignant, examens). Remplace « jamais appliquée seule ».
2. **Cache** (§ 4) : en mémoire du serveur, par (école, filière, semaine), version par requête agrégée, relecture des seules lignes modifiées, 10 minutes sans usage, invalidation, isolation, compteur de lignes lues ; **rien chez le fournisseur** (pas de cache fournisseur).
3. **Ce qui part chez le fournisseur, champ par champ**, et **deux variantes de la phrase du contrat** ; écart signalé avec la consigne du 9 déc. (la conception envoie moins que « les emplois du temps »).
4. **Consignes du studio** : séance prise et déposée au curseur, dialogue, propositions faites de lui-même (« À signaler »), cinq demandes au planificateur, **clavier** (palette `Ctrl+K`, touches simples seulement dans la liste), **fournisseur** (options A, B, C ; Haiku 5.5 d'abord).
5. **Plusieurs emplois du temps** : périmètre par défaut = portée du compte, ressources partagées prises hors périmètre, lot sur plusieurs filières ; comparer des versions = étape suivante, points d'accroche notés.
6. **Cinq cas** (report, ajustement après un report, disponibilités, emploi du temps, conseil), chacun avec déroulé, lectures, propositions, geste du planificateur, services réutilisés (fichier et ligne) et ce qui reste à écrire ; **autres gestes** relevés dans le code et ordonnés.
7. Cohérence : intentions, composants, fichiers, tests, **dix étapes** avec leurs dépendances d'EDT-09, risques, hors périmètre ; questions **29 à 45** à la suite des 28 existantes.

## Vérifié

- Références de code **relues dans les fichiers** de `origin/main`. Un premier balayage par sous-agents donnait des numéros de ligne **faux** pour `imprevus.js`, `reportDecision.js`, `reportPlusTard.js`, `suivi.js` : ils ont été refaits à la main.
- **Non vérifié** (dit dans le plan) : `updatedAt` sur les séances en base réelle ; numéro libre du registre des traitements ; contenu de `reportCommun.js` ; absence de balayage de trous hors de `services/planning`.
- Aucun test lancé : documentation seule.

## Questions

Les questions **29 à 45** sont dans le § 3 du plan, chacune avec sa proposition. Réponses prises de l'utilisateur le 12 déc. : adresse git du compte (dépôt seulement) ; réajustement **autour d'un geste** (une proposition non demandée reste une proposition) ; **pas de cache chez le fournisseur** ; lot 2 sans attendre le visa du lot 1. Autres propositions maintenues. **Pour le chef** : 29 (sens de « saisir »), 31 (mots), 32 (exclusions et plafond N), 34 (cache), 35 et 36 (prose du modèle et contrat), 38 (fournisseur), 41 (demandes de disponibilité), 42 (report et circuit existant).

| N° | Question | Réponse | État |
|---|---|---|---|
| 29 à 45 | voir le plan, § 3 | propositions du plan | **au chef** |
| — | durée de garde d'un résultat non appliqué (génération, hors IAG-02) | proposition : 30 jours | ouverte, à reporter au plan de la génération |

## État laissé

- IAG-02 : plan complété, **à valider par le chef seul** (sécurité, données personnelles, fournisseur). Aucune activation sans QJE-07 et QJE-16.
- **À reporter dans le plan d'EDT-09 (lot 2)** : chaîne E7 qui insère un groupe dans le lot ; champs `groupe` et `revue` de la carte ; liste des réajustements et annonce `role="status"` ; exclusions de la question 32 ; raccourcis communs.
- **Hors de mon périmètre, à faire à l'étape 1 du code** : lignes de `docs/envois-sortants.md` et du registre des traitements (règle C-5).

## Reste à faire, dans l'ordre

1. Lot 2 : écran du studio, sur `etude/edt-09-studio-inspire` depuis `origin/main`.
2. Le chef répond aux questions 29 à 45 et vise le plan.
3. Un plan court par geste de la suite (absence, salle, journée annulée, examens).

## Commandes pour le chef de projet

```bash
git fetch origin
git switch etude/iag-02-reajustement-cache
git log --oneline -3
git push origin etude/iag-02-reajustement-cache
gh pr create --base main --head etude/iag-02-reajustement-cache --title "IAG-02 : réajustement automatique, cache, consignes du studio (lot 1)" --fill
```

## Prompt de reprise

```text
Tu reprends IAG-02 (assistant de planification) du chantier IAG, sur la branche etude/iag-02-reajustement-cache,
dans le dossier ..\travaux-planner\iag-02-reajustement-cache.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/ia/iag-02-assistant-planification.md et cette fiche.
Fait : lot 1 (réajustement, cache, consignes du studio, cinq cas, dix étapes, questions 29 à 45).
Reste : les réponses du chef aux questions 29 à 45 ; le lot 2 (écran du studio) est sur etude/edt-09-studio-inspire.
Règles : pas de code ; questions avant toute supposition ; aucune ligne de co-auteur ni « généré par » ;
git add fichier par fichier ; jamais de push sur main ni de --force ; suivi.md et decisions.md non modifiés.
```

## Reprise du 17 décembre (relecture du coordinateur et réponses du chef du 12 déc.)

Huit points repris dans le plan : adresse retirée de cette fiche ; report sur mois publié (le groupe reste dans le lot jusqu'à la confirmation de l'enseignant, question 46 au chef) ; exclusion « demande de report en cours » limitée aux séances voisines ; version du cache par identifiants et dates, table par table (deux tests ajoutés) ; `raison` retirée de l'intention d'indisponibilité ; pièces jointes ajoutées au tableau des envois et aux deux variantes du contrat ; « repères (pseudonymes) » et sous-traitance conditionnée à QJE-07 ; une place pour chaque chose (Lot, Problèmes, Assistant ; une seule feuille de raccourcis). Détails corrigés (P-93, « une séance »). Réponses du chef : E7 avant E5, report toujours accompagné d'une autre disponibilité sans conflit (question 47 : « plus tard » seulement sans créneau libre), l'assistant annonce puis propose dans le même lot avec origine et effet mesuré. Questions 46 et 47 ajoutées.
