# Périmètre

Cette partie dit ce que le produit couvre, l'ordre de travail fixé par le chef en décembre, ce qui reste hors du produit, et les conditions légales à remplir avant toute donnée réelle de mineur.

## Dans le produit

- Le socle : comptes, douze rôles et leurs habilitations, établissement (identité, réglages, interrupteurs de fonctions), journal, notifications.
- Les modules de la partie 6, dans l'ordre des étapes : planification (moteur et studio), vie scolaire (appel, absences, notes, évaluations, crédits et jurys), espace de cours, bibliothèque, quiz, jeux, assistant à l'IA, application mobile, finance, admissions, documents vérifiables, stages, personnel et paie, formation continue.
- Les canaux : le site web de l'application, l'application mobile (Expo), le site vitrine public (Astro).
- L'exploitation : déploiement par conteneurs, sauvegarde nocturne chiffrée, supervision, mise à jour avec retour arrière.

## Le cap en vigueur (24 déc. 2026)

Le chef a fixé l'ordre du travail du 9 au 24 décembre (annexe D) :

1. L'application mobile d'abord. La version C est l'application mobile (12 déc.). Elle sert l'étudiant, puis l'enseignant (MOB-16, MOB-23). La version B est en pause, et la version A s'arrête là où elle en est.
2. Le studio de planification ensuite. C'est « le même studio que nOS, dans le style de Planner » (12 déc.), précisé par un avenant visé le 21 déc. Le bloc C est rouvert par exception jusqu'à la fin de l'étape E3 (24 déc.).
3. La planification avec l'IA. L'assistant (IAG-02) propose, l'utilisateur garde la main : la proposition passe par le lot du studio, et l'utilisateur l'applique lui-même (partie 8).

Pendant ce temps, la sécurité (QUA-19) continue à part, sans prendre la place du mobile. Le solveur a mesuré trois pistes d'optimisation le 24 déc. (MOT-14 : P1, P2, P3), aucune n'est retenue (partie 9).

## Hors du produit (décisions en vigueur)

| Sujet | Décision | Source |
|---|---|---|
| Vente et prix | gelés : on prépare, on ne publie pas ; aucune grille de prix dans ce document | `docs/plan/README.md`, § 7 ; `decisions.md` |
| Paiements en ligne, échanges avec l'État (au-delà d'un connecteur), groupes et réseaux, services annexes, stocks | modules reportés aux étapes 6 et 7 | `docs/plan/README.md`, § 2 |
| Une autre langue d'interface que le français, l'anglais et l'arabe | non prévue | EP-11 (décision du 17 nov.) |
| Données de santé | module facultatif, éteint par défaut, ouvert après le dossier de l'autorité de protection des données de l'école | `docs/plan/conformite.md`, § 9 |
| Un service d'IA qui reçoit des données d'élève | interdit : l'IA ne reçoit jamais de donnée d'élève, et sa sortie est relue par l'enseignant | `docs/envois-sortants.md` |
| Outils de l'État d'un pays précis | un connecteur par pays, jamais écrit en dur | EP-18 |

Table: Ce qui reste hors du produit, et la décision qui le fixe.

## Conditions légales avant toute donnée réelle de mineur

Aucune donnée réelle de mineur n'est confiée à Planner avant :

1. le contrat de sous-traitance ;
2. le dossier de l'autorité de protection des données de l'école (au Maroc, la CNDP) ;
3. le test d'intrusion (fonction EXP-08).

Au 11 décembre, aucune des trois n'était faite (`docs/plan/conformite.md`, § 9). Le pilote travaille donc sur des données fictives ou sur des données de personnes adultes consentantes, selon ce que le juriste du chef confirmera.

Au 24 décembre, le suivi de la coordination indique encore « à faire » pour EXP-08 (test d'intrusion et de charge) et « gelé » pour VEN-05 (contrats). La condition reste en vigueur. Planner est en production depuis le 18 décembre (partie 10), et cette installation y est soumise comme toute autre.

## Ce que ce document ne contient pas

Les prix, les contrats, les données d'une école réelle, le détail du code (il vit dans `docs/conception/`), et le protocole de l'essai de charge (il aura son propre plan).

## Conclusion

Le produit couvre le socle, les modules de la partie 6, trois canaux et l'exploitation. En décembre, le travail suit l'ordre du chef : le mobile, puis le studio, puis la planification avec l'IA. La vente, les prix et plusieurs modules restent hors du produit. Tant que le contrat de sous-traitance, le dossier de l'autorité de protection des données et le test d'intrusion manquent, Planner ne reçoit aucune donnée réelle de mineur, y compris sur l'installation en production. La partie 5 décrit les rôles qui utilisent le produit.
