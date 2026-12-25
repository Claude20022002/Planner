# Session du 2026-12-09 · MOB-ab-c · `feat/mob-ab-c`

| | |
|---|---|
| Fait par | Claude Code (Sonnet 5.5) |
| Chantier | MOB, bloc D du pilote (MOB-06 et MOB-03) ; test A/B/C demandé par le chef le 9 déc. |
| Dossier de travail | `..\travaux-planner\mob-ab-c` (depuis `origin/main` `cdbc7b3c`, sans suivi distant) |
| Dernier commit | `1214cdb9` (le plan) ; cette fiche est le commit suivant |

## Objectif de la session

Rendre l'application mobile utilisable au pilote du supérieur avec les données de l'école pilote : faire le point, poser les questions, écrire le plan. **Aucun code** : le plan n'est pas validé.

## Plan

[docs/conception/application/mob-ab-c-version-c.md](../conception/application/mob-ab-c-version-c.md), **en attente du chef** (choix de produit).

## Le point (constats vérifiés sur `origin/main` et les branches distantes)

1. **Serveur.** ADM-11 est « fériés selon le pays », pas un import. Les imports existants couvrent étudiants, enseignants (correctif `fix/adm-import-enseignants`, 5 déc.), salles et comptes. **Aucun import** des filières, groupes, cours, créneaux ni séances : c'est ADM-03, à faire (décision du 7 déc. : pour le supérieur, sans VSC-07).
2. **Application.** L'étudiant a tableau, semaine, alertes, annonces, cours, devoirs, supports, quiz, jeux, stage, mots de passe. Un enseignant est refusé (`mobile/src/auth/regles.js:12`). MOB-06 est presque fait : le cache garde le Tableau et les semaines déjà consultées avec l'heure de mise à jour ; il manque le préchargement des semaines jamais ouvertes.
3. **Branches non signalées.** `Destroya2` a poussé le 8 déc., sans PR : `feat/mob-02-appel` (rôle enseignant, appel, route `edtEnseignant`), `feat/mob-08-ecrans` (appel hors ligne, coffre chiffré) et `feat/mob-01-essai-telephone` (feuille d'essai, journal vide). Elles précèdent la décision du 9 déc. et le visa de #450.
4. **Étude Odoo existante.** `etude/mob-odoo-hestim` (sur `origin`, sans PR) : plan, contrat, 8 schémas JSON, exemples fictifs, validateur, serveur de démonstration, correspondance Odoo (hypothèses : version et modules de l'école inconnus). Le dossier local porte un commit de plus, non poussé (`fc068056`, script de découverte en lecture seule, sans donnée).
5. **Limite du format d'échange.** Il couvre l'emploi du temps vu par un étudiant (séances, groupes, événements, examens), plus profil, annonces, alertes. Il ne dit ni les filières, ni la liste des étudiants et des enseignants, ni leur appartenance aux groupes : ADM-03 ne pourra pas créer les comptes avec ce seul fichier.
6. **Neutralité.** `docs/recette/mob-01-essai-telephone.md` (branche d'Alexis) cite `@hestim.ma` et `password123`, venus de `seed.js` (fictifs) ; `verifier-neutre.mjs` ne lit pas `docs/`. Non corrigé.

## Réponses du chef (9 déc., outil de questions)

- Import dans **ADM-03, côté serveur**.
- Format : **JSON** ; l'école a été sollicitée, courriel et format d'échange dans `..\travaux-planner\mob-odoo-hestim`.
- Données **fictives** jusqu'à la condition légale.
- **Test A/B/C** : Whissy, Alexis et cette session font chacun une version de l'application mobile. Ma version : parcours étudiant du pilote (ma recommandation), style actuel avec retouches possibles ensuite ; branche `feat/mob-ab-c`, dossier `mobile/`.
- Comparaison : ouverture à froid et poids, lisibilité hors ligne, parcours chronométré, avis de testeurs.
- Demande : **organiser les skills** selon leur utilité (plan, § 9 ; index proposé, rien modifié).

## Vérifié

- `node scripts/verifier-neutre.mjs` : conforme. Plan en CRLF, aucune tabulation (`grep -P '\t'`).
- **Non lancé** : aucune suite de tests, rien de code n'a changé.

## Questions ouvertes au chef (plan, § 3)

| N° | Question | Proposition |
|---|---|---|
| 7 | Téléphone de référence | Android d'entrée de gamme, 2 à 3 Go, Android 10+ ; le chef le nomme |
| 8 | Identifiant de la fonction | MOB-12, donné par le coordinateur |
| 9 | Si C n'est pas retenue, MOB-06 et MOB-03 sont-ils repris ? | oui, en PR séparées |
| 10 | Avis de testeurs | cinq étudiants majeurs, comptes fictifs, sans nom |
| 11 | Protocole commun A/B/C | `docs/recette/comparaison-abc.md`, validé par le coordinateur |
| 12-13 | Fenêtre et moment du préchargement | 28 jours en une requête ; à l'ouverture et au retour au premier plan |
| 14 | Cache de l'emploi du temps en clair ? | oui, comme aujourd'hui (sécurité : au chef) |
| 15-16 | Mesure du poids ; index des skills | APK et octets du premier chargement ; `docs/plan/skills-mobile.md` |

## Au coordinateur

- Les branches de `Destroya2` (point 3) ne figurent pas dans la fiche de coordination du 9 déc.
- Le format d'échange de l'école est trop pauvre pour ADM-03 (point 5) : à reporter dans le plan d'ADM-03.
- Identifiant à donner à la version C ; `suivi.md` non modifié.

## État laissé

Branche locale `feat/mob-ab-c`, **non poussée** : le plan (`1214cdb9`) puis cette fiche. Aucun code. Dossier `..\travaux-planner\mot-14-tableau` : ses modifications `bench/` n'ont pas été touchées.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mob-ab-c" push -u origin feat/mob-ab-c
gh pr create --base main --head feat/mob-ab-c --draft --title "MOB-ab-c : plan de la version C de l'application mobile (test A/B/C)" --fill
```

## Prompt de reprise

```text
Tu reprends la version C de l'application mobile (test A/B/C du pilote), compte du chef Claude20022002,
branche feat/mob-ab-c, dossier ..\travaux-planner\mob-ab-c. Tu n'es pas la coordination.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md (« État au 9 décembre »), docs/conception/application/mob-ab-c-version-c.md
(le plan, ligne « Validé ») et docs/sessions/2026-12-09-feat-mob-ab-c.md. Skills : conception-mobile avant un écran, expo-data-fetching et react-native-best-practices.
Aucun code tant que la ligne « Validé » est vide. Si elle est remplie : étape 1 (protocole docs/recette/comparaison-abc.md, index docs/plan/skills-mobile.md,
mesure de main sur le téléphone de référence), puis étape 2 (préchargement, tests Jest), étape 3 seulement si la mesure l'exige.
Questions ouvertes : 7 à 16 du plan, § 3. Ne touche pas MOB-02, MOB-08, MOB-01 (branches de Destroya2), ADM-03 ni backend/tests/**.
Rien de réel dans le dépôt : aucun export de l'école, aucun nom ; node scripts/verifier-neutre.mjs doit passer.
Pièges : CRLF (éditer avec Python, newline=""), « \t » dans un chemin Windows (grep -P '\t'), jq absent (gh --jq), MSYS_NO_PATHCONV=1 pour git show ref:chemin.
Jamais git push ; git add <fichiers> ; suivi.md non modifié ; fiche de session en fin de session.
```
