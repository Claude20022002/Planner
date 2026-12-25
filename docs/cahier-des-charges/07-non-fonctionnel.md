# Besoins non fonctionnels

Cette partie rassemble les besoins qui valent pour tous les modules : la sécurité et l'audit en cours, les données personnelles, la disponibilité, les performances, l'accessibilité et les langues, et le fonctionnement avec peu de moyens.

## Sécurité

### Principes et mécanismes

Les principes (`docs/plan/README.md`, § 5) : le serveur ne croit jamais le client ; une ressource hors de ses classes répond 404 ; les exports CSV sont protégés contre les formules ; aucune route n'est ouverte sans connexion sans figurer dans une liste écrite (EP-15) ; une règle de conflit ou de sécurité livrée ne s'éteint par aucun réglage (EP-14).

Les mécanismes en place (lus dans `backend/package.json` et `backend/middleware/`) : authentification par jeton signé et mots de passe hachés, limitation du nombre de requêtes, en-têtes de sécurité du serveur (Helmet), connexion unique par OIDC pour les services joints, authentification à deux facteurs, avec un script d'exploitation pour la réinitialiser.

### Isolation entre écoles

Chaque école a sa base (D-01). L'audit du 29 octobre a relevé 16 canaux par lesquels des données d'une école pourraient atteindre une autre (base, mémoire du serveur, tâches planifiées, variables d'environnement communes, fichiers) ; l'étape 2 les ferme un à un (`docs/conception/plateforme/18-audit-isolation.md`). La mesure de D-01 à 200 bases est la fonction PLA-06.

### Conformité à l'OWASP ASVS 5.0, niveau 2

La grille de 253 exigences, relue dans le code le 11 décembre (lecture ciblée, pas un test d'intrusion), donne :

| Verdict | Exigences | Provenance |
|---|---:|---|
| prouvé | 17 | lu, `docs/plan/conformite.md`, § 8 (11 déc.) |
| couvert | 115 | idem |
| en partie | 71 | idem |
| absent | 11 | idem |
| prévu | 1 | idem |
| sans objet | 38 | idem |
| **Total** | **253** | idem |

Table: Verdicts de la grille OWASP ASVS 5.0, niveau 2, au 11 décembre.

Les points qui comptent le plus avant la première donnée de mineur : les droits nommés d'ADM-01 ne sont pas encore branchés sur toutes les routes (chapitre V8) ; les durées de conservation décidées le 11 décembre ne sont pas encore codées (V14) ; onze exigences sont « absentes » (antivirus des dépôts de fichiers, nombre de sessions simultanées, durée maximale d'une session, inventaire cryptographique, TLS entre services internes…). Le test d'intrusion (EXP-08) confirmera chaque verdict.

### Audit de sécurité QUA-19 (depuis le 22 déc.)

C'est une lecture du code et des réglages, lot par lot ; le détail d'un constat reste hors du dépôt tant qu'il est ouvert. Au 24 déc., 23 h 35 :

| Ce qui est en place | Où | Provenance |
|--------------------------------------------|----------------------|----------------------------------|
| lot 0 : alertes de Dependabot, CodeQL, recherche de secrets (gitleaks), actions de la CI épinglées | `main`, #620 (23 déc.) | lu, `main` |
| garde de session et lecteur de l'application mobile (deux failles hautes, avis public publié le 23 déc.) | `main`, #635 (23 déc.) | lu, `main` |
| correctifs d'audit des dépendances (mysql2, papaparse, axios, es-toolkit, koa) | `main`, #591, #614, #630 | lu, `main` |
| durcissement du serveur de production (constats du lot D) | serveur, 23 déc. | décidé et appliqué le 23 déc. (`decisions.md`) |
| durcissement du serveur applicatif, lots 1a, 1b, 2 et 4 (journaux, courriels, redirections sortantes, imports) | `main`, #642 (24 déc.) | lu, `main` ; titre public de la PR |
| quota de lecture par adresse (lot 3 : 10 000 requêtes par minute, réglable par installation) et budgets du contrat du solveur (lot 5 : réponse plafonnée à 2 Mo, envoi à 8 Mo) | `main`, dans #642 (24 déc.) | décidé (chef, 23 déc.) ; lu, `main` (fiche de session des lots 3 et 5) ; mise en service après la lecture des relais du serveur |
| relais du site : en-tête d'hôte fixé | `main`, #663 (24 déc.) | lu, `main` ; titre public de la PR, sans autre détail |
| portées des droits réservées à l'école | `main`, #664 (24 déc.) | lu, `main` ; titre public de la PR, sans autre détail |
| CodeQL : la règle `js/missing-rate-limiting` est exclue (faux positifs : `/api` a un limiteur global), avec sa raison dans la grille ASVS | `main`, #657 (24 déc.) | lu, `main` |
| lecture des cookies : objet sans prototype | `main`, #665 (24 déc.) | lu, `main` ; titre public de la PR, sans autre détail |
| alertes de Dependabot des dépendances indirectes (trois lots), et les alertes gardées en « risque toléré » | `main`, #667 (24 déc.) | lu, `main` |

Table: Audit QUA-19 : ce qui est en place au 24 décembre, 23 h 35.

Un constat ouvert est corrigé avant d'être décrit ; son avis de sécurité est publié après la mise en ligne du correctif.

## Données personnelles

Le cadre est celui de la loi marocaine 09-08, et du RGPD pour une école qui accueille des résidents de l'Union européenne. `docs/plan/conformite.md` en tire un plan ; `docs/conformite/registre-traitements.md` tient le registre des traitements.

| Sujet | Règle |
|---|---|
| Mineurs et santé | aucune donnée réelle de mineur avant le contrat de sous-traitance, le dossier de l'école et le test d'intrusion ; la santé est un module facultatif, éteint par défaut |
| Envois sortants | liste publique (`docs/envois-sortants.md`), tenue à jour à chaque PR qui ajoute un envoi (EP-13) ; chaque envoi a un interrupteur pour l'éteindre |
| IA | ne reçoit jamais de nom ni d'identifiant d'élève ; sa sortie est relue par l'enseignant |
| Durées de conservation | décidées le 11 déc. (R-1 à R-13 du registre) ; non encore codées |
| Droits des personnes, violation de données | procédures écrites (délai de 24 heures pour prévenir l'école d'une violation) |
| Sauvegardes | chiffrées avant de quitter le serveur ; le stockage distant ne peut pas les relire |

Table: Les règles sur les données personnelles.

Les sous-traitants (hébergement, sauvegardes, IA, notifications, courriel, sonde) sont nommés dans le plan de conformité, avec leurs données, leur pays possible et le moyen de les éteindre.

## Disponibilité et reprise

| Besoin | Cible ou mécanisme | Provenance |
|------------------|----------------------------------------------------|------------------------------|
| Sauvegarde | chaque nuit : export des bases MySQL et PostgreSQL et des fichiers, chiffrement GPG, envoi hors du serveur, 14 jours gardés | configuré, `deploy/vps/sauvegarder.sh` |
| Restauration | essai chaque premier dimanche du mois ; le dernier essai noté (29 oct.) a restauré 768 comptes sur 768 et 163 documents sur 163, en 2 min 30 | mesuré, `docs/recette/essais-restauration.md` |
| Supervision | une panne simulée la nuit déclenche une alerte en moins de 5 minutes (critère ME-21) | critère ; résultats dans `docs/recette/essais-supervision.md` |
| Mise à jour | migrations « étendre puis contracter » ; retour arrière de l'image en une commande (EP-9) | configuré, `DEPLOIEMENT.md` |
| Taux de disponibilité visé | non fixé : à décider avec le chef avant l'engagement d'un niveau de service | à décider |

Table: Disponibilité et reprise : cibles, mécanismes et provenance.

## Performances

| Exigence | Cible | État | Provenance |
|----------------------|--------------------------|--------------------------------|--------------------|
| Poids d'une page du site | au plus 200 Ko transférés, hors média (EP-19) | vérifié en CI pour les pages concernées ; premier chargement de l'application web à mesurer | à mesurer |
| Ouverture de l'application mobile | moins de 2 s sur le téléphone de référence (EP-3) | téléphone de référence à choisir (MOB-03) | à mesurer |
| Pages de gestion | moins de 1 s (EP-10) | non mesuré à grande échelle | à mesurer |
| Génération d'un collège de 600 élèves | moins de 10 minutes (EP-10) | non mesurée ; attend le générateur du collège | à mesurer |
| Calcul d'un emploi du temps | voir la partie 9 (mesures du solveur) | mesuré sur des jeux du supérieur | mesuré |

Table: Les exigences de performance et leur état.

## Accessibilité et langues

Cible : contraste AA et aucune violation relevée par l'outil automatique axe-core (EP-2, EP-11) ; la mesure se rejoue dans les parcours de la CI. Le français, l'anglais et l'arabe (droite à gauche) sont les trois langues d'interface, complètes à terme (EP-11). Aucun texte n'est en dur : tout texte montré (écran, message du serveur, PDF, notification) passe par la traduction, ce que la CI vérifie (EP-16, fonction UIX-08).

Le 24 déc., les pages 4 à 10 ont rejoint les audits axe-core des parcours, avec leurs corrections (UIX-03, #633). Pour atteindre un contraste de 4,5 pour 1, le texte des puces d'état du thème sombre (alerte, erreur) passe du blanc au foncé sur tout le site : c'est un choix gardé par le chef le 24 déc. Les commandes désactivées restent hors de la règle de contraste, comme WCAG le prévoit.

Le soir du 24 déc., la page Mes notifications suit le sens de lecture en arabe ; un test la rend sous `dir=rtl` (#662, fin de la vague 1 d'UIX-03). Le relevé de la vague 2 est visé. Le chef a choisi de ne pas ajouter de greffon de mise en miroir automatique : chaque écart se corrige par un correctif sur sa ligne. L'inventaire des écrans par rôle (UIX-14, #652) a passé axe-core et le sens de droite à gauche sur les maquettes : 52 passages, aucune violation.

## S'adapter à tous les contextes (EP-18)

Chaque fonction marche :

- sans téléphone pour l'élève (le QR code et les jeux sur téléphone sont des options, jamais le seul chemin) : l'enseignant saisit pour lui, ou la liste est imprimée ou projetée ;
- avec peu ou pas de connexion : l'appel à la main hors ligne est envoyé au retour du réseau ; le poids d'un téléchargement est affiché avant, et reprend après une coupure ;
- avec ce que l'école a : un seul écran projeté, du papier imprimé.

Aucun écran ni aucun texte ne suppose un pays : devise, fuseau, fériés, format de téléphone et outils de l'État viennent de la configuration de l'école.

## Conclusion

La sécurité repose sur des principes écrits, une base par école et une grille ASVS relue dans le code ; l'audit QUA-19 avance lot par lot, et un constat n'est décrit qu'une fois corrigé. Aucune donnée réelle de mineur n'entre avant le contrat, le dossier de l'école et le test d'intrusion. Les sauvegardes et la restauration sont mesurées, le taux de disponibilité reste à décider, et la plupart des cibles de performance restent à mesurer. L'arabe de droite à gauche progresse écran par écran. La partie 8 décrit l'architecture qui porte ces besoins.
