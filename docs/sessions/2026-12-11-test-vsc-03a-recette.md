# Session du 2026-12-11 · VSC-03a · `test/vsc-03a-recette`

| | |
|---|---|
| Fait par | Claude (Sonnet 5.5) |
| Chantier | VSC (vie scolaire) |
| Dossier de travail | `..\travaux-planner\vsc-03a-recette` |
| Dernier commit | `8e668456` (rapport) ; la fiche est dans le commit suivant |

## Objectif de la session

Recette de bout en bout de VSC-03a (justificatifs d'absence), **sans code** : téléphone, site de la scolarité, refus. Question
du chef de 19 h 05 : que reçoit `POST /api/justificatifs` quand le téléphone envoie un fichier.

## Plan

Rapport : [vsc-03a-recette.md](../conception/vie-scolaire/vsc-03a-recette.md). Aucun correctif sur cette branche ; plans courts des deux
défauts dans le § 5 du rapport, à viser par le coordinateur avant `fix/vsc-03a-lecture-fichier`.

## Fait

- `8e668456` : rapport de recette (téléphone, site, refus, défauts D-1 et D-2, écart d'impression, questions Q-1 à Q-4).
- Avant la recette, à la demande du coordinateur : correctif de la CI de la PR #492, sur `fix/uix-arabe-hors-selecteur`
  (commit `0df3251b`, voir la fiche de cette branche, section « Second correctif »).
- Hors dépôt (aucune écriture hors des deux fichiers permis) : captures dans `..\travaux-planner\hors-depot\vsc-03a-recette\` (téléphone,
  site, journal du relais).

## Vérifié

- **Téléphone** (émulateur, Expo Go 58) : PDF **OK** (201, 55 448 octets) ; PDF au nom avec espaces et `%` **OK** ; photo **échoue** : le
  serveur reçoit 14 octets « File not found » (lecture `fetch(uri)` en 404, jamais contrôlée). Cause et mesures : rapport § 2.1.
- **Site** : file, image, PDF téléchargé, refus avec motif (obligatoire, 300 caractères), décision partielle, 409, guichet (dont
  absence hors délai), pastille « Justifiée » à l'écran, page « Mes absences » : **tous OK**. Impression : écart (la feuille
  imprimée est vierge).
- **Refus** : 400 (type, PDF actif, nombre de séances), 413, 400 `DELAI_DEPASSE`, 400 `ABSENCE_NON_JUSTIFIABLE`, 409 (déjà justifiée, 6e
  dépôt), 403 pour l'étudiant et l'enseignant sur la file et le guichet : **tous conformes**.
- Non fait : build natif, vrai téléphone, réseau coupé à l'écran, axe-core, arabe (rapport § 7).
- Aucun test automatique lancé (aucun code touché). `shared/fonctions.js` (drapeau local) **remis à l'état d'origine** avant le commit.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| Q-1 | « Justifiée à l'impression » : la page ou la feuille vierge ? Proposition : garder la feuille vierge, préciser la décision 9 | | ouverte |
| Q-2 | Bouton « Envoyer » actif après toute erreur ? Proposition : oui | | ouverte |
| Q-3 | D-1 aussi sur `envoyerPhotoStage` (STA-03) ? Proposition : oui | | ouverte |
| Q-4 | Photo sur un build natif avant la fusion de D-1 (chef) ? Proposition : oui | | ouverte |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : VSC-03a → recette faite, **2 défauts ouverts** (D-1 photo, D-2 bouton grisé) et 1
  écart de plan (impression), en attente du visa du coordinateur.
- Chantier VSC : le correctif `fix/vsc-03a-lecture-fichier` reste à ouvrir après visa.
- Banc d'essai de la recette arrêté (serveur, site, relais, Metro, émulateur, deux conteneurs Docker à moi) ; les dossiers
  `..\travaux-planner\vsc-03a-recette` (avec ses jonctions `node_modules`) et `..\travaux-planner\hors-depot` sont gardés.

## Reste à faire, dans l'ordre

1. Le coordinateur vise les plans D-1 et D-2 et répond à Q-1 à Q-4.
2. `fix/vsc-03a-lecture-fichier` depuis `origin/main` : D-1 puis D-2, un test de régression chacun (rapport § 5).
3. Le chef essaie la photo sur un build natif.
4. Rejouer la recette du téléphone (photo) avec le relais.

## Commandes pour le chef de projet

```powershell
# Recette
git -C "..\travaux-planner\vsc-03a-recette" push -u origin test/vsc-03a-recette
gh pr create --base main --head test/vsc-03a-recette --title "VSC-03a : recette de bout en bout (rapport)" --fill

# Correctif de la CI de #492 (la PR existe déjà)
git -C "..\travaux-planner\uix-arabe-hors-selecteur" push origin fix/uix-arabe-hors-selecteur
```

## Prompt de reprise

```text
Tu reprends VSC-03a (justificatifs d'absence) du chantier VSC. La recette de bout en bout est faite
(branche test/vsc-03a-recette, rapport docs/conception/vie-scolaire/vsc-03a-recette.md).
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, ce rapport et cette fiche
(docs/sessions/2026-12-11-test-vsc-03a-recette.md).
Fait : recette ; deux défauts, cause trouvée. D-1 : deposer (mobile/src/justificatifs/api.js:49) envoie le corps d'un fetch(uri) en
404 « File not found » (photo sous Expo Go, `%` dans le dossier de cache) ; D-2 : « Envoyer » reste grisé après une erreur.
Reste : une fois les plans visés par le coordinateur, corriger sur fix/vsc-03a-lecture-fichier, avec un test de régression par défaut.
Questions en attente : Q-1 à Q-4 de la fiche.
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push ;
aucune mention de Claude ou d'IA dans les commits et les PR.
```
