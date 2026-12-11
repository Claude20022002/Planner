# Session du 2026-12-11 · QUA-17 · `doc/qua-17-conformite`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5 ; Fable 5.2 n'était pas disponible, signalé au chef) |
| Chantier | QUA, documentation seule, en parallèle des blocs D et B (décision du chef du 11 déc.) |
| Mission | [qua-16-17-prd-conformite.md](../plan/missions/qua-16-17-prd-conformite.md) |
| Dossier de travail | `..\travaux-planner\qua-17-conformite`, depuis `origin/main` à `79e1be90` |
| Dernier commit | celui de cette fiche ; documents : `eb0efca0` |

## Objectif de la session

QUA-17 : le plan de conformité (loi 09-08, RGPD, OWASP ASVS niveau 2), avec son registre des traitements et sa grille ASVS.

## Plan

[docs/conception/qualite/qua-17-conformite.md](../conception/qualite/qua-17-conformite.md), **validé par le chef le 11 déc.** (outil de questions) : questions 1 à 18 telles que proposées ; la 7 (défaut exploitable : au chef, en privé) et la 11 (24 heures) confirmées à part.

## Fait

| Commit | Contenu |
|---|---|
| `360b89e6`, `63c592bd` | plan de conception, commité seul ; une phrase corrigée |
| `2bcbd5ef` | plan : validation du chef inscrite |
| `8e37c72b` | annexe : `docs/conformite/registre-traitements.md` (21 traitements, 116 modèles rangés, 13 durées à fixer) |
| `c4053f47` | annexe : `docs/conformite/asvs-5.0-niveau-2.md` (253 exigences) |
| `be2f25bf` | annexe : `docs/conformite/fiche-installation-modele.md` (à remplir hors du dépôt) |
| `69544c96`, `8708e0ec` | `docs/plan/conformite.md` ; un chemin corrigé |
| `c51d3216`, `0d137eef`, `e9a9a455`, `eb0efca0` | décisions du chef du 11 déc. (R-1 à R-13, C-1 à C-5) reportées dans le registre, `conformite.md`, la grille et la fiche d'installation |

**Constats principaux** (détail dans les documents) :
- ASVS 5.0.0 niveau 2 : 17 prouvé, 115 couvert, 71 en partie, **11 absent**, 1 prévu, 38 sans objet. Le point faible est V8 (droits d'ADM-01 non branchés sur `main`) et V14 (durées décidées le 11 déc., pas encore codées).
- **Aucun défaut exploitable trouvé** ; donc rien à signaler en privé (question 7).
- Treize durées de conservation manquaient (registre, § 3, R-1 à R-13) : le chef les a retenues le 11 déc. ; elles ne sont pas codées, pas plus que les 5 ans de Q-12.
- La loi 09-08 ne prévoit ni notification des violations, ni règle propre aux mineurs (lecture du texte) : deux points pour le juriste.
- Cinq écarts pour le coordinateur ([conformite.md](../plan/conformite.md), § 12), dont un envoi sortant absent d'`envois-sortants.md` (contrôle des mots de passe divulgués).

## Vérifié

- **ASVS** : la version en vigueur lue à la source officielle (asvs.owasp.org, 11 déc.) : 5.0.0, du 30 mai 2025. La grille est générée par script contre le CSV officiel de la `v5.0.0` (SHA-256 noté en tête de l'annexe) : les 253 exigences des niveaux 1 et 2 y sont une fois chacune, aucune de niveau 3.
- **Loi 09-08** : texte officiel lu (copie de la CNDP, Bulletin officiel n° 5714) ; articles 1, 3, 4, 5, 7, 8, 9, 12, 15, 21, 23 à 26, 43 et 44 relus avant d'être cités.
- **Registre** : un script vérifie que chacun des 116 modèles de `backend/models/` est rangé une fois dans la table de correspondance.
- Chaque chemin de fichier cité existe sur `79e1be90` (vérifié par script) ; les numéros de ligne de `decisions.md` et du code ont été relevés dans les fichiers.
- Aucun nom d'école, aucune adresse IP ni aucun domaine réel dans les fichiers de la branche (recherche à la main).
- `origin/main` n'a pas bougé pendant la session (`79e1be90`) : aucune remise à jour nécessaire (question 18).
- Les scripts de contrôle (relevé des modèles, correspondance, génération de la grille) sont restés hors du dépôt, dans le dossier temporaire de la session.
- **Non vérifié** : le rendu du diagramme mermaid de `conformite.md`, § 6 (à regarder dans l'aperçu de la PR).

## Questions

Toutes tranchées par le chef le 11 déc. : il a retenu chaque proposition. **Au coordinateur de les reporter dans `decisions.md`**, avec celles du plan (défaut exploitable au chef en privé ; alerte de l'école en 24 heures).

| N° | Question | Où | Décision (chef, 11 déc.) |
|---|---|---|---|
| R-1 à R-13 | Durées de conservation | registre, § 3 | les durées proposées, à confirmer par l'école avec son juriste |
| C-1 | Qui relit comme juriste, et quand ? | `conformite.md`, § 13 | un juriste marocain avant le pilote ; le RGPD à la première école de l'UE |
| C-2 | L'antivirus revient-il avant les mineurs ? | idem | oui, avant la première donnée réelle de mineur |
| C-3 | Les journaux restent-ils sur le serveur ? | idem | oui pour le pilote, revu avec EXP-08 |
| C-4 | Les durées R-1 à R-13 | idem | celles du registre |
| C-5 | Qui tient le registre et la grille à jour ? | idem | une fonction à créer, et une relecture à chaque test d'intrusion |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : **QUA-17 → documents écrits, relecture du coordinateur attendue**, puis PR.
- **Pas encore faits, par décision** (plan, question 17) : le lien de `conformite.md` dans le tableau du README du plan, et la ligne QUA-17 de `docs/plan/modules/QUA-qualite-docs.md`. Les deux fichiers sont touchés par la branche de QUA-16, pas encore fusionnée : après sa fusion, fusionner `origin/main` dans cette branche (sans réécriture), puis les ajouter.

## Reste à faire, dans l'ordre

1. Relecture de la branche par le coordinateur (skill `relecture-branche`).
2. Après la fusion de QUA-16 : fusionner `origin/main`, ajouter le lien du README et la ligne du module, commiter.
3. Push et PR par le chef.
4. Relecture par un juriste (§ 1 de `conformite.md`), avant le pilote (C-1).

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\qua-17-conformite" push -u origin doc/qua-17-conformite
gh pr create --base main --head doc/qua-17-conformite --title "QUA-17 : plan de conformité (loi 09-08, RGPD, ASVS 5.0.0 niveau 2)" --fill
```

## Prompt de reprise

```text
Tu travailles sur Planner, module QUA, fonction QUA-17 (plan de conformité : loi 09-08, RGPD, OWASP ASVS 5.0.0 niveau 2).
Branche doc/qua-17-conformite, dossier ..\travaux-planner\qua-17-conformite. Lis d'abord AGENTS.md, puis la fiche
docs/sessions/2026-12-11-doc-qua-17-conformite.md et le plan validé docs/conception/qualite/qua-17-conformite.md.
Les quatre documents sont écrits (docs/plan/conformite.md et trois annexes sous docs/conformite/).
Reste : si la branche doc/qua-16-prd-app-flow est fusionnée dans main, fusionne origin/main dans ta branche (sans
réécriture), ajoute le lien de conformite.md dans le tableau des documents de docs/plan/README.md et passe la ligne QUA-17
de docs/plan/modules/QUA-qualite-docs.md à « documents écrits ». Les réponses du chef (C-1 à C-5, R-1 à R-13) sont déjà
reportées (11 déc.). Tout défaut exploitable trouvé va au chef en privé, jamais dans
le dépôt avant son correctif. Règles : git add fichier par fichier ; aucune mention de Claude ni d'IA dans les commits ;
suivi.md non modifié ; jamais de git push.
```
