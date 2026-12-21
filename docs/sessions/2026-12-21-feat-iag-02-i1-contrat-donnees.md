# Session du 2026-12-21 · IAG-02 (étape 1, lot C) · `feat/iag-02-i1-contrat-donnees`

| | |
|---|---|
| Fait par | session Claude « studio » (Claude Opus 5.5), mission d'équipe « studio de planification » |
| Chantier | IAG (avec EDT, bloc C) |
| Dossier de travail | `travaux-planner\iag-02-i1` |
| Dernier commit | voir `git log` : correction de R-C2 après `54e0c99e` |

## Objectif de la session

Lot C de la fiche d'équipe (`docs/plan/missions/studio-planification-equipe.md`, branche `doc/coordination-2026-12-14-soir`) : IAG-02, étape 1 (contrat des données, pseudonymisation, envois déclarés, client simulé seulement). Aucun appel à un vrai fournisseur. Puis les corrections demandées par le coordinateur après R-C1 (`decisions.md`, `20014c19`).

## Plan

[IAG-02](../conception/ia/iag-02-assistant-planification.md), § 9 (étape 1), questions 3, 5, 8, 19, 21 et 36, § 4 (« Ce qui part chez le fournisseur »), § 5. Visa du chef « tel quel » le 21 déc. vers 19 h 25.

## Fait

- `1516a689` : intentions (liste fermée et schéma), consigne fixe anti-injection, pseudonymisation, envoi hors transaction, annuaire sans coordonnées, registre des traitements (T-24).
- `54e0c99e` : fiche de session (R-C1).
- Correction de R-C2 (commit qui suit) :
  1. **Dossier du plan** : `backend/services/assistantPlanification/` et `backend/tests/assistantPlanification/` (`git mv` depuis `ia/assistant` et `ia-assistant`, imports suivis).
  2. **Envois déclarés** : section « Assistant de planification par IA » dans `docs/envois-sortants.md` (liste d'EP-13) ; aucun second fichier.
  3. **Journal de sécurité** : `assistant_envoi_ia`, `assistant_envoi_bloque`, `assistant_carte_appliquee` ajoutés à `EVENEMENTS` (`journalSecurite.js`, attribué pour cela) ; `envoyerAuFournisseur` rend l'événement d'un envoi réussi (longueur, repères, types d'intention, jetons, modèle), jamais le texte. `assistant_carte_ignoree`, hors du plan, n'est pas ajouté.
  4. **Demande plafonnée à 2 000 caractères** : refus en clair (« La demande fait 2 001 caractères : 2 000 au plus. Raccourcissez-la. »).

## Vérifié

- `backend/tests/assistantPlanification` : **45 tests verts sur 45** (R-C1 « aucun nom ne part » 13, intentions et pièges 16, sans transaction 4, pseudonymisation et annuaire 7, journal 5 : un test par événement, plus la liste fermée et le refus d'un événement hors du plan).
- **Les tests mordent** (série de R-C1) : sans le détecteur d'étudiants, 7 échecs ; sans le retrait des téléphones, 1 échec.
- Suite unitaire du serveur : 1 244 tests verts ; 7 suites ne se chargent pas sur ce poste (`@aws-sdk/client-s3` absent des `node_modules` partagés par jonction, les mêmes qu'au lot B), sans lien avec le lot ; la CI (`npm ci`) n'est pas concernée.
- Lint propre (`services/assistantPlanification`, `services/journalSecurite.js`, tests), lignes de 160 caractères au plus, `verifier-sensible` propre.
- `EVENEMENTS` est relue par `GET /journal-securite/evenements` (la liste grandit de trois noms) et par un test d'architecture, vert.

## Le détecteur de noms d'étudiants et son risque résiduel

Règle visée par le chef (21 déc., 20 h 37) : **un nom complet** (prénom et nom, dans les deux ordres, avec ou sans accents ni majuscules) **bloque l'envoi** ; **un nom de famille seul** le bloque s'il est écrit avec une majuscule et **n'est pas celui d'un enseignant** ; **un prénom seul ne bloque pas**.

Ce qui peut encore partir, et que la personne voit dans l'aperçu avant l'envoi :

- **un prénom d'étudiant seul** (« Yanis demande un créneau ») ;
- **un nom de famille seul écrit en minuscules**, ou **porté aussi par un enseignant** (la phrase est alors lue comme parlant de l'enseignant, et ce nom devient un repère d'enseignant) ;
- **un nom de famille de moins de trois lettres** écrit seul ;
- **un nom mal orthographié** ou un surnom, que la comparaison exacte ne reconnaît pas ;
- **tout le reste de la phrase**, dont un motif de santé que la personne écrirait elle-même.

Ces cas restent des données personnelles possibles chez le fournisseur ; l'aperçu le dit, la ligne T-24 du registre aussi. Un détecteur plus strict (prénom seul, noms approchés) bloquerait beaucoup de phrases ordinaires : à rouvrir si l'essai montre des fuites.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Envois déclarés : quel fichier | `docs/envois-sortants.md` (coordinateur, `20014c19`) | fait |
| 2 | Événements du journal | les trois du plan, `journalSecurite.js` attribué ; pas `assistant_carte_ignoree` | fait |
| 3 | Dossier : fiche ou plan | celui du plan | fait |
| 4 | Règles du détecteur | comme proposé (chef, 20 h 37) ; risque résiduel ci-dessus | fait |
| 5 | Taille d'une demande | 2 000 caractères, refus en clair | fait |
| 6 | Phrase du contrat | variante A gardée comme base, **à revoir par le juriste avant toute école réelle** ; rien à coder | chef |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : IAG-02 → étape 1 faite, à relire (R-C2).
- Lot B (EDT-09 E1, `feat/edt-09-e1-verdict`, `09776a26`) : relecture croisée de Cursor en cours ; branche non touchée.

## Reste à faire, dans l'ordre

1. Relecture croisée de Cursor, puis du coordinateur (R-C2).
2. En attendant la vague 2 : le plan de travail d'E2 (écrans en lecture) avec les guides du web moderne, sans commencer le code ; E2 attend la fusion d'EDT-03.

## Commandes pour le chef de projet

```powershell
git -C "C:\Users\clusa\Desktop\Github Project\travaux-planner\iag-02-i1" push -u origin feat/iag-02-i1-contrat-donnees
gh pr create --repo Claude20022002/Planner --base main --head feat/iag-02-i1-contrat-donnees --title "IAG-02 étape 1 : contrat des données de l'assistant (client simulé)" --fill
```

## Prompt de reprise

```text
Tu reprends IAG-02, étape 1 (lot C de la mission d'équipe « studio de planification »), sur la branche
feat/iag-02-i1-contrat-donnees, dans le dossier C:\Users\clusa\Desktop\Github Project\travaux-planner\iag-02-i1.
Lis d'abord AGENTS.md, docs/plan/equipe.md, la fiche d'équipe
(git show origin/doc/coordination-2026-12-14-soir:docs/plan/missions/studio-planification-equipe.md),
le plan docs/conception/ia/iag-02-assistant-planification.md (§ 4, § 9) et cette fiche
(docs/sessions/2026-12-21-feat-iag-02-i1-contrat-donnees.md).
Fait : intentions, consigne, pseudonymisation, envoi hors transaction, annuaire, registre T-24,
section de docs/envois-sortants.md, trois événements du journal ; 45 tests verts.
Reste : relecture de R-C2.
Règles : aucun appel à un vrai fournisseur ; client.js jamais ; pas de push ; aucun co-auteur ; suivi.md non modifié.
```
