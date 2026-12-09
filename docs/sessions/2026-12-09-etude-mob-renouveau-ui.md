# Session du 2026-12-09 · MOB-13 (à confirmer) · `etude/mob-renouveau-ui`

| | |
|---|---|
| Fait par | Qoder (agent) |
| Chantier | MOB — étude d'interface mobile (piste D, à côté des pistes A et C) |
| Dossier de travail | `.travaux\mob-renouveau-ui` (worktree du dépôt principal) |
| Dernier commit | `4a87a69d` (socle) ; la présente fiche est commitée juste après |

## Objectif de la session

Obtenir le visa du chef sur le plan de conception, puis écrire l'étape 2 du plan : le socle du système (jetons, thème, composants, textes, icônes) et son test.

## Plan

[docs/conception/application/mob-renouveau-ui.md](../conception/application/mob-renouveau-ui.md) — visa du chef le 9 décembre (« j'approve »), dix questions tranchées (§ 16), étape 2 du § 13, écarts consignés au § 18.

## Fait

| Commit | Contenu |
|---|---|
| `a0abbfb0` | plan de conception seul (session précédente) |
| `57f42c23` | visa du chef et réponses aux dix questions, reportés dans le plan (commit seul, avant tout code) |
| `1eccad31` | § 18 du plan : écarts constatés à l'étape 2 |
| `4a87a69d` | socle : 21 fichiers dans `mobile/src/renouveau/` et `mobile/__tests__/renouveau-socle.test.js` (1 473 lignes ajoutées, aucun fichier existant modifié) |

Socle : `jetons.js` (couleurs de la charte, échelles), `Theme.jsx` (lit la préférence de mode, ne l'écrit pas), `mouvement.js`, `attente.js`, `Appui.jsx`, `Texte.jsx`, `Fiche.jsx`, `Etiquette.jsx`, `Pastille.jsx`, `Bouton.jsx`, `Champ.jsx`, `EnTete.jsx`, `BarreOnglets.jsx`, `TraitMaintenant.jsx`, `Squelette.jsx`, `EtatVide.jsx`, `icones.js` (29 icônes Lucide importées une par une), `textes.js` + `textesFr.js` / `textesEn.js` / `textesAr.js`.

## Vérifié

- `npm test` (mobile) : **72 suites, 509 tests, tout vert**, dont les 24 du socle.
- `npx expo lint` (mobile) : **0 erreur**, 3 avertissements déjà présents dans `src/i18n.js`, aucun dans `src/renouveau/`.
- `node scripts/verifier-neutre.mjs` (racine) : vert.
- Non fait, et pourquoi : pas d'export Android ni de mesure de poids (étape 8 du plan) ; pas de captures, `adb` et émulateur absents de ce poste (§ 12 du plan).

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 à 10 | les dix questions du § 16 du plan | tranchées par le chef avec le visa | closes |
| 11 | Identifiant de fonction | MOB-13 proposé | **à demander au coordinateur** |
| 12 | L'application ne propose pas l'arabe (`i18n.js` ne connaît que fr et en) alors que le namespace `renouveau` fournit les trois langues | l'arabe est fourni mais inerte ; aucun fichier existant n'est modifié | **décision de produit, à trancher par le chef** |
| 13 | Tester un jour le rendu des icônes Lucide (modules ESM non transformés par jest) | le test les remplace par un composant vide et vérifie leurs chemins | sans objet tant que `jest.config.js` n'est pas touché ; à demander si le besoin vient |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : étude d'interface mobile, piste D → **socle écrit et vérifié ; étapes 3 à 8 à faire**.
- Chantier MOB : il reste les étapes 3 (galerie et connexion), 4 (tableau de bord), 5 (semaine), 6 (scan), 7 (alertes et barre d'onglets), 8 (vérification complète, résumé écran par écran, poids du paquet).

## Reste à faire, dans l'ordre

1. Étape 3 : `mobile/src/app/renouveau/_layout.jsx`, `index.jsx`, `connexion.jsx`, `apercu.jsx`, et `mobile/src/renouveau/apercu.js` (données fictives).
2. Étape 4 : tableau de bord. Étape 5 : semaine. Étape 6 : scan. Étape 7 : alertes et barre d'onglets.
3. Étape 8 : `npx expo export --platform android` et poids avant/après, `docs/conception/application/mob-renouveau-ui-ecrans.md`, fiche de session, commandes au chef.
4. Demander l'identifiant MOB-13 au coordinateur ; faire trancher la question 12 par le chef.

## Commandes pour le chef de projet

```powershell
git -C ".travaux\mob-renouveau-ui" push -u origin etude/mob-renouveau-ui
gh pr create --base feat/mob-ab-c --head etude/mob-renouveau-ui --title "MOB-13 : renouveau de l'interface mobile, socle" --fill
```

La branche part de `feat/mob-ab-c` (PR en brouillon) : la PR de cette étude a donc pour base `feat/mob-ab-c`, pas `main`.

## Prompt de reprise

```text
Tu reprends l'étude d'interface mobile, piste D (identifiant MOB-13 à confirmer), sur la branche
etude/mob-renouveau-ui, dans le dossier .travaux\mob-renouveau-ui.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/application/mob-renouveau-ui.md (visa du chef, § 18 : écarts de l'étape 2)
et cette fiche (docs/sessions/2026-12-09-etude-mob-renouveau-ui.md).
Fait : plan validé ; socle écrit et vérifié (21 fichiers dans mobile/src/renouveau/, 24 tests verts,
npm test 509 tests verts, lint sans erreur, verifier-neutre vert).
Reste : étape 3 (galerie et connexion), puis 4 (tableau), 5 (semaine), 6 (scan), 7 (alertes et barre
d'onglets), 8 (vérification complète, résumé écran par écran, poids du paquet).
Questions en attente : identifiant MOB-13 à demander au coordinateur ; l'arabe n'est pas proposé par
l'application (i18n.js ne connaît que fr et en) alors que le namespace « renouveau » le fournit.
Règles : pas de code hors du plan validé ; questions avant toute supposition ; aucun fichier existant
modifié ; fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
Outils : les skills ui-ux-pro-max et frontend-design sont disponibles pour les écrans ; pas d'adb ni
d'émulateur sur ce poste.
```
