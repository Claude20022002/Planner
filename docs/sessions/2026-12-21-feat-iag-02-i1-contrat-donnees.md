# Session du 2026-12-21 · IAG-02 (étape 1, lot C) · `feat/iag-02-i1-contrat-donnees`

| | |
|---|---|
| Fait par | session Claude « studio » (Claude Opus 5.5), mission d'équipe « studio de planification » |
| Chantier | IAG (avec EDT, bloc C) |
| Dossier de travail | `travaux-planner\iag-02-i1` |
| Dernier commit | voir `git log` : fiche de R-C3 après la fusion de `origin/main` (`882daa11`) |

## Objectif de la session

Lot C de la fiche d'équipe (`docs/plan/missions/studio-planification-equipe.md`, branche `doc/coordination-2026-12-14-soir`) : IAG-02, étape 1 (contrat des données, pseudonymisation, envois déclarés, client simulé seulement). Aucun appel à un vrai fournisseur. Puis les corrections demandées par le coordinateur après R-C1 (`decisions.md`, `20014c19`), et celles de la relecture de #590 (Cursor puis coordinateur, 21 déc., 20 h 49 : rendez-vous R-C3).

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

- `8e8f9d1f` : corrections de R-C3 (commentaire du coordinateur sur #590) :
  1. **Identifiant de connexion et numéro d'étudiant** : l'annuaire les lit sur le serveur (`Users.identifiant`, `Etudiant.numero_etudiant`, joints par l'identifiant interne, qui n'est pas gardé) ; s'ils figurent dans la demande, l'envoi est bloqué (raison `identifiant_etudiant`), **même dans une adresse** (le contrôle a lieu avant le retrait des courriels). Ils ne partent jamais.
  2. **Nom collé** au prénom (`YanisBelkacemi`, `BelkacemiYanis`) ou à des chiffres (`BELKACEMI1842`, `1842Belkacemi`) : bloqué. Pour un nom d'étudiant, seules les lettres bornent le mot.
  3. **Espace et trait d'union** sont un même séparateur, qui peut manquer : `Dupont Martin`, `Dupont-Martin`, `DupontMartin`. Les repères d'enseignants, de groupes et de filières suivent la même règle.
  4. **Un test par forme de contournement** dans `aucun-nom-ne-part.test.js` (prénom puis nom, nom puis prénom, nom seul avec majuscule, sans accents, casse mêlée, ponctuation collée, texte d'une pièce collé, nom composé, nom en deux mots, nom collé au prénom, nom collé à des chiffres, identifiant, numéro), formes déjà bloquées comprises ; et un test pour chacun des cas que la règle du chef accepte. Client simulé, zéro envoi.
  5. **Courriel sans point dans le domaine** (`scolarite@localhost`) : retiré ; un test.
- `882daa11` : fusion simple de `origin/main` (E1 d'EDT-09, #589, et les commits du jour), sans conflit.

## Vérifié

- **R-C3** : `backend/tests/assistantPlanification` : **81 tests verts sur 81**, avant et après la fusion de `origin/main`. **Les tests mordent** : chaque correction retirée seule fait échouer ses tests (séparateur d'origine : 7 échecs ; bornes avec chiffres : 2 ; sans détection d'identifiant : 7 ; courriel avec point obligatoire : 1), fichier restauré ensuite. Suite unitaire du serveur après la fusion : 1 337 tests verts ; les mêmes 7 suites ne se chargent pas (`@aws-sdk/client-s3`). Lint propre, lignes de 160 caractères au plus, `verifier-sensible` propre.
- R-C2 : `backend/tests/assistantPlanification` : **45 tests verts sur 45** (R-C1 « aucun nom ne part » 13, intentions et pièges 16, sans transaction 4, pseudonymisation et annuaire 7, journal 5 : un test par événement, plus la liste fermée et le refus d'un événement hors du plan).
- **Les tests mordent** (série de R-C1) : sans le détecteur d'étudiants, 7 échecs ; sans le retrait des téléphones, 1 échec.
- Suite unitaire du serveur : 1 244 tests verts ; 7 suites ne se chargent pas sur ce poste (`@aws-sdk/client-s3` absent des `node_modules` partagés par jonction, les mêmes qu'au lot B), sans lien avec le lot ; la CI (`npm ci`) n'est pas concernée.
- Lint propre (`services/assistantPlanification`, `services/journalSecurite.js`, tests), lignes de 160 caractères au plus, `verifier-sensible` propre.
- `EVENEMENTS` est relue par `GET /journal-securite/evenements` (la liste grandit de trois noms) et par un test d'architecture, vert.

## Le détecteur de noms d'étudiants et son risque résiduel

Règle visée par le chef (21 déc., 20 h 37) : **un nom complet** (prénom et nom, dans les deux ordres, avec ou sans accents ni majuscules) **bloque l'envoi** ; **un nom de famille seul** le bloque s'il est écrit avec une majuscule et **n'est pas celui d'un enseignant** ; **un prénom seul ne bloque pas**. Depuis R-C3 : séparateur absent, trait d'union ou espace indifférents, nom collé à des chiffres, **identifiant de connexion et numéro d'étudiant** bloquent aussi. Les variantes sans séparateur (`ElAmrani` pour « El Amrani ») **sont détectées** : elles ne figurent donc pas parmi les risques.

Ce qui peut encore partir, et que la personne voit dans l'aperçu avant l'envoi :

- **un prénom d'étudiant seul** (« Yanis demande un créneau ») ;
- **un nom de famille seul écrit en minuscules**, ou **porté aussi par un enseignant** (la phrase est alors lue comme parlant de l'enseignant, et ce nom devient un repère d'enseignant) ;
- **un nom de famille de moins de trois lettres** écrit seul ;
- **la moitié d'un nom composé** écrite seule (« Martin » pour « Dupont-Martin ») ;
- **un identifiant ou un numéro de moins de quatre caractères** (plus court, il se confondrait avec une salle ou une heure), et un identifiant ou un numéro **tronqué** ou mal recopié ;
- **un nom collé à un autre mot que le prénom** (« LeTDdeBelkacemi ») ;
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
| 7 | R-C3 : identifiants, noms collés, séparateurs, courriel sans point | corrigés (`8e8f9d1f`) | à relire |
| 8 | Seuil de quatre caractères pour un identifiant ou un numéro | proposé ; au coordinateur | coordinateur |
| 6 | Phrase du contrat | variante A gardée comme base, **à revoir par le juriste avant toute école réelle** ; rien à coder | chef |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : IAG-02 → étape 1 faite, corrections de R-C3 commitées, à relire (#590).
- Lot B (EDT-09 E1, `feat/edt-09-e1-verdict`, `09776a26`) : relecture croisée de Cursor en cours ; branche non touchée.

## Reste à faire, dans l'ordre

1. Relecture de R-C3 par le coordinateur ; le chef pousse ensuite (#590 existe déjà).
2. **Pour I3 (non bloquant ici)** : charger l'annuaire hors de toute transaction ; ligne propre dans `resumeEnvois.js` à l'activation.
3. EDT-09 E2 : plan de travail rédigé hors du dépôt (brouillon dans le dossier temporaire de la session), en attente de l'accord du coordinateur sur son emplacement ; le code attend la fusion d'EDT-03.

## Commandes pour le chef de projet

**Après la relecture de R-C3 par le coordinateur seulement.** La PR #590 existe : le push la met à jour.

```powershell
git -C "C:\Users\clusa\Desktop\Github Project\travaux-planner\iag-02-i1" push origin feat/iag-02-i1-contrat-donnees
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
section de docs/envois-sortants.md, trois événements du journal ; corrections de R-C3 (identifiant et numéro
d'étudiant, noms collés, séparateurs, courriel sans point), origin/main fusionnée ; 81 tests verts.
Reste : relecture de R-C3 (#590) ; pour I3, l'annuaire hors de toute transaction.
Règles : aucun appel à un vrai fournisseur ; client.js jamais ; pas de push ; aucun co-auteur ; suivi.md non modifié.
```
