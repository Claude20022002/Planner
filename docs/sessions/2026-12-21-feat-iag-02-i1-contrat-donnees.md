# Session du 2026-12-21 · IAG-02 (étape 1, lot C) · `feat/iag-02-i1-contrat-donnees`

| | |
|---|---|
| Fait par | session Claude « studio » (Claude Opus 5.5), mission d'équipe « studio de planification » |
| Chantier | IAG (avec EDT, bloc C) |
| Dossier de travail | `travaux-planner\iag-02-i1` |
| Dernier commit | voir `git log` : la fiche suit `1516a689` |

## Objectif de la session

Lot C de la fiche d'équipe (`docs/plan/missions/studio-planification-equipe.md`, branche `doc/coordination-2026-12-14-soir`) : IAG-02, étape 1 (contrat des données, pseudonymisation, envois déclarés, client simulé seulement). Aucun appel à un vrai fournisseur.

## Plan

[IAG-02](../conception/ia/iag-02-assistant-planification.md), § 9 (étape 1), questions 3, 5, 19, 21 et 36, § 4 (« Ce qui part chez le fournisseur »). Visa du chef « tel quel » le 21 déc. vers 19 h 25 (`decisions.md`, branche de coordination).

**Écart de dossier** : le plan (§ 5) nomme `backend/services/assistantPlanification/` et `backend/tests/assistantPlanification/` ; la fiche d'équipe nomme `backend/services/ia/assistant/` et `backend/tests/ia-assistant/`. J'ai suivi la fiche (décision de structure du coordinateur), à confirmer à la relecture.

## Fait

- `1516a689` :
  - `intentions.js` : liste fermée (les onze intentions du § 4), schéma de lecture. Il garde les seuls champs connus, refuse toujours un motif (`raison`), rejette un repère inventé, une date qui n'existe pas, une période à l'envers, plus de cinq intentions ; une réponse rejetée donne une question.
  - `consigne.js` : consigne fixe, sans donnée de l'école ; la demande entre balises neutralisées.
  - `pseudonymiser.js` : repères ENS, GRP, FIL ; un homonyme donne un repère qui porte tous les identifiants ; courriels et téléphones retirés ; un nom d'étudiant bloque l'envoi.
  - `envoi.js` : aperçu exact, puis envoi de cet aperçu, hors transaction. Une transaction passée par erreur est refusée.
  - `annuaire.js` : noms seulement, sans courriel, téléphone ni identifiant d'étudiant.
  - Registre des traitements : ligne T-24 et son détail.

## Vérifié

- `backend/tests/ia-assistant` : **40 tests verts sur 40** (R-C1 « aucun nom ne part » 13, intentions et pièges 16, sans transaction 4, pseudonymisation et annuaire 7).
- **Les tests mordent** : sans le détecteur d'étudiants, 7 échecs ; sans le retrait des téléphones, 1 échec (copie de travail restaurée, jamais commitée).
- Les tests ont trouvé deux défauts, corrigés avant le commit : un homonyme ne gardait qu'un identifiant ; « 2035-02-30 » passait pour une date (JavaScript la lit comme le 2 mars).
- Lint propre, lignes de 160 caractères au plus, `verifier-sensible` propre.
- **Aucun appel réel** : seul `definirClientIa` (client simulé) est appelé, dans les tests.

## Questions

Envoyées le 21 déc. à la session « Coordination Planner, PR #557 », qui a répondu qu'elle n'est plus coordinatrice (avis seulement, d'accord avec les propositions 1 et 3). **À trancher par le coordinateur actif :**

| N° | Question | Proposition | État |
|---|---|---|---|
| 1 | Envois déclarés : la fiche dit « `docs/conformite/envois-sortants.md` (créé) », mais la liste publique d'EP-13 est `docs/envois-sortants.md`, que vise le plan | m'attribuer `docs/envois-sortants.md` et y coller la section ci-dessous ; ne pas créer de second fichier. La ligne de démarrage de `resumeEnvois.js` attend l'activation (I3) | ouverte |
| 2 | Journal de sécurité : les événements `assistant_*` demandent `journalSecurite.js` (liste fermée), hors de mes fichiers | le faire viser (chef ou coordinateur) : trois noms ajoutés à `EVENEMENTS` (`assistant_envoi_bloque`, `assistant_carte_appliquee`, `assistant_carte_ignoree`) ; d'ici là, `preparerEnvoi` rend l'événement sans le texte et le test le vérifie, l'écriture vient à I3 | ouverte |
| 3 | Dossier : fiche ou plan | fiche (voir « Plan ») | à confirmer |
| 4 | Règles du détecteur : nom complet, ou nom seul avec une majuscule et qui n'est pas celui d'un enseignant ; un prénom seul ne bloque pas | les garder ; un prénom seul bloquerait trop de phrases | ouverte |
| 5 | Taille d'une demande | 2 000 caractères au plus (le plan dit « plafonnée » sans chiffre) | ouverte |
| 6 | Phrase du contrat d'utilisation (question 36) | variante A du plan, § 4, remise au chef telle quelle ; où vit le contrat reste une question au chef | au chef |

### Section prête pour `docs/envois-sortants.md` (question 1)

```markdown
### Assistant de planification par IA (IAG-02, pas encore activé)

| | |
|---|---|
| Déclenché par | le responsable de planification qui écrit une demande dans l'assistant du studio, puis l'envoie après avoir vu l'aperçu |
| Actif | **pas encore** : le code prépare l'envoi et le teste sur un client simulé. Il ne s'activera qu'avec le fournisseur choisi (QJE-07) et l'interrupteur de l'école (QJE-16), éteint par défaut, en plus de `IA_CLE`, `IA_MODELE` et `IA_URL` |
| Destinataire | `IA_URL` (ou `api.anthropic.com` si `IA_FOURNISSEUR=anthropic`) |
| Données | la demande **après pseudonymisation** : noms d'enseignants, de groupes et de filières remplacés par des repères (ENS-1, GRP-1, FIL-1), courriels et téléphones retirés ; la date du jour, les bornes de l'année, la liste des repères cités. Le reste de la phrase part tel quel : l'aperçu le dit avant l'envoi |
| Ne part pas | un nom ou un identifiant d'étudiant (une demande qui en contient est **bloquée** : rien ne part) ; un nom d'enseignant ; le motif d'une indisponibilité saisi dans Planner ; l'emploi du temps ; la table des repères ; la clé |
| Raison | comprendre la demande ; les calculs et les propositions se font sur le serveur de Planner |
| Pour l'éteindre | l'interrupteur de l'école (QJE-16), ou laisser `IA_CLE` vide |
| Code | `backend/services/ia/assistant/` (`pseudonymiser.js`, `consigne.js`, `envoi.js`), `backend/services/ia/client.js` |
```

### Phrase du contrat, pour le chef (IAG-02, § 4, variante A, sans avis juridique)

« L'établissement est informé que l'assistant de planification, lorsqu'il est activé, lit les emplois du temps de l'établissement pour répondre aux demandes du personnel de planification. Pour comprendre une demande, il envoie à un fournisseur d'intelligence artificielle le texte de la demande et, lorsque la personne en joint un, le texte de la pièce jointe, dans lesquels les noms d'enseignants sont remplacés par des repères (pseudonymes) ; aucun nom, coordonnée ni donnée d'étudiant n'est envoyé. Le fournisseur est lié à Planner par un contrat de sous-traitance [à n'employer qu'une fois QJE-07 fait]. L'établissement peut désactiver cette fonction à tout moment. »

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : IAG-02 → étape 1 commitée ; envois déclarés et événements du journal en attente des questions 1 et 2.
- Lot B (EDT-09 E1) : rendu au rendez-vous R-B1 (`feat/edt-09-e1-verdict`, `09776a26`).

## Reste à faire, dans l'ordre

1. Réponses aux questions 1 et 2 : coller la section dans `docs/envois-sortants.md` ; ajouter les trois événements au journal si le fichier est attribué.
2. Relecture croisée de Cursor, puis du coordinateur (R-C1).
3. I2 (cache et périmètre) revient à Codex selon la fiche (vague 2).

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
Fait : intentions, consigne, pseudonymisation, envoi hors transaction, annuaire, registre T-24 ; 40 tests verts.
Reste : section de docs/envois-sortants.md et événements du journal, selon les réponses aux questions 1 et 2.
Règles : aucun appel à un vrai fournisseur ; client.js, journalSecurite.js et envois-sortants.md seulement
s'ils sont attribués ; pas de push ; aucun co-auteur ; suivi.md non modifié.
```
