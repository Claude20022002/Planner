# STA · Stages et alternance

**Objet** :
- offres de stage ;
- conventions et tuteur ;
- présence en entreprise ;
- jalons de l'apprentissage ;
- insertion des diplômés.

C'est un besoin réel des lycées professionnels, des CFA et de la formation professionnelle, presque sans outil selon l'inventaire.

**Hors module** :
- la formation continue et ses financeurs (FOR) ;
- l'assiduité en classe (EDT, VSC-03).

**Tables possédées** : offres, conventions de stage, tuteurs, présence en entreprise (à concevoir).

**Origine** : inventaire du 11 novembre (besoin L), décision du 13 novembre.

## Ce qui existe

- **Branche `b/offres-stage`**, jamais fusionnée (dernier commit `2efd772` : « onglet Offres et partage d'une offre par son lien »). Il reste à décider de la reprendre ou de la fermer : c'est STA-01, ancienne COU-07.
- **Absent** : conventions, tuteurs, présence en entreprise.

## Actions par rôle

Recopié du [parcours et applications](../parcours-et-applications.md), § 5, validé par le chef le 4 déc. Ce que le module apporte à l'administration est vendu ; les actions des rôles sont gratuites pour la personne. ★ : l'action existe aussi sans le module, sous sa forme simple (§ 4 du document).

- **Vendu** : oui.
- **Scolarité, administration** : offres, conventions, tuteurs, suivi.
- **Enseignant** : suivre et noter ses stagiaires.
- **Étudiant** : chercher une offre, déposer convention et rapport.
- **Parent** : —

## Fonctions

| ID | Fonction | Ancien nom | Étape | Taille | Dépend de | État |
|---|---|---|---|---|---|---|
| STA-01 | Offres de stage (espace Carrière) : reprendre ou fermer `b/offres-stage` | COU-07, S-1 | 3 | M | — | prête à fusionner : PR #230 (`feat/sta-01-offres-stage`), en attente de la CI complète (Parcours de démonstration) |
| STA-02 | Conventions de stage, tuteur, présence en entreprise, jalons de l'apprentissage | — | 7 | M | STA-01, FOR-01 | reporté (étape 7, feuille de route du 21 nov. ; la parité du 17 nov. la reprenait) |
| STA-03 | Avis de stage (entreprise, poste, note, photo, consentement) et idées de projet (dont trois proposées par le service d'IA de Planner), venus de StudyLib | — | 3 | M | STA-01, EDT-04 | en revue : [plan](../../conception/stages/sta-03-avis-idees.md), PR #373 (`feat/sta-03-avis-idees`) ; écrite sans `OffreStage`, la fusion de #230 (STA-01) n'attend pas pour la relecture |
| STA-04 | Anciens élèves : annuaire des diplômés qui l'acceptent, sans aucune coordonnée | — | 7 | M | aucune : l'annuaire ne dépend ni de STA-01 (offres d'emploi) ni de DOC-02 (pastille « diplôme vérifié »), tous deux hors de cette livraison | en revue : [plan](../../conception/stages/sta-04-anciens-eleves.md), issue #398 (`feat/sta-04-anciens-eleves`) |

## Critères de « terminé »

- **STA-02** : une convention signée ne se modifie plus ; la présence en entreprise alimente l'assiduité de l'apprenant sans ressaisie.
- **STA-03** : un avis ne paraît qu'avec le consentement daté de son auteur ; rien d'identifiant ne part à l'IA, et aucun nom d'école n'est dans le prompt ; 404 hors de l'école, avec un test à deux écoles.
- **STA-04** : une fiche ne paraît qu'avec le consentement daté de son auteur ; la vue ne porte ni coordonnée ni identifiant de compte ; retrait et anonymisation invisibles, avec un test à deux écoles.

## Références

- [Inventaire du 11 novembre, rapport](<../../etude-marche/reports/Outils scolaires et besoins par pays.md>) : besoin L.
- Ancienne place de STA-01 : [COU](COU-espace-de-cours.md).
