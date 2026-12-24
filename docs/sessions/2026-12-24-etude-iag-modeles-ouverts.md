# Session du 2026-12-24 · IAG (étude des modèles ouverts) · `etude/iag-modeles-ouverts`

| | |
|---|---|
| Fait par | Claude (Opus 5.5, comme le prévoit la ligne 8 de la fiche d'équipe), équipe 8 de la nuit du 24 déc. |
| Chantier | IAG (étude seule, hors chantier : les études sont permises cette nuit, fiche d'équipe § 1) |
| Dossier de travail | `travaux-planner\iag-modeles-ouverts` |
| Départ | `origin/main` à `9a646b43` |
| Dernier commit | voir `git log -1` (commit de cette fiche) ; étude à `c2bfa095`, puis réponses du chef (reprise de l'après-midi) |

## Objectif de la session

Demande du chef (24 déc., 0 h 44) : étudier les meilleurs modèles d'IA gratuits pour Planner, y compris les modèles chinois et à poids ouverts qu'on pourrait héberger nous-mêmes. Le cahier des charges est au § 8 de [la fiche d'équipe](../plan/missions/equipe-nuit-2026-12-24.md), sur la branche de coordination.

## Plan

Le § 0 de l'étude [modeles-ia-ouverts-2026-12.md](../etude-marche/modeles-ia-ouverts-2026-12.md), **visé par le coordinateur le 24 déc. à 1 h 20** (étude de taille S, sans code ni migration). L'étude prolonge l'[étude 21](../etude-marche/21-modele-ia-gestion.md) au lieu de la refaire.

## Fait

- `c72aaa3d` : plan de l'étude (§ 0), à viser.
- `d2487cc8` : sections 1 à 14 et une ligne dans `docs/etude-marche/README.md` (acceptée par le coordinateur) :
  - les modèles chinois et les autres modèles ouverts, avec leur version exacte et leur date ;
  - les offres gratuites par API et ce qu'elles font des données ;
  - un tableau de synthèse : licence, mémoire, débit, contexte, JSON et outils, français, arabe ;
  - les coûts en euros et en MAD HT, rapportés au prix par compte (5,40 MAD) et à l'enveloppe d'IA (0,41 MAD) ;
  - les risques, avec un § 8.1 sur les données d'élèves ;
  - trois scénarios et une recommandation ;
  - un banc proposé de 8 demandes, en plus de l'annexe A de l'étude 21 ;
  - neuf questions au chef.
- `c78394a5` : première version de cette fiche.
- `c2bfa095` : les deux points de la relecture du coordinateur (d2487cc8) :
  - **API d'inférence de Hetzner** (ouverte le 1er déc. 2026), au § 7.1 bis : modèles servis, prix par million de jetons, données sans conservation ni entraînement, centres de données en Europe, limites et plafond par jeton, coût par école. `Qwen/Qwen4-35B-A3B` y revient à ≈ 1,1 € (≈ 12 MAD) par école et par mois, moins que Haiku 5.5. Le défaut de langue que Hetzner signale lui-même (mots chinois dans un texte en français) devient la demande 29 du banc et la question 10 ;
  - **cours de l'euro** : celui de Bank Al-Maghrib du 23 déc. (10,9962 MAD), page lue le 24 déc. Tous les montants en MAD ont été recalculés, et le dollar reste à 10 MAD (13-offre).
- Cette fiche, mise à jour.

**Reprise du 24 déc. après-midi (14 h 27 à 14 h 40)** :
- état relu : branche à `98148343`, identique à `origin` ; **PR #649 ouverte**, CI entièrement verte, aucune relecture ni aucun commentaire ; aucune réponse aux questions dans `decisions.md` de la coordination (`7a681fe2`, 14 h 18) ;
- **les dix questions du § 12 posées au chef** par l'outil de questions, entre 14 h 27 et 14 h 32 : **toutes acceptées comme proposé** ;
- réponses reportées dans l'étude (§ 12, colonne « Réponse du chef » ; ligne « Validation ») et dans la ligne du README des études ;
- réponses transmises au coordinateur de VS Code, qui les inscrit dans `decisions.md`.

Les trois précisions du coordinateur (1 h 20) sont reprises :
- données de mineurs : § 8.1 et question 9 ;
- version exacte et date de chaque modèle : § 6 et § 7.1 ;
- coûts en MAD rapportés au prix par compte : § 1, § 7 et § 9.

## Vérifié

- `node scripts/verifier-neutre.mjs` : propre. Le crochet de commit a aussi répondu « Aucun secret ni donnée réelle ».
- Recherche à la main d'une adresse IP dans l'étude, le README et cette fiche : aucune (refaite après `c2bfa095`).
- Renvois au code vérifiés dans `backend/services/ia/client.js` : une seule clé `IA_CLE`, et le message du code 429 (voir « Pour plus tard »).
- **Non lancé** : aucun test, puisqu'il n'y a pas de code ; aucun essai de modèle, aucun compte créé, aucun appel payant ; le banc n'a pas été joué.
- Recherches sur le web : sans nom ni donnée du chef ou d'une école. Quelques pages ont été lues par Firecrawl : Scaleway, Google, HELM, arXiv, le classement français, ComputingForGeeks, AfriCloud Labs, Hetzner (offre, documentation, communiqué) et Bank Al-Maghrib.

## Écarts avec le plan

- Le coordinateur demandait un sha à chaque grande étape (sections 3-4, puis 7-9). L'étude a été écrite d'une traite avant son message : **un seul commit pour les sections 1 à 14**, ce que je lui ai dit.
- L'usage U2/U3 « résumé de supports » est rattaché à U2. Deux usages nouveaux sont nommés U6 (annonces) et U7 (traduction), sans plan ni volume.

## Questions

Les dix du § 12 de l'étude, **toutes répondues par le chef le 24 déc., entre 14 h 27 et 14 h 32, comme proposé** :

| N° | Question | Réponse du chef |
|---|---|---|
| 1 | Reste-t-on sur Haiku 5.5 (scénario 1) ? | oui |
| 2 | Ajouter les modèles ouverts du § 11 et 9 demandes au banc de l'étude 21 ? | oui, joués par le chef chez Scaleway et Hetzner (plafond de 1 €), données fictives |
| 3 | Les modèles chinois sont-ils permis ? | par leurs poids seulement (Apache 2.0 ou MIT) ; leurs API sont exclues |
| 4 | Règle de licence (Apache 2.0 ou MIT sans clause, version figée) ? | oui, c'est une décision |
| 5 | Offres gratuites interdites en production ? | oui : le banc seulement, données fictives |
| 6 | Le scénario 3 reste-t-il soumis aux déclencheurs de l'étude 21 ? | oui : aucune location |
| 7 | Vérifier un hébergeur au Maroc ? | pas maintenant (déclencheur A ou C seulement) |
| 8 | U6 et U7 entrent-ils au module IAG ? | comme pistes sans numéro, avec le blocage des noms d'élèves |
| 9 | Rouvrir l'aide aux élèves (U4) ? | non : reste conditionnelle |
| 10 | Si Qwen4 chez Hetzner réussit le banc en français, préférer le scénario 2 (≈ 14 MAD) au scénario 1 (≈ 24 MAD) ? | à décider après le banc et l'avis du juriste (C-1) |

Plus aucune question en attente.

## Pour plus tard (IAG), sans correction

Deux constats faits dans le code en écrivant le § 7.1 bis, à la demande du coordinateur (24 déc.). Rien n'a été corrigé. `IAG-ia.md` n'a pas encore de liste « pour plus tard » : le coordinateur les y reporte s'il le juge bon.

- **Une seule clé d'IA pour tout le serveur** (`IA_CLE`, `backend/services/ia/client.js`). Une clé par école, et le plafond de dépense par école qu'elle donnerait chez le fournisseur, demandent du code (QJE-07, et QJE-16 pour l'interrupteur).
- **Tout code 429 s'affiche « Le service d'IA est saturé : réessayez dans quelques minutes »** (même fichier). Le message est trompeur quand le 429 vient d'un plafond de dépense mensuel atteint : réessayer ne sert à rien avant le mois suivant.

## État laissé

- État pour `suivi.md` (le coordinateur le reporte) : étude des modèles d'IA ouverts → **conclusions acceptées par le chef (24 déc., 14 h 32), banc à jouer par le chef** ; PR #649 ouverte, CI verte sur `98148343` ; le commit des réponses est local, à pousser.
- Pour `decisions.md` (le coordinateur l'inscrit) : les dix réponses ci-dessus.
- Vérification de 10 h 28 (coordinateur « Coordination Planner, PR #557 ») : sections 0 à 14 présentes, dix questions au § 12.
- L'étape 2 d'IAG-02 **n'a pas été commencée ici** (AGENTS.md, point 13 : autre fonction). Le coordinateur garde son prompt de départ pour une nouvelle session.
- Le fichier du module IAG n'a pas changé ici : l'inscription de U6 et U7 comme pistes revient au coordinateur (réponse 8).

## Reste à faire, dans l'ordre

1. Pousser le commit des réponses sur la PR #649 (le chef, ou le coordinateur de VS Code sur sa délégation), relecture du coordinateur, puis fusion.
2. Le coordinateur reporte les dix réponses dans `decisions.md` et inscrit U6 et U7 comme pistes sans numéro dans `IAG-ia.md`.
3. Le chef joue le banc (étude 21, annexe A, plus le § 11 de cette étude), avec des données fictives, un jeton Hetzner plafonné à 1 € et le million de jetons gratuit de Scaleway, puis remplit les résultats.
4. Après le banc et l'avis du juriste (C-1) : le chef tranche entre scénario 1 et scénario 2 (réponse 10). Le scénario 2 demanderait un plan court dans QJE-07 (deux fournisseurs à la fois).

## Commandes pour le chef de projet

```powershell
git -C "C:\Users\clusa\Desktop\Github Project\travaux-planner\iag-modeles-ouverts" push origin etude/iag-modeles-ouverts
& "C:\Users\clusa\AppData\Local\Microsoft\WinGet\Packages\GitHub.cli_Microsoft.Winget.Source_8wekyb3d8bbwe\bin\gh.exe" pr checks 649 --repo Claude20022002/Planner --watch
```

## Prompt de reprise

```text
Tu reprends l'étude des modèles d'IA ouverts (module IAG, suite de l'étude 21), sur la branche
etude/iag-modeles-ouverts, dans le dossier travaux-planner\iag-modeles-ouverts (PR #649).
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, docs/plan/modules/IAG-ia.md,
docs/etude-marche/21-modele-ia-gestion.md, l'étude docs/etude-marche/modeles-ia-ouverts-2026-12.md
et cette fiche (docs/sessions/2026-12-24-etude-iag-modeles-ouverts.md).
Fait : étude complète (d2487cc8, puis Hetzner et Bank Al-Maghrib en c2bfa095) ; PR #649 ouverte, CI verte ;
le 24 déc. entre 14 h 27 et 14 h 32, le chef a accepté les dix réponses du § 12 comme proposé
(Haiku 5.5 reste ; banc élargi joué par le chef ; poids chinois seuls ; Apache 2.0 ou MIT ; pas d'offre
gratuite en production ; aucune location ; Maroc plus tard ; U6 et U7 en pistes ; U4 reste conditionnelle ;
scénario 2 tranché après le banc et le juriste). Réponses reportées au § 12 et transmises au coordinateur.
Reste : push du commit des réponses et fusion de #649 ; decisions.md et les pistes U6/U7 par le coordinateur ;
puis le banc, joué par le chef seul. Si le chef apporte ses résultats, les reporter dans l'étude
(un tableau par modèle, la grille de l'étude 21) et rédiger la recommandation finale entre les scénarios 1 et 2.
Règles : aucun code (étude seule) ; aucun chiffre supposé, chaque chiffre a sa source datée ;
aucune donnée d'élève envoyée à l'IA ; questions avant toute supposition ; fiche de session à jour
en fin de session ; suivi.md non modifié ; jamais de git push ; aucun co-auteur dans les commits.
```
