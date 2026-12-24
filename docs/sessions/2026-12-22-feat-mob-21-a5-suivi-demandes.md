# Session du 2026-12-22 · MOB-21 A5 · `feat/mob-21-a5-suivi-demandes`

| | |
|---|---|
| Fait par | agent de Cursor (Grok 4.7) |
| Chantier | D, application mobile (MOB-21, retours de la démo du 22 déc.) |
| Dossier de travail | `..\travaux-planner\mob-21-a5` |
| Dernier commit | `55049bfd` (fiche ensuite alignée, voir `git log`) |

## Objectif de la session

Rendre l’étape d’une demande de document visible d’un coup d’œil : pastilles sur la liste, demande prête en tête, carte « Demande en cours » sur l’accueil. Plan : [mob-21-retours-demo-hestim.md](../conception/application/mob-21-retours-demo-hestim.md), § 2 (R4) et § 4 (A5). Mission du coordinateur du 22 déc. à 21 h 39.

La mission dit d’arrêter et de poser la question dans cette fiche si les étapes possibles ne se déduisent pas de façon sûre de ce que le serveur renvoie. C’est le cas. Aucun code d’écran n’a été écrit.

## Plan

Tranche A visée par le coordinateur le 22 déc. à 21 h 16. A5 : pastilles d’étape sur la liste, demande prête en tête, carte d’accueil tant qu’une demande n’est pas close. Les états viennent du serveur. Rien n’est déduit sur le téléphone.

## Fait

Relevé du serveur et des écrans, puis arrêt avant le code.

- `GET /api/demandes-documents` (`listeDemandes`) renvoie chaque demande avec `etat`, sans `etapes`. L’inclusion des étapes est réservée au détail (`detailDemande`, `etapes: true`).
- `GET /api/demandes-documents/:id` renvoie `etapes` : l’historique déjà parcouru, pas la suite possible.
- Les états du serveur sont `envoyee`, `en_cours`, `bloquee`, `prete`, `refusee`, `retiree` (`shared/documents.js`, `ETATS_DEMANDE`). Les libellés déjà montrés sont ceux de `tx.etats` : Envoyée, En cours, Bloquée, Prête, Refusée, Retirée.
- Le parcours n’est pas une file unique. DOC-03 : `envoyee` → `en_cours` → `prete`. À tout moment avant `prete` : `bloquee` (puis retour à `en_cours`), `refusee`, `retiree`. Une demande `prete` en mode fichier ou guichet peut être reprise (`reprisePermise`) et revenir à `en_cours`.
- L’exemple du plan (« Reçue → En préparation → Prête → Remise ») ne correspond à aucun de ces états, ni à un état « Remise ».
- La liste actuelle range déjà les demandes en trois rubriques : En cours (`envoyee`, `en_cours`, `bloquee`), Documents prêts (`prete`), Terminées (`refusee`, `retiree`). Les prêts sont sous les demandes en cours.
- Aucun interrupteur des demandes n’existe dans `shared/fonctions.js`. La tuile Documents est toujours dans Applications.
- L’accueil est `mobile/src/app/(onglets)/index.jsx`. Ce fichier n’est pas dans la liste d’écriture de la mission. Les textes des demandes vivent dans `mobile/src/documents/demandes.js`, pas dans `mobile/src/i18n.js`. `demandes.js` n’est pas non plus dans la liste d’écriture.

## Vérifié

Aucun test lancé : le code n’a pas commencé. Jest, ESLint et `verifier-neutre` restent à faire après les réponses.

## Questions

| N° | Question | Proposition | État |
|---|---|---|---|
| 1 | Quelles pastilles montrer sur la liste, alors que la liste ne renvoie que `etat` ? | Afficher l’état en cours en toutes lettres (`tx.etats[demande.etat]`). Pour `bloquee` et `refusee`, ajouter le motif comme sur la fiche. Ne pas dessiner une file d’étapes futures. Les pastilles du parcours attendront que `GET /demandes-documents` renvoie `etapes`, ou une liste ordonnée des états. | ouverte, coordinateur |
| 2 | Faut-il reprendre les mots de l’exemple du plan (Reçue, En préparation, Remise) ? | Non. Garder les libellés déjà en place dans `tx.etats`. Aucun état « Remise » n’existe. | ouverte, coordinateur |
| 3 | Une demande `bloquee` : pastilles du parcours, ou seulement l’état Bloquée et son motif ? | Seulement Bloquée, en toutes lettres, avec le motif. Le blocage n’est pas une étape du parcours `envoyee` → `en_cours` → `prete`. | ouverte, coordinateur |
| 4 | « Une demande prête à retirer passe en tête » : rubrique Documents prêts avant En cours, ou une seule liste triée ? | Garder les trois rubriques, et placer Documents prêts en premier, puis En cours, puis Terminées. | ouverte, coordinateur |
| 5 | Qu’est-ce qu’une demande « close » pour la carte d’accueil ? | Carte visible pour `envoyee`, `en_cours`, `bloquee` et `prete`. Absente pour `refusee` et `retiree`. S’il y en a plusieurs, montrer d’abord une `prete`, sinon la plus récemment modifiée. | ouverte, coordinateur |
| 6 | Quel interrupteur des demandes éteint la carte, puisqu’il n’y en a pas dans `shared/fonctions.js` ? | Cacher la carte si `GET /demandes-documents` répond 404 sans code, comme les tuiles Projets et Absences. Sinon, la carte suit seulement la présence d’une demande non close. | ouverte, coordinateur |
| 7 | Puis-je écrire `mobile/src/app/(onglets)/index.jsx` pour poser la carte, et `mobile/src/documents/demandes.js` pour le rangement, les textes et les règles déjà utilisés par la liste ? | Oui, ces deux fichiers, en plus de la liste de la mission. Sans eux, la carte ne peut pas apparaître sur Aujourd’hui, et les textes resteraient hors de `i18n.js`. | ouverte, coordinateur |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : MOB-21 A5 → arrêté avant le code, questions 1 à 7 ouvertes, branche `feat/mob-21-a5-suivi-demandes`
- Chantier D : MOB-21 A5 attend les réponses. A1 et A4 restent ensuite.

## Reste à faire, dans l’ordre

1. Réponses aux questions 1 à 7.
2. Coder A5 selon ces réponses, avec le test qui échoue sans le code.
3. Jest du mobile, ESLint, `verifier-neutre`.
4. Fiche à jour, commits locaux. Le chef pousse et ouvre la PR.

## Commandes pour le chef de projet

Rien à pousser tant que le code n’est pas fait. Après le code et la relecture :

```powershell
git -C "..\travaux-planner\mob-21-a5" push -u origin feat/mob-21-a5-suivi-demandes
gh pr create --base main --head feat/mob-21-a5-suivi-demandes --title "MOB-21 A5 : étape d’une demande visible d’un coup d’œil" --fill
```

## Prompt de reprise

```text
Tu reprends MOB-21 lot A5 (suivi des demandes) du chantier D, sur la branche
feat/mob-21-a5-suivi-demandes, dans le dossier ..\travaux-planner\mob-21-a5.
Lis d’abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/application/mob-21-retours-demo-hestim.md (§ 2 R4 et § 4 A5)
et cette fiche (docs/sessions/2026-12-22-feat-mob-21-a5-suivi-demandes.md).
Fait : relevé du serveur. La liste GET /demandes-documents ne renvoie pas etapes.
Les états sont envoyee, en_cours, bloquee, prete, refusee, retiree. Aucun code d’écran.
Reste : attendre les réponses aux questions 1 à 7 de la fiche, puis coder A5.
Questions en attente : pastilles sans etapes ; libellés tx.etats ; bloquee ;
ordre des rubriques ; demande close ; interrupteur ; fichiers (onglets)/index.jsx
et documents/demandes.js.
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
