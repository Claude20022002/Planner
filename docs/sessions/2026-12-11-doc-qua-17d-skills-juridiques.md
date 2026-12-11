# Session du 2026-12-11 · QUA-17d · `doc/qua-17d-skills-juridiques`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5 ; Fable 5.2 n'était pas disponible, signalé au chef) |
| Chantier | QUA, documentation seule, en parallèle des blocs D et B (décision du chef du 11 déc.) |
| Mission | [qua-16-17-prd-conformite.md](../plan/missions/qua-16-17-prd-conformite.md), « Ce qui est déjà décidé », QUA-17d |
| Dossier de travail | `..\travaux-planner\qua-17d-skills-juridiques`, depuis `origin/doc/qua-17-conformite` à `22d0e23c` (QUA-17 pas encore fusionnée) |
| Dernier commit | celui de cette fiche ; skills : `9eea5438` |

## Objectif de la session

QUA-17d : deux skills pour les agents, `protection-donnees` (loi 09-08, RGPD) et `juridique` (pages légales, CGU et CGV, contrat de sous-traitance, licences, médias, prospection, propriété intellectuelle), de la même forme que `securite-droits`, qui renvoient aux documents de QUA-17 sans les recopier.

## Plan

[docs/conception/qualite/qua-17d-skills-juridiques.md](../conception/qualite/qua-17d-skills-juridiques.md), **validé par le chef le 11 déc.** (outil de questions) : questions 1 à 14 telles que proposées ; la 6 (trame de texte qui engage, sur demande seulement), la 7 (liste des licences) et la 9 (prospection : règle stricte) confirmées à part.

## Fait

| Commit | Contenu |
|---|---|
| `e20ad198` | plan court, commité seul |
| `e6f92500` | plan : visa du chef inscrit |
| `1691293d` | `.claude/skills/protection-donnees/SKILL.md` (74 lignes) : cadre en renvois, grille en neuf points, cas fréquents, verdict |
| `8cb0c8bb` | `.claude/skills/juridique/SKILL.md` (101 lignes) : gel et décideurs, pages légales, CGU, CGV et contrat, licences des dépendances, médias, prospection, propriété intellectuelle, verdict |
| `9eea5438` | `.claude/skills/SOURCES.md` (section « Skills juridiques ») ; ligne QUA-17d de `docs/plan/modules/QUA-qualite-docs.md` |

## Vérifié

- **Textes lus à leur source**, le 11 déc. : loi 09-08, art. 1 (données sensibles, dont la santé), 3, 10 (prospection directe, avec l'exception des clients) et 21 (copie de la CNDP, `cndp.ma`) ; directive 2002/58/CE, art. 13 (EUR-Lex, version d'origine). Les mentions légales en France (loi pour la confiance dans l'économie numérique, article déplacé en 2024 d'après deux sources secondaires ; Légifrance non lu) et le code des postes et des communications électroniques sont marqués « à vérifier », sans numéro d'article.
- **Licence de la police Inter** : `OFL-1.1` dans les deux paquets `@fontsource` installés.
- **Chaque chemin cité** par les deux skills existe sur la branche (`git ls-files`) ; les seuls absents sont des noms courts déjà donnés en entier plus haut et l'adresse `/comparer/`.
- `node scripts/verifier-neutre.mjs` : aucun nom d'école ; `node scripts/verifier-ton.mjs` : rien à signaler. Aucun nom d'école, de personne réelle, d'adresse ni de secret dans les fichiers écrits.
- Aucun passage de `conformite.md` ni du registre recopié : les skills renvoient à leurs sections.
- Périmètre : six fichiers, tous dans la fiche de mission ; `suivi.md` et `decisions.md` non touchés.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 à 14 | celles du plan | retenues telles que proposées (chef, 11 déc.) | closes |

## Pour le coordinateur

1. **Renvois vers les nouveaux skills** (plan, question 14) : une ligne dans `relecture-branche` (« si la branche touche une donnée personnelle ou un sujet légal, appliquer `protection-donnees` ou `juridique` ») et une dans `securite-droits` (§ 3, renvoi à `protection-donnees` pour la durée et l'effacement). Hors de mon périmètre.
2. **Registre dans les périmètres** : la règle C-5 (la PR qui ajoute un modèle de données personnelles met à jour le registre) suppose que les fiches de mission concernées listent `docs/conformite/registre-traitements.md` parmi les fichiers à écrire.
3. **Écart** : `README.md`, ligne 454, dit « Licence du projet : à définir par l'équipe », alors que `LICENSE` est « tous droits réservés » (déjà relevé par la décision du chef sur « code source vérifiable », `decisions.md`).
4. Les deux skills dépendent des documents de QUA-17 : la branche part de `doc/qua-17-conformite` et se fusionne **après** elle.

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : QUA-17d → en cours ; skills écrits, à relire par le coordinateur.
- Chantier QUA : QUA-16 (#482) et QUA-17 attendent leur fusion ; QUA-17d les suit.

## Reste à faire, dans l'ordre

1. Relecture de la branche par le coordinateur (skill `relecture-branche`).
2. Après la fusion de QUA-17 : rebaser sur `origin/main` si besoin, puis PR.
3. Les points 1 et 2 de « Pour le coordinateur ».

## Commandes pour le chef de projet

À lancer **après** la fusion de `doc/qua-17-conformite` :

```powershell
git -C "..\travaux-planner\qua-17d-skills-juridiques" push -u origin doc/qua-17d-skills-juridiques
gh pr create --base main --head doc/qua-17d-skills-juridiques --title "QUA-17d : skills protection-donnees et juridique" --fill
```

## Prompt de reprise

```text
Tu reprends QUA-17d (skills juridiques : protection-donnees et juridique) du chantier QUA, sur la branche doc/qua-17d-skills-juridiques,
dans le dossier ..\travaux-planner\qua-17d-skills-juridiques.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/qualite/qua-17d-skills-juridiques.md et cette fiche (docs/sessions/2026-12-11-doc-qua-17d-skills-juridiques.md).
Fait : plan validé par le chef le 11 déc. (questions 1 à 14) ; .claude/skills/protection-donnees/SKILL.md et .claude/skills/juridique/SKILL.md écrits ;
SOURCES.md et la ligne QUA-17d du module à jour.
Reste : corrections demandées par la relecture du coordinateur, s'il y en a ; rebaser sur origin/main après la fusion de QUA-17.
Questions en attente : aucune.
Règles : rien hors du périmètre de la fiche de mission ; aucune donnée réelle (dépôt public) ; git add fichier par fichier ;
aucune mention de Claude ni d'IA dans les commits ; fiche de session à jour, suivi.md non modifié ; jamais de git push.
```
