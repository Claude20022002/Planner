# Acteurs et rôles

Cette partie présente les douze rôles d'une école, la règle qui décide de ce que chacun voit, l'état de leur mise en œuvre et les acteurs extérieurs à l'école.

## Les douze rôles

Les droits sont ceux de la conception d'administration ADM-01 (`docs/conception/administration/adm-01-roles-habilitations.md`). Un compte porte un ou plusieurs rôles, chacun avec une portée (toute l'école, une ou plusieurs filières, ses séances, avec date de fin). Le détail, rôle par rôle, est dans `docs/plan/prd-par-role.md` ; ce tableau en donne l'essentiel.

| N° | Rôle | Sigle | Ce qu'il fait (extrait du PRD) | Portée |
|----|-----------------|-------|---------------------------------------------------------|---------------|
| 1 | Administrateur système | SYS | tient les comptes, les rôles, la sécurité et l'identité de l'école ; sans accès aux données métier | école |
| 2 | Direction | DIR | lit tout, valide l'emploi du temps et règle le moteur | école |
| 3 | Secrétariat et scolarité | SCO | tient les étudiants, leurs groupes, les changements et les documents | école |
| 4 | Responsable pédagogique | PED | décrit l'enseignement de sa portée : filières, groupes, cours, enseignants, suivi | filière |
| 5 | Enseignant | ENS | voit son emploi du temps, fait l'appel, anime ses classes et ses quiz | ses classes |
| 6 | Responsable des salles | SAL | crée les campus et les salles, gère les réservations, traite les imprévus de salle, lit l'occupation | école |
| 7 | Comptabilité | CPT | exporte les heures des vacataires pour la paie ; frais, échéanciers, caisse et reçus à venir (FIN) | école |
| 8 | Étudiant | ETU | lit sa journée et sa semaine, scanne le QR de l'appel, lit ses cours, joue les quiz et les jeux, lit ses examens et ses documents ; a l'application mobile, comme l'enseignant depuis le 23 déc. (MOB-23, MOB-16, partie 6) | lui-même |
| 9 | Responsable de planification | PLN | calcule, ajuste, propose et publie l'emploi du temps de sa portée | filière |
| 10 | Intervenant | INT | comme l'enseignant pour ses séances, sans écrire le cours (vacataire) | ses séances |
| 11 | Observateur | OBS | lecture seule, dans sa portée, avec une date de fin, sans donnée nominative d'étudiant | portée et date de fin |
| 12 | Vie scolaire | VIE | tient les présences de toute l'école | école |

Table: Les douze rôles, ce qu'ils font et leur portée.

À côté des douze rôles, tout compte peut se connecter, voir ses notifications, ses paramètres et les annonces reçues. Le parent (compte famille) est prévu avec le pack « École privée » (étape 6).

## Comment se décide ce qu'un rôle voit

Le chef a décidé le 19 déc. de concevoir par rôle. Pour chaque rôle, on liste ses tâches (fréquence, déclencheur), on dit pour chacune l'outil de Planner qui existe ou ce qui manque, et seulement ensuite on en déduit l'accueil, le tableau de bord et les rubriques. Un bloc qui ne sert aucune tâche du rôle n'y figure pas.

## État de la mise en œuvre (au 11 décembre)

Le PRD relève trois faits sur `main` à cette date, utiles à tout lecteur technique :

1. Les douze rôles existent dans la base, pas encore dans tous les écrans.
2. Les droits nommés sont écrits (une matrice de droits), mais ne sont pas encore branchés sur toutes les routes ; elles gardent leurs contrôles d'avant (administrateur, rôle, ou contrôle dans le service) pendant que les lots d'ADM-01 les branchent.
3. Les écrans connaissent trois profils (administrateur, enseignant, étudiant) ; l'application mobile refuse tout compte qui n'est pas étudiant, ce que les lots mobiles ouvrent à l'enseignant.

## Les acteurs hors de l'école

| Acteur | Lien avec Planner |
|---|---|
| Chef de projet | décide le produit, la sécurité, les migrations, la mise en ligne ; seul à pousser, fusionner et lancer les commandes du serveur |
| Coordinateur | session désignée par le chef : répartit le travail, relit, tient le suivi ; ne pousse ni ne fusionne, sauf mandat donné par le chef |
| Agents d'IA (Claude, Codex, agent de Cursor) | codent sur des branches, commitent en local ; jamais de poussée |
| Autorité de protection des données | reçoit les dossiers de l'école avant toute donnée de mineur |
| Fournisseur d'IA, de notifications, de courriel | sous-traitants nommés dans le registre des envois sortants |

Table: Les acteurs hors de l'école et leur lien avec Planner.

## Conclusion

Douze rôles, chacun avec une portée, couvrent le travail d'une école du supérieur ; le parent viendra avec l'étape 6. Ce qu'un rôle voit se déduit de ses tâches. Au 11 décembre, les rôles et les droits nommés existent, mais tous les écrans et toutes les routes ne les utilisent pas encore. Hors de l'école, seul le chef décide et pousse, et les agents d'IA codent sur des branches. La partie 6 décrit ce que chaque module fait pour ces rôles.
