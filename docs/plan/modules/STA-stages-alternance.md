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

Tout le module visible sur le site est livré et fusionné dans `main` le 6 décembre 2026 : offres de stage (#230), conventions et tuteur (#400), avis de stage et idées de projet (#373), annuaire des anciens (#399).

- **Absent** : la présence en entreprise et les jalons de l'apprentissage (lot 2 de STA-02, après FOR-01) ; le PDF signé (DOC) ; la part mobile de l'annuaire des anciens (STA-04, après BIB-10).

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
| STA-01 | Offres de stage (espace Carrière) : reprendre ou fermer `b/offres-stage` | COU-07, S-1 | 3 | M | — | livrée : PR #230, fusionnée le 6 décembre (`69a6f158`) |
| STA-02 | Conventions de stage, tuteur, présence en entreprise, jalons de l'apprentissage | — | 7 | M | STA-01, FOR-01 | lot 1 livré : conventions et tuteur, [plan](../../conception/stages/sta-02-conventions.md), PR #400 fusionnée le 6 décembre (`7b9b0d4f`, migration 0105) ; lot 2 (présence et jalons) à faire, dès que FOR-01 existe |
| STA-03 | Avis de stage (entreprise, poste, note, photo, consentement) et idées de projet (dont trois proposées par le service d'IA de Planner), venus de StudyLib | — | 3 | M | STA-01, EDT-04 | livrée sur le site : [plan](../../conception/stages/sta-03-avis-idees.md), PR #373 fusionnée le 6 décembre (`f3269747`) ; part mobile prête : PR #411 (avis et idées lus sur l'API interne, photo comprise), en attente de relecture |
| STA-04 | Anciens élèves : annuaire des diplômés qui l'acceptent, sans aucune coordonnée | — | 7 | M | aucune : l'annuaire ne dépend ni de STA-01 (offres d'emploi) ni de DOC-02 (pastille « diplôme vérifié »), tous deux hors de cette livraison | livrée : [plan](../../conception/stages/sta-04-anciens-eleves.md), PR #399 fusionnée le 6 décembre (`0bed7340`) ; la part mobile attend BIB-10 |
| STA-05 | Mon stage : déclaration, suivi, échanges, rapport PDF et présentation PPTX | — | 3 | L | STA-02, VSC-15b | lot A serveur fusionné (#570, `a7549827`, migration 0124) ; lot B site écrit en local sur `feat/sta-05-site`, avec la liste du référent (vue limitée hors filière), le parcours aligné (`plusJours` exporté) et le bouton Fermer hors du titre de la fiche ; lot C application ensuite. [Plan](../../conception/stages/sta-05-mon-stage.md) visé le 18 déc. Lot D validé par le chef le 28 déc. (D1 après #714 et #726, le reste à la fin d'un chantier) : états d'avancement, dates limites de l'école, stage sur le téléphone de l'étudiant (il reprend le lot C), [plan](../../conception/stages/sta-05-lot-d-avancement.md) |

## Critères de « terminé »

- **STA-02** : une convention signée ne se modifie plus ; la présence en entreprise alimente l'assiduité de l'apprenant sans ressaisie. *Première moitié tenue par le lot 1 : une convention signée ne se modifie plus (409 `CONVENTION_SIGNEE`, testé). La seconde attend le lot 2 et FOR-01.*
- **STA-03** : un avis ne paraît qu'avec le consentement daté de son auteur ; rien d'identifiant ne part à l'IA, et aucun nom d'école n'est dans le prompt ; 404 hors de l'école, avec un test à deux écoles.
- **STA-04** : une fiche ne paraît qu'avec le consentement daté de son auteur ; la vue ne porte ni coordonnée ni identifiant de compte ; retrait et anonymisation invisibles, avec un test à deux écoles.
- **STA-05** : l’étudiant d’une convention signée dépose rapport et présentation, relit le reçu après coupure ; le référent lit les contenus ; hors portée, 404 ; purge 90 jours après la clôture.

## Références

- [Inventaire du 11 novembre, rapport](<../../etude-marche/reports/Outils scolaires et besoins par pays.md>) : besoin L.
- Ancienne place de STA-01 : [COU](COU-espace-de-cours.md).
