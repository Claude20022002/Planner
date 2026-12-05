# Session du 2026-12-05 · MOB-09, pdf.js servi par l'application · `feat/mob-09-pdfjs-local`

| | |
|---|---|
| Fait par | Whissy (`WhissyMt`), avec Claude Code (Claude Opus 5.5) |
| Chantier | MOB (ouvert par le chef le 5 déc.) ; issue #378 |
| Dossier de travail | `..\travaux-planner\mob-09-pdfjs-local` (branche partie de `main` à `0d06663a`) |
| Dernier commit | `05135944` (code), puis cette fiche |

## Objectif de la session

Ne plus charger pdf.js depuis cdnjs à l'ouverture d'un PDF sur Android : l'embarquer dans l'application (EP-13).

## Plan

[docs/conception/application/mob-09-pdfjs-local.md](../conception/application/mob-09-pdfjs-local.md). **Validé par Whissy le 5 déc.** (questions 1 à 7), selon la consigne du chef citée dans le plan ; la confirmation de cette consigne est demandée au coordinateur dans #378 (la boîte aux lettres n'est pas sur ce poste).

## Fait

- `593779ab` plan validé : réponses 1 à 6, question 7 ajoutée (déclarer `expo-asset`), worker inséré en `<script type="text/plain">`.
- `1f5db2f4` plan corrigé (question 2) : `pdfjs-dist` entraîne `canvas` (module natif facultatif, binaire téléchargé ou compilé à chaque `npm ci`) ; il n'entre donc pas dans les dépendances. Le script le récupère par `npm pack`, sans installation. Validé par Whissy.
- `05135944` le code :
  - `mobile/assets/pdfjs/` : `pdf.min.pdfjs`, `pdf.worker.min.pdfjs` (pdf.js 3.11.174, mêmes octets que cdnjs), `LICENSE` (Apache 2.0), `.gitattributes` (`* binary`, sinon `core.autocrlf` changerait les fins de ligne et les empreintes) ;
  - `mobile/scripts/pdfjs.js` et `npm run pdfjs` : `npm pack`, lecture de l'archive en Node, contrôle des empreintes, copie ;
  - `mobile/src/documents/pdfjs.js` : lecture des deux ressources (`expo-asset`, `File.text()`), une fois, gardées en mémoire ;
  - `Lecteur.jsx` : plus de `PDFJS` ni de `SRI` ; bibliothèque et worker insérés dans la page ;
  - `metro.config.js` : extension `pdfjs` dans `assetExts` ;
  - `expo-asset` déclaré par `npx expo install` (~57.0.22 ; le verrou monte aussi `expo-constants` et `@expo/env` d'un correctif) ; le plugin qu'il ajoutait à `app.json` a été retiré (inutile pour un `require()`) ;
  - `__tests__/pdfjs.test.js` (8 tests) ; `docs/envois-sortants.md` (ligne cdnjs retirée) ; `docs/plan/modules/MOB-application.md` (état).

## Vérifié

- Tests du mobile : 101 réussis sur 101 (23 fichiers).
- `expo lint` : 0 erreur, les 3 avertissements déjà présents (`i18n.js`).
- `expo export --platform android` : les deux fichiers sont dans le paquet, à l'octet près ; aucune trace de cdnjs dans le code ; code 5 520 664 → 5 522 906 octets.
- Fichiers enregistrés dans git : empreintes de 3.11.174.
- Page du lecteur (gabarit réel de `Lecteur.jsx`) dans Chrome sans fenêtre, toutes les adresses coupées sauf le serveur local : un PDF fictif est dessiné, le worker tourne en `blob:`, aucun repli.
- Émulateur Android 15, Expo Go, écran d'essai temporaire (jamais commité, supprimé) : un PDF fictif de 3 pages s'ouvre par `Lecteur` ; en **mode avion**, la page 3 se dessine au défilement.
- **Non vérifié** : une construction de production ou de développement (les ressources y sont embarquées, alors qu'Expo Go les prend au serveur Expo), un vrai document de la Bibliothèque (StudyLib n'est pas sur ce poste), un téléphone physique.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 à 7 | Questions du plan | oui (Whissy, 5 déc.) | réglées |
| 8 | `pdfjs-dist` en dépendance, ou `npm pack` ? | `npm pack` (Whissy, 5 déc.) | réglée |
| 9 | Consigne « Whissy valide sur sa branche » : confirmation et texte complet | demandés au coordinateur dans #378 | en attente |

## État laissé

- État, pour `suivi.md` (le coordinateur le reporte) : MOB-09 → codée, PR ouverte, essai sur téléphone attendu.
- Serveurs de l'étude du style toujours lancés à la demande de Whissy (5000, 8081, 4321, émulateur) ; le serveur d'essai 8082 est arrêté. Base locale : rien de plus que la liste de la fiche de l'étude.
- Dépôt principal `C:\Users\Z_THINKBOOK\planner` remis sur `main` (la branche est sortie dans le dossier de travail).

## Reste à faire, dans l'ordre

1. Essai de Whissy sur un téléphone Android, en mode avion, avec un vrai PDF de la Bibliothèque ; résultat dans la PR.
2. Relecture et fusion par le chef.
3. MOB-07 (#379) : la question de produit (comment l'utilisateur donne l'adresse de son école) avant le plan.

## Commandes

```powershell
git -C "C:\Users\Z_THINKBOOK\travaux-planner\mob-09-pdfjs-local" push origin feat/mob-09-pdfjs-local
```

## Prompt de reprise

```text
Tu travailles pour Whissy (GitHub WhissyMt), collaboratrice de Planner (chef : Claude20022002).
Whissy pousse ses propres branches ; seul le chef fusionne sur main. gh est dans
C:\Users\Z_THINKBOOK\tools\gh\bin (connecté en WhissyMt).
Dossier : C:\Users\Z_THINKBOOK\travaux-planner\mob-09-pdfjs-local, branche feat/mob-09-pdfjs-local.
Lis d'abord AGENTS.md, docs/plan/README.md, le plan docs/conception/application/mob-09-pdfjs-local.md
et cette fiche (docs/sessions/2026-12-05-feat-mob-09-pdfjs-local.md).

Fait : pdf.js 3.11.174 embarqué (mobile/assets/pdfjs/, npm run pdfjs), Lecteur.jsx sans cdnjs,
tests, envois sortants ; essai sur émulateur (Expo Go, mode avion) ; PR ouverte.
Reste : essai de Whissy sur téléphone en mode avion ; relecture du chef ; réponse du coordinateur
dans #378 (consigne de validation) ; puis MOB-07 (#379), question de produit avant le plan.
Pour commencer : lire les commentaires de la PR et de #378, et les issues « pour:whissy ».

Règles : plan validé avant le code ; questions numérotées avec proposition avant toute
supposition ; jamais git add . ; rien de réel dans le dépôt (public) ; fiche de session
à jour en fin de session ; suivi.md non modifié ; tout écart avec le plan expliqué dans la PR.
```
