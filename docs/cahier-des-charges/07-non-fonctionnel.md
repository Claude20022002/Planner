# Besoins non fonctionnels

## Sécurité

**Principes** (`docs/plan/README.md`, § 5) : le serveur ne croit jamais le client ; une ressource hors de ses classes répond 404 ; les exports CSV sont protégés contre les formules ; aucune route n'est ouverte sans connexion sans figurer dans une liste écrite (EP-15) ; une règle de conflit ou de sécurité livrée ne s'éteint par aucun réglage (EP-14).

**Mécanismes en place** (lus dans `backend/package.json` et `backend/middleware/`) : authentification par jeton signé et mots de passe hachés, limitation du nombre de requêtes, en-têtes de sécurité du serveur (Helmet), connexion unique par OIDC pour les services joints, authentification à deux facteurs, avec un script d'exploitation pour la réinitialiser.

**Isolation entre écoles.** Une base par école (D-01). L'audit du 29 octobre a relevé 16 canaux par lesquels des données d'une école pourraient atteindre une autre (base, mémoire du serveur, tâches planifiées, variables d'environnement communes, fichiers) ; l'étape 2 les ferme un à un (`docs/conception/plateforme/18-audit-isolation.md`). La mesure de D-01 à 200 bases est la fonction PLA-06.

**Conformité à l'OWASP ASVS 5.0, niveau 2.** La grille de 253 exigences, relue dans le code le 11 décembre (lecture ciblée, pas un test d'intrusion), donne :

| Verdict | Exigences | Provenance |
|---|---:|---|
| prouvé | 17 | lu, `docs/plan/conformite.md`, § 8 (11 déc.) |
| couvert | 115 | idem |
| en partie | 71 | idem |
| absent | 11 | idem |
| prévu | 1 | idem |
| sans objet | 38 | idem |
| **Total** | **253** | idem |

Les points qui comptent le plus avant la première donnée de mineur : les droits nommés d'ADM-01 ne sont pas encore branchés sur toutes les routes (chapitre V8) ; les durées de conservation décidées le 11 décembre ne sont pas encore codées (V14) ; onze exigences sont « absentes » (antivirus des dépôts de fichiers, nombre de sessions simultanées, durée maximale d'une session, inventaire cryptographique, TLS entre services internes…). **Le test d'intrusion (EXP-08) confirmera chaque verdict.**

## Données personnelles

Le cadre est celui de la **loi marocaine 09-08** et du **RGPD** pour une école qui accueille des résidents de l'Union européenne. `docs/plan/conformite.md` en tire un plan ; `docs/conformite/registre-traitements.md` tient le registre des traitements.

| Sujet | Règle |
|---|---|
| Mineurs et santé | aucune donnée réelle de mineur avant le contrat de sous-traitance, le dossier de l'école et le test d'intrusion ; la santé est un module facultatif, éteint par défaut |
| Envois sortants | liste publique (`docs/envois-sortants.md`), tenue à jour à chaque PR qui ajoute un envoi (EP-13) ; chaque envoi a un interrupteur pour l'éteindre |
| IA | ne reçoit jamais de nom ni d'identifiant d'élève ; sa sortie est relue par l'enseignant |
| Durées de conservation | décidées le 11 déc. (R-1 à R-13 du registre) ; non encore codées |
| Droits des personnes, violation de données | procédures écrites (délai de 24 heures pour prévenir l'école d'une violation) |
| Sauvegardes | chiffrées avant de quitter le serveur ; le stockage distant ne peut pas les relire |

Les **sous-traitants** (hébergement, sauvegardes, IA, notifications, courriel, sonde) sont nommés dans le plan de conformité, avec leurs données, leur pays possible et le moyen de les éteindre.

## Disponibilité et reprise

| Besoin | Cible ou mécanisme | Provenance |
|---|---|---|
| Sauvegarde | chaque nuit : export des bases MySQL et PostgreSQL et des fichiers, chiffrement GPG, envoi hors du serveur, 14 jours gardés | configuré, `deploy/vps/sauvegarder.sh` |
| Restauration | essai chaque premier dimanche du mois ; le dernier essai noté (29 oct.) a restauré 768 comptes sur 768 et 163 documents sur 163, en 2 min 30 | mesuré, `docs/recette/essais-restauration.md` |
| Supervision | une panne simulée la nuit déclenche une alerte en moins de 5 minutes (critère ME-21) | critère ; résultats dans `docs/recette/essais-supervision.md` |
| Mise à jour | migrations « étendre puis contracter » ; retour arrière de l'image en une commande (EP-9) | configuré, `DEPLOIEMENT.md` |
| Taux de disponibilité visé | **non fixé** : à décider avec le chef avant l'engagement d'un niveau de service | à décider |

## Performances

| Exigence | Cible | État | Provenance |
|---|---|---|---|
| Poids d'une page du site | au plus 200 Ko transférés, hors média (EP-19) | vérifié en CI pour les pages concernées ; premier chargement de l'application web à mesurer | à mesurer |
| Ouverture de l'application mobile | moins de 2 s sur le téléphone de référence (EP-3) | téléphone de référence à choisir (MOB-03) | à mesurer |
| Pages de gestion | moins de 1 s (EP-10) | non mesuré à grande échelle | à mesurer |
| Génération d'un collège de 600 élèves | moins de 10 minutes (EP-10) | non mesurée ; attend le générateur du collège | à mesurer |
| Calcul d'un emploi du temps | voir la partie 9 (mesures du solveur) | mesuré sur des jeux du supérieur | mesuré |

## Accessibilité et langues

Cible : contraste AA et aucune violation relevée par l'outil automatique axe-core (EP-2, EP-11) ; la mesure se rejoue dans les parcours de la CI. Le français, l'anglais et l'arabe (droite à gauche) sont les trois langues d'interface, complètes à terme (EP-11) ; **aucun texte n'est en dur** : tout texte montré (écran, message du serveur, PDF, notification) passe par la traduction, ce que la CI vérifie (EP-16, fonction UIX-08).

## S'adapter à tous les contextes (EP-18)

Chaque fonction marche :

- **sans téléphone** pour l'élève (le QR code et les jeux sur téléphone sont des options, jamais le seul chemin) : l'enseignant saisit pour lui, ou la liste est imprimée ou projetée ;
- **avec peu ou pas de connexion** : l'appel à la main hors ligne est envoyé au retour du réseau ; le poids d'un téléchargement est affiché avant, et reprend après une coupure ;
- **avec ce que l'école a** : un seul écran projeté, du papier imprimé.

Aucun écran ni aucun texte ne suppose un pays : devise, fuseau, fériés, format de téléphone et outils de l'État viennent de la configuration de l'école.
