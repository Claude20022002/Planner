# Grille OWASP ASVS 5.0.0, niveau 2

<!-- Rôle : annexe de docs/plan/conformite.md (QUA-17). Chaque exigence des niveaux 1 et 2 d'ASVS 5.0.0,
     son verdict pour Planner, la preuve et ce qui manque. EXP-08 (test d'intrusion) s'appuie sur elle.
     Plan validé : docs/conception/qualite/qua-17-conformite.md (questions 4 à 7). -->

| | |
|---|---|
| Référentiel | OWASP Application Security Verification Standard **5.0.0**, version stable publiée le 30 mai 2025 ([asvs.owasp.org](https://asvs.owasp.org/)), lue le 11 déc. 2026 |
| Source des exigences | fichier CSV officiel de la `v5.0.0` ([GitHub de l'OWASP](https://github.com/OWASP/ASVS/tree/v5.0.0)), empreinte SHA-256 `98c8fe911b9edb403af8ee05d3ce8201ecac2659e313b053890a62847cdcf680` |
| Niveau 2 | les exigences des niveaux 1 et 2 : **253** sur 345 |
| Licence | ASVS est publiée sous licence CC BY-SA 4.0, par l'OWASP Foundation. Les phrases de la colonne « Ce qu'elle demande » sont des **résumés en français**, pas le texte officiel : lire le texte anglais avant de conclure |
| Lu sur | `main` à `79e1be90` (11 déc. 2026), ce dépôt seul : le code de la bibliothèque et du quiz n'est pas relu |

**Comment lire la grille.**
- **Identifiant** : `v5.0.0-<chapitre>.<section>.<exigence>`, la forme que recommande l'OWASP.
- **Verdicts** : **prouvé** (le code et un test sont cités) ; **couvert** (le code est lu, sans test cité) ; **en partie** ; **absent** ; **prévu** (une PR ouverte ou un plan validé) ; **sans objet** (la raison est écrite). Seul `main` couvre : une PR ouverte vaut « prévu ».
- **Méthode** : lecture ciblée du code, des réglages de `deploy/` et des tests, le 11 déc. 2026. Ce n'est pas un test d'intrusion : **EXP-08** confirme ou dément chaque verdict.
- **Ce que la grille ne dit pas** : elle reste au niveau du contrôle. Elle ne décrit aucun scénario d'attaque, aucune route ni aucun paramètre fautif. Un défaut exploitable trouvé est signalé au chef **en privé**, et n'entre dans le dépôt qu'après son correctif (plan, question 7).
- **Hors du dépôt** : le relais HTTPS du serveur et l'horloge de la machine appartiennent à l'exploitant ; les lignes qui en dépendent sont « en partie » et renvoient à la [fiche d'installation](fiche-installation-modele.md).

## 1. Synthèse par chapitre

| Chapitre | Exigences | prouvé | couvert | en partie | absent | prévu | sans objet |
|---|---|---|---|---|---|---|---|
| V1 Encodage et assainissement | 27 | 0 | 17 | 1 | 0 | 0 | 9 |
| V2 Validation et logique métier | 11 | 0 | 7 | 4 | 0 | 0 | 0 |
| V3 Sécurité du site dans le navigateur | 19 | 5 | 12 | 2 | 0 | 0 | 0 |
| V4 API et services web | 10 | 0 | 3 | 5 | 0 | 0 | 2 |
| V5 Fichiers | 9 | 2 | 4 | 2 | 1 | 0 | 0 |
| V6 Authentification | 35 | 3 | 19 | 7 | 0 | 0 | 6 |
| V7 Sessions | 18 | 2 | 9 | 5 | 2 | 0 | 0 |
| V8 Autorisations | 7 | 0 | 2 | 4 | 0 | 1 | 0 |
| V9 Jetons autonomes | 7 | 0 | 7 | 0 | 0 | 0 | 0 |
| V10 OAuth et OIDC | 29 | 0 | 10 | 6 | 1 | 0 | 12 |
| V11 Cryptographie | 14 | 1 | 7 | 4 | 1 | 0 | 1 |
| V12 Communications sûres | 9 | 0 | 1 | 5 | 2 | 0 | 1 |
| V13 Configuration | 13 | 0 | 8 | 3 | 2 | 0 | 0 |
| V14 Protection des données | 9 | 0 | 0 | 9 | 0 | 0 | 0 |
| V15 Code et architecture sûrs | 13 | 1 | 3 | 8 | 1 | 0 | 0 |
| V16 Journaux et erreurs | 16 | 3 | 6 | 6 | 1 | 0 | 0 |
| V17 WebRTC | 7 | 0 | 0 | 0 | 0 | 0 | 7 |
| **Total** | **253** | **17** | **115** | **71** | **11** | **1** | **38** |

## 2. La grille

### V1 · Encodage et assainissement (Encoding and Sanitization)

| Exigence | Ce qu'elle demande | Verdict | Preuve | Manque |
|---|---|---|---|---|
| `v5.0.0-1.1.1` | Décoder l'entrée une seule fois, avant la validation | couvert | Express décode une fois ; aucun décodage manuel trouvé | — |
| `v5.0.0-1.1.2` | Encoder à la sortie, au dernier moment | couvert | React échappe à l'affichage ; `services/documents/archive.js:21` | — |
| `v5.0.0-1.2.1` | Encodage HTML adapté au contexte | couvert | React ; documents HTML échappés (`archive.js:21`) | — |
| `v5.0.0-1.2.2` | Encoder les données dans les URL construites | couvert | `encodeURIComponent` dans les clients (`mediasClassQuiz.js:24`) | pas de règle écrite |
| `v5.0.0-1.2.3` | Encoder les données dans le JavaScript et le JSON produits | couvert | réponses `res.json` ; aucun script généré | — |
| `v5.0.0-1.2.4` | Requêtes paramétrées contre l'injection SQL | couvert | Sequelize ; aucune requête brute interpolée trouvée (`query(\`…${`) | pas de test dédié |
| `v5.0.0-1.2.5` | Pas d'injection de commande système | sans objet | aucun appel à `child_process` dans `services/`, `utils/`, `controllers/` | — |
| `v5.0.0-1.2.6` | Pas d'injection LDAP | sans objet | pas d'annuaire LDAP | — |
| `v5.0.0-1.2.7` | Pas d'injection XPath | sans objet | pas de XPath | — |
| `v5.0.0-1.2.8` | LaTeX configuré sans échappement au shell | sans objet | pas de LaTeX | — |
| `v5.0.0-1.2.9` | Échapper les caractères spéciaux des expressions régulières | couvert | expressions construites sur des constantes (`bibliotheque/stockage.js:19`) | — |
| `v5.0.0-1.3.1` | HTML riche nettoyé par une bibliothèque sûre | sans objet | aucun éditeur HTML : textes bruts (COU-04 « texte brut ») | — |
| `v5.0.0-1.3.2` | Pas d'`eval` ni d'exécution dynamique | couvert | aucun `eval` ni `new Function` dans le serveur, le site, l'application | — |
| `v5.0.0-1.3.3` | Nettoyer avant un contexte dangereux | en partie | CSV protégé contre les formules (`services/planning/suivi.js`) | pas de règle commune |
| `v5.0.0-1.3.4` | SVG déposé nettoyé ou refusé | couvert | SVG refusé pour le logo (`services/etablissement/identite.js:126`) | — |
| `v5.0.0-1.3.5` | Markdown, CSS, gabarits de l'utilisateur neutralisés | couvert | aucun Markdown ni CSS de l'utilisateur rendu | — |
| `v5.0.0-1.3.6` | Protection contre la falsification de requêtes côté serveur (SSRF) | couvert | adresses sortantes fixées par la configuration ; origine vérifiée (`cours/poidsSupport.js`) | pas de test |
| `v5.0.0-1.3.7` | Pas d'injection de gabarit | couvert | modèles de documents remplis par valeurs échappées (`documents/archive.js`) | — |
| `v5.0.0-1.3.8` | JNDI | sans objet | pas de Java dans le serveur web | — |
| `v5.0.0-1.3.9` | Memcache | sans objet | pas de memcache | — |
| `v5.0.0-1.3.10` | Chaînes de format | couvert | pas de formatage à partir d'une entrée | — |
| `v5.0.0-1.3.11` | Pas d'injection SMTP | couvert | courriel par nodemailer, adresses en champ séparé (`utils/sendEmail.js`) | pas de test |
| `v5.0.0-1.4.1` | Chaînes et mémoire sûres | sans objet | JavaScript, mémoire gérée | — |
| `v5.0.0-1.4.2` | Pas de dépassement d'entier | couvert | bornes sur les tailles et les nombres (`poidsSupport.js`, `zipOffice.js`) | pas de règle commune |
| `v5.0.0-1.4.3` | Libérer la mémoire et les ressources | sans objet | mémoire gérée ; fuite de mémoire des tests suivie par QUA-15 | — |
| `v5.0.0-1.5.1` | Analyseurs XML sans entités externes | couvert | pas d'analyseur XML ; Office lu par `utils/zipOffice.js` sans résolution d'entités | — |
| `v5.0.0-1.5.2` | Désérialisation sûre | couvert | JSON seulement | — |

### V2 · Validation et logique métier (Validation and Business Logic)

| Exigence | Ce qu'elle demande | Verdict | Preuve | Manque |
|---|---|---|---|---|
| `v5.0.0-2.1.1` | Règles de validation des entrées documentées | en partie | validations dans le code (`express-validator`, services) | aucun document |
| `v5.0.0-2.1.2` | Cohérence des données combinées documentée | en partie | règles métier du moteur documentées (MOT) | pas pour tout le reste |
| `v5.0.0-2.1.3` | Limites métier documentées, par compte et globales | en partie | quotas écrits dans les plans (IA, questions, dépôts) | pas de liste réunie |
| `v5.0.0-2.2.1` | Valider chaque entrée selon des valeurs attendues | en partie | listes de champs admis (`pick`, `disponibiliteRoutes.js`) | pas partout |
| `v5.0.0-2.2.2` | Validation côté serveur, pas seulement dans l'écran | couvert | validations dans les services ; 400 et non 500 (skill `securite-droits`, § 2, point 6) | — |
| `v5.0.0-2.2.3` | Combinaisons de données raisonnables | couvert | contrôles de conflit du moteur (EP-4, EP-14) | — |
| `v5.0.0-2.3.1` | Étapes d'un parcours dans l'ordre | couvert | machines d'état (justificatifs, documents, conventions) | — |
| `v5.0.0-2.3.2` | Limites métier appliquées | couvert | quotas (idées de projet : 3 par jour ; questions : 5 toutes les 10 min) | — |
| `v5.0.0-2.3.3` | Transactions : tout ou rien | couvert | `enTransaction` (`models/acces.js`) | — |
| `v5.0.0-2.3.4` | Verrous contre la double réservation | couvert | `SELECT … FOR UPDATE` et verrous nommés (`taches/periodiques.js`) | pas de test de concurrence partout |
| `v5.0.0-2.4.1` | Limiter les appels automatisés | couvert | limiteur global de l'API (`rateLimiterMiddleware.js:84`), monté sur toute l'API sauf le quiz en direct et les sessions de jeu (`app.js`) ; limiteurs propres aux dépôts (30 par heure et par compte, `espaceCoursRoutes.js`). CodeQL `js/missing-rate-limiting` ne voit pas ces limiteurs : ses alertes sont des faux positifs (les 7 de #615, fermées comme telles sur décision du chef du 24 déc. 2026) et la requête est exclue (`.github/workflows/codeql.yml`) | — |

### V3 · Sécurité du site dans le navigateur (Web Frontend Security)

| Exigence | Ce qu'elle demande | Verdict | Preuve | Manque |
|---|---|---|---|---|
| `v5.0.0-3.2.1` | Le navigateur n'interprète pas un contenu dans le mauvais contexte | couvert | `nosniff`, type annoncé vérifié, fichiers en `attachment` (`absences/fichier.js:56`) | — |
| `v5.0.0-3.2.2` | Afficher le texte comme texte, pas comme HTML | couvert | React ; aucun `dangerouslySetInnerHTML` | — |
| `v5.0.0-3.3.1` | Cookies `Secure`, préfixe `__Host-` ou `__Secure-` | prouvé | `config/authCookies.js` ; `tests/middleware/authCookies.test.js` | en production seulement |
| `v5.0.0-3.3.2` | `SameSite` selon l'usage du cookie | prouvé | `strict` par défaut (`authCookies.js`) | — |
| `v5.0.0-3.3.3` | Préfixe `__Host-` sauf partage voulu | prouvé | `__Host-` pour l'accès et le CSRF ; `__Secure-` pour le renouvellement (chemin restreint) | — |
| `v5.0.0-3.3.4` | `HttpOnly` sur les cookies de session | prouvé | `authCookies.js` ; `authCookies.test.js` | — |
| `v5.0.0-3.4.1` | HSTS d'un an au moins sur toute réponse | en partie | `deploy/Caddyfile` ; `frontend/nginx.conf:113` | derrière le relais HTTPS du serveur : hors du dépôt |
| `v5.0.0-3.4.2` | CORS : origine fixée ou liste d'origines | couvert | `app.js`, `ALLOWED_ORIGINS` | — |
| `v5.0.0-3.4.3` | Politique de contenu (CSP) | couvert | `frontend/nginx.conf:117` ; helmet pour l'API | `style-src 'unsafe-inline'` |
| `v5.0.0-3.4.4` | `X-Content-Type-Options: nosniff` partout | couvert | `securityMiddleware.js` ; Caddy ; nginx | — |
| `v5.0.0-3.4.5` | Politique de référent | couvert | `Referrer-Policy` (Caddy, nginx, helmet) | — |
| `v5.0.0-3.4.6` | `frame-ancestors` sur toute réponse | couvert | CSP de `frontend/nginx.conf` ; helmet | — |
| `v5.0.0-3.5.1` | Requêtes d'autres origines contrôlées (CSRF) | prouvé | `middleware/csrfMiddleware.js` ; `tests/integration/auth.test.js` | — |
| `v5.0.0-3.5.2` | Pas de contournement du contrôle préalable CORS | couvert | jeton CSRF exigé, pas seulement CORS | — |
| `v5.0.0-3.5.3` | Méthodes non sûres pour les actions sensibles | couvert | écritures en POST, PUT, PATCH, DELETE | — |
| `v5.0.0-3.5.4` | Applications séparées sur des noms d'hôte distincts | couvert | site, fichiers et quiz sur trois adresses (`deploy/Caddyfile`) | — |
| `v5.0.0-3.5.5` | Messages `postMessage` d'origine non sûre écartés | en partie | la page du lecteur PDF de l'application ne vérifie pas l'origine (`mobile/src/documents/Lecteur.jsx:76`) | page locale à l'application |
| `v5.0.0-3.7.1` | Technologies du navigateur encore maintenues | couvert | React, Vite ; aucune extension | — |
| `v5.0.0-3.7.2` | Redirection automatique vers un autre domaine sur liste blanche | couvert | adresses de redirection fixées (OIDC, `provider.js:46`) | — |

### V4 · API et services web (API and Web Service)

| Exigence | Ce qu'elle demande | Verdict | Preuve | Manque |
|---|---|---|---|---|
| `v5.0.0-4.1.1` | `Content-Type` juste, avec le jeu de caractères | couvert | Express ; CSV en `charset=utf-8` | — |
| `v5.0.0-4.1.2` | Seuls les points d'entrée des personnes redirigent de HTTP vers HTTPS | en partie | Caddy (installation de base) | relais du serveur hors du dépôt |
| `v5.0.0-4.1.3` | En-têtes posés par un intermédiaire non falsifiables | couvert | `trust proxy` borné (`app.js:110`) | — |
| `v5.0.0-4.2.1` | Limites des messages HTTP cohérentes entre composants | couvert | Caddy, nginx, Node à jour | non testé |
| `v5.0.0-4.3.1` | Limites contre les requêtes GraphQL coûteuses | sans objet | pas de GraphQL | — |
| `v5.0.0-4.3.2` | Introspection GraphQL coupée | sans objet | pas de GraphQL | — |
| `v5.0.0-4.4.1` | WebSocket sur TLS | en partie | `/socket.io` du quiz relayé par Caddy (HTTPS) | quiz : code non relu |
| `v5.0.0-4.4.2` | Origine vérifiée à l'ouverture du WebSocket | en partie | cookies retirés vers le quiz (`deploy/Caddyfile`) | quiz : code non relu |
| `v5.0.0-4.4.3` | Jetons dédiés au WebSocket conformes | en partie | quiz externe | code non relu |
| `v5.0.0-4.4.4` | Jetons du WebSocket obtenus par la session HTTPS | en partie | quiz externe | code non relu |

### V5 · Fichiers (File Handling)

| Exigence | Ce qu'elle demande | Verdict | Preuve | Manque |
|---|---|---|---|---|
| `v5.0.0-5.1.1` | Types, extensions et tailles admis documentés par dépôt | en partie | écrits dans chaque plan (COU-02, VSC-03a, BIB-06) | pas de liste réunie |
| `v5.0.0-5.2.1` | Taille bornée avant traitement | prouvé | `utils/depotFichier.js` ; tests des dépôts (`justificatifsDepot.test.js`) | — |
| `v5.0.0-5.2.2` | Extension et contenu (signature) vérifiés | prouvé | `utils/fichiers.js` ; `formatsMedias.test.js`, `bibliothequeFichiers.test.js` | — |
| `v5.0.0-5.2.3` | Archives : taille décompressée et nombre de fichiers bornés | couvert | `utils/zipOffice.js:7-9` | — |
| `v5.0.0-5.3.1` | Fichiers déposés jamais exécutés | couvert | stockage objet (MinIO) en lecture seule (`deploy/Caddyfile`, GET et HEAD) | — |
| `v5.0.0-5.3.2` | Chemins de fichiers internes, pas le nom donné | couvert | clés internes (`bibliotheque/stockage.js:19`, `stockageArchive.js:21`) | — |
| `v5.0.0-5.4.1` | Nom de fichier de l'utilisateur ignoré ou validé au téléchargement | couvert | `nomServi` (`absences/fichier.js:56`) | — |
| `v5.0.0-5.4.2` | Noms de fichiers servis encodés (RFC 6266) | en partie | noms construits par le serveur | pas d'encodage commun (`filename*`) |
| `v5.0.0-5.4.3` | Fichiers déposés passés à l'antivirus | absent | aucun antivirus | antivirus à ajouter avant la première donnée de mineur, pour les dépôts des élèves (chef, 11 déc., C-2) |

### V6 · Authentification (Authentication)

| Exigence | Ce qu'elle demande | Verdict | Preuve | Manque |
|---|---|---|---|---|
| `v5.0.0-6.1.1` | Limitation et anti-automatisation documentées | en partie | commentaires de `rateLimiterMiddleware.js` | pas de document de sécurité |
| `v5.0.0-6.1.2` | Liste de mots liés au contexte, interdits dans le mot de passe | couvert | nom de l'école, des comptes, de l'année (`utils/passwordHelper.js`) | — |
| `v5.0.0-6.1.3` | Tous les chemins d'authentification documentés ensemble | en partie | chacun dans son plan (mot de passe, double authentification, passage mobile vers web, OIDC du quiz, liens secrets) | pas de liste réunie |
| `v5.0.0-6.2.1` | Mot de passe de 8 caractères au moins (15 recommandés) | prouvé | 12 au moins (`passwordHelper.js`) ; `tests/utils/passwordHelper.test.js` | — |
| `v5.0.0-6.2.2` | La personne peut changer son mot de passe | couvert | `controllers/authController.js:339` | — |
| `v5.0.0-6.2.3` | Changement : ancien et nouveau mot de passe exigés | couvert | `authController.js:340-346` | — |
| `v5.0.0-6.2.4` | Refus des 3 000 mots de passe les plus courants | en partie | liste courte locale et contrôle des fuites (`passwordHelper.js`) | liste locale bien plus courte que 3 000 |
| `v5.0.0-6.2.5` | Aucune règle de composition | couvert | longueur seule (`passwordHelper.js`) | — |
| `v5.0.0-6.2.6` | Champ masqué (`type=password`) | couvert | champs masqués du site et de l'application | — |
| `v5.0.0-6.2.7` | Coller et gestionnaires de mots de passe permis | couvert | aucun blocage du collage trouvé | — |
| `v5.0.0-6.2.8` | Mot de passe vérifié tel quel, sans troncature | couvert | refus au-delà de 72 octets plutôt que troncature (`passwordHelper.js`) | — |
| `v5.0.0-6.2.9` | 64 caractères au moins permis | couvert | 64 au plus, 72 octets (`passwordHelper.js`) | — |
| `v5.0.0-6.2.10` | Pas de changement périodique imposé | couvert | seulement au premier accès (`must_change_password`) | — |
| `v5.0.0-6.2.11` | La liste de mots du contexte est appliquée | couvert | `reglesMotDePasse` (`passwordHelper.js`) | — |
| `v5.0.0-6.2.12` | Contrôle contre les mots de passe divulgués | couvert | service de fuites, préfixe d'empreinte seul (`passwordHelper.js`) | envoi absent de `envois-sortants.md` |
| `v5.0.0-6.3.1` | Protection contre le bourrage d'identifiants et la force brute | prouvé | limiteurs par adresse et par compte ; `limiteParCompte.test.js`, `rateLimiterBase.test.js` | — |
| `v5.0.0-6.3.2` | Pas de compte par défaut | couvert | premier administrateur créé par commande, sans mot de passe par défaut (`services/premierAdmin.js`) | — |
| `v5.0.0-6.3.3` | Authentification à plusieurs facteurs pour accéder | en partie | obligatoire pour le personnel (`services/mfa.js:36`) ; possible pour l'enseignant | fermée pour l'étudiant |
| `v5.0.0-6.3.4` | Aucun chemin d'authentification non documenté | en partie | voir 6.1.3 | liste à écrire |
| `v5.0.0-6.4.1` | Mots de passe initiaux et codes d'activation aléatoires, à durée limitée | couvert | invitation par lien secret aléatoire (`services/comptes.js`) | — |
| `v5.0.0-6.4.2` | Pas d'indice ni de question secrète | couvert | aucun | — |
| `v5.0.0-6.4.3` | Réinitialisation sûre, sans contourner la double authentification | couvert | jeton à usage unique, sessions révoquées ; la double authentification reste exigée à la connexion (`authController.js:770-790`) | — |
| `v5.0.0-6.4.4` | Facteur perdu : identité revérifiée | en partie | réinitialisation par l'administrateur, journalisée (`mfa.js:195`) | procédure de vérification d'identité non écrite |
| `v5.0.0-6.5.1` | Codes de secours et TOTP utilisables une seule fois | prouvé | dernier pas mémorisé (`mfa.js:105`) ; `tests/integration/mfa.test.js`, `tests/utils/totp.test.js` | — |
| `v5.0.0-6.5.2` | Codes de secours de moins de 112 bits : empreinte lente avec sel | en partie | empreinte SHA-256 sans sel (`mfa.js:77`) | empreinte de mot de passe attendue |
| `v5.0.0-6.5.3` | Générateur aléatoire sûr pour codes et graines | couvert | `crypto.randomBytes` (`mfa.js:68`, `utils/totp.js:48`) | — |
| `v5.0.0-6.5.4` | 20 bits d'entropie au moins | couvert | 8 caractères aléatoires (`mfa.js:68`) | — |
| `v5.0.0-6.5.5` | Durée de vie des codes définie | couvert | TOTP par pas ; défi de connexion à échéance (`MfaDefi.expire_le`) | — |
| `v5.0.0-6.6.1` | Codes par SMS ou téléphone | sans objet | aucun | — |
| `v5.0.0-6.6.2` | Code hors bande lié à sa demande | sans objet | pas d'authentification hors bande | — |
| `v5.0.0-6.6.3` | Code hors bande protégé contre la force brute | couvert | défi de connexion : 5 essais (`mfa.js:27`) | — |
| `v5.0.0-6.8.1` | Plusieurs fournisseurs d'identité : pas d'usurpation | sans objet | Planner est son propre fournisseur | — |
| `v5.0.0-6.8.2` | Signatures des assertions toujours vérifiées | sans objet | aucune assertion d'un fournisseur externe reçue | — |
| `v5.0.0-6.8.3` | Assertions SAML à usage unique | sans objet | pas de SAML | — |
| `v5.0.0-6.8.4` | Force d'authentification exigée d'un fournisseur externe | sans objet | pas de fournisseur externe | — |

### V7 · Sessions (Session Management)

| Exigence | Ce qu'elle demande | Verdict | Preuve | Manque |
|---|---|---|---|---|
| `v5.0.0-7.1.1` | Durées d'inactivité et maximale documentées | en partie | 15 min pour l'accès, 7 jours pour le renouvellement (`config/authCookies.js`) | durée maximale absente |
| `v5.0.0-7.1.2` | Nombre de sessions simultanées documenté | absent | aucune règle | — |
| `v5.0.0-7.1.3` | Systèmes de session fédérée documentés | en partie | fournisseur OIDC du quiz (`services/oidc/provider.js`) | pas de document réuni |
| `v5.0.0-7.2.1` | Jetons de session vérifiés côté serveur | couvert | `middleware/authMiddleware.js:36-47` | — |
| `v5.0.0-7.2.2` | Jetons de session dynamiques | couvert | jeton signé et jeton de renouvellement aléatoire | — |
| `v5.0.0-7.2.3` | Jetons de référence uniques et aléatoires | couvert | `randomToken` 64 octets (`authCookies.js`) | — |
| `v5.0.0-7.2.4` | Nouveau jeton à chaque authentification | couvert | nouvelle session à la connexion (`authController.js:147-151`) | — |
| `v5.0.0-7.3.1` | Délai d'inactivité imposé | en partie | 7 jours sans renouvellement | choix de risque non écrit |
| `v5.0.0-7.3.2` | Durée maximale absolue d'une session | absent | échéance repoussée à chaque renouvellement (`authController.js:517`) | — |
| `v5.0.0-7.4.1` | Session terminée inutilisable | prouvé | session relue à chaque requête (`authMiddleware.js:43-47`) ; `tests/integration/auth.test.js` | — |
| `v5.0.0-7.4.2` | Comptes désactivés : toutes les sessions closes | prouvé | `services/desactivation/desactivation.js:27` ; `tests/integration/desactivation.test.js` | — |
| `v5.0.0-7.4.3` | Fermer les autres sessions après un changement de facteur | couvert | mot de passe changé : autres sessions révoquées (`authController.js:356-358`) ; double authentification réinitialisée : toutes | — |
| `v5.0.0-7.4.4` | Déconnexion visible sur chaque page | couvert | menu du compte (site et application) | — |
| `v5.0.0-7.4.5` | L'administrateur ferme les sessions d'un compte | couvert | désactivation et réinitialisation de la double authentification révoquent | pas de bouton « fermer les sessions » seul |
| `v5.0.0-7.5.1` | Réauthentification avant un changement sensible | en partie | ancien mot de passe exigé pour le changer | pas pour la double authentification ni le courriel |
| `v5.0.0-7.5.2` | Voir et fermer ses sessions | couvert | `listSessions`, `revokeSession`, `logoutAllDevices` (`authController.js:540-593`) | — |
| `v5.0.0-7.6.1` | Sessions entre fournisseur et clients conformes | en partie | OIDC : session 8 h (`provider.js:117`) | quiz : code non relu |
| `v5.0.0-7.6.2` | Session créée par une action explicite | couvert | connexion explicite ; passage mobile vers web par code à usage unique (`PasserelleWeb`) | — |

### V8 · Autorisations (Authorization)

| Exigence | Ce qu'elle demande | Verdict | Preuve | Manque |
|---|---|---|---|---|
| `v5.0.0-8.1.1` | Règles d'accès par fonction et par donnée documentées | couvert | ADM-01, § 4.2 ; `adm-01-routes.md` | — |
| `v5.0.0-8.1.2` | Règles d'accès par champ documentées | en partie | champs publics des documents (`ModeleDocument.champs_publics`) | pas de règle générale |
| `v5.0.0-8.2.1` | Accès aux fonctions réservé aux droits explicites | prévu | aujourd'hui `requireRole`, `requireAdmin` ; droits nommés d'ADM-01 en PR (lots b et c) | aucune route n'appelle `exigerDroit` sur `main` |
| `v5.0.0-8.2.2` | Accès aux données réservé (pas d'IDOR) | en partie | contrôles par service (justificatifs, devoirs, questions) ; `justificatifsDroits.test.js` | portées d'ADM-01 en PR ; EP-12 (test sur chaque route) à faire |
| `v5.0.0-8.2.3` | Accès par champ réservé | en partie | listes de champs admis (`pick`) | pas partout |
| `v5.0.0-8.3.1` | Autorisation appliquée côté serveur | couvert | gardes sur les routes ; skill `securite-droits`, § 2, point 1 | — |
| `v5.0.0-8.4.1` | Plusieurs écoles : aucune opération ne touche une autre école | en partie | contexte par école (`models/acces.js`, `contexteEtablissement.test.js`) | canaux I-2, I-6, I-7, I-10 de l'audit ; une seule école au pilote |

### V9 · Jetons autonomes (Self-contained Tokens)

| Exigence | Ce qu'elle demande | Verdict | Preuve | Manque |
|---|---|---|---|---|
| `v5.0.0-9.1.1` | Jetons autonomes vérifiés par leur signature | couvert | `utils/jetons.js` (`verifierJetonAcces`) | — |
| `v5.0.0-9.1.2` | Algorithmes sur liste blanche | couvert | RS256 seul (`jetons.js`) | — |
| `v5.0.0-9.1.3` | Clés de vérification de sources de confiance | couvert | clés par `kid` connues du serveur (`jetons.js`) | — |
| `v5.0.0-9.2.1` | Période de validité respectée | couvert | `exp` vérifié par `jwt.verify` | — |
| `v5.0.0-9.2.2` | Type de jeton vérifié selon l'usage | couvert | audiences distinctes accès et service (`jetons.js`) | — |
| `v5.0.0-9.2.3` | Audience vérifiée | couvert | `audience: "planner"` (`jetons.js`) | — |
| `v5.0.0-9.2.4` | Même clé, plusieurs audiences : restriction d'audience | couvert | `AUDIENCES`, `AUDIENCE_SERVICE` (`jetons.js`) | — |

### V10 · OAuth et OIDC (OAuth and OIDC)

| Exigence | Ce qu'elle demande | Verdict | Preuve | Manque |
|---|---|---|---|---|
| `v5.0.0-10.1.1` | Jetons envoyés seulement aux composants qui en ont besoin | couvert | cookies `HttpOnly` ; jeton de service de 60 s vers la bibliothèque (`utils/jetons.js`) | — |
| `v5.0.0-10.1.2` | Le client n'accepte que les valeurs de son propre échange | sans objet | Planner n'est pas client OAuth | — |
| `v5.0.0-10.2.1` | Client OAuth protégé contre le CSRF | sans objet | idem | — |
| `v5.0.0-10.2.2` | Client face à plusieurs serveurs d'autorisation | sans objet | idem | — |
| `v5.0.0-10.3.1` | Serveur de ressources : audience vérifiée | couvert | `audience: "planner"` (`jetons.js`) | — |
| `v5.0.0-10.3.2` | Décisions selon les droits délégués du jeton | sans objet | pas de délégation OAuth vers l'API | — |
| `v5.0.0-10.3.3` | Personne identifiée de façon unique par le jeton | couvert | compte et session (`sid`) relus en base (`authMiddleware.js:43`) | — |
| `v5.0.0-10.3.4` | Force d'authentification vérifiée dans le jeton | sans objet | double authentification vérifiée par le serveur à chaque requête, pas par le jeton | — |
| `v5.0.0-10.4.1` | Adresses de retour sur liste exacte par client | couvert | `services/oidc/provider.js:46` ; `tests/integration/oidc.test.js` | — |
| `v5.0.0-10.4.2` | Code d'autorisation à usage unique | couvert | bibliothèque `oidc-provider` | — |
| `v5.0.0-10.4.3` | Code d'autorisation de courte durée | couvert | 60 s (`provider.js:112`) | — |
| `v5.0.0-10.4.4` | Seuls les échanges utiles au client | couvert | `authorization_code`, `refresh_token` (`provider.js:48`) | — |
| `v5.0.0-10.4.5` | Rejeu du jeton de renouvellement d'un client public | sans objet | client confidentiel seul | — |
| `v5.0.0-10.4.6` | PKCE pour le code d'autorisation | en partie | exigée pour un client public seulement (`provider.js:109`) | à exiger pour tous |
| `v5.0.0-10.4.7` | Inscription dynamique de clients | sans objet | absente | — |
| `v5.0.0-10.4.8` | Jetons de renouvellement à échéance absolue | couvert | 14 jours (`provider.js:115`) | — |
| `v5.0.0-10.4.9` | Révocation des jetons par la personne | en partie | point de révocation actif (`provider.js:110`) | pas d'écran |
| `v5.0.0-10.4.10` | Client confidentiel authentifié | couvert | `client_secret_basic` (`provider.js:50`) | — |
| `v5.0.0-10.4.11` | Seules les portées nécessaires | en partie | un client, portées du quiz | à relire |
| `v5.0.0-10.5.1` | Rejeu du jeton d'identité (client) | sans objet | Planner n'est pas client OIDC | — |
| `v5.0.0-10.5.2` | Personne identifiée par `sub` (client) | sans objet | idem | — |
| `v5.0.0-10.5.3` | Usurpation d'un serveur d'autorisation (client) | sans objet | idem | — |
| `v5.0.0-10.5.4` | Audience du jeton d'identité (client) | sans objet | idem | — |
| `v5.0.0-10.5.5` | Déconnexion par canal arrière (client) | sans objet | idem | — |
| `v5.0.0-10.6.1` | Modes de réponse admis : `code` | couvert | `response_types: ["code"]` (`provider.js:49`) | — |
| `v5.0.0-10.6.2` | Déconnexion forcée : confirmation | en partie | déconnexion à l'initiative du client active (`provider.js:110`) | à relire |
| `v5.0.0-10.7.1` | Consentement à chaque autorisation | en partie | client de l'installation | à relire |
| `v5.0.0-10.7.2` | Consentement clair | en partie | idem | à relire |
| `v5.0.0-10.7.3` | Revoir et retirer ses consentements | absent | aucun écran | — |

### V11 · Cryptographie (Cryptography)

| Exigence | Ce qu'elle demande | Verdict | Preuve | Manque |
|---|---|---|---|---|
| `v5.0.0-11.1.1` | Politique de gestion des clés documentée | en partie | rotation de la clé des jetons (`JWT_PREVIOUS_PUBLIC_KEY`) ; clé des sauvegardes hors du serveur | pas de document |
| `v5.0.0-11.1.2` | Inventaire cryptographique tenu | absent | aucun | — |
| `v5.0.0-11.2.1` | Implémentations reconnues | couvert | `node:crypto`, bcryptjs, GPG | — |
| `v5.0.0-11.2.2` | Agilité cryptographique | en partie | `kid` des jetons ; coût bcrypt relevé à la connexion (`passwordHelper.js`) | — |
| `v5.0.0-11.2.3` | 128 bits de sécurité au moins | en partie | AES-256, SHA-256 | RSA 2048 (112 bits) pour les jetons |
| `v5.0.0-11.3.1` | Pas de mode ECB ni de remplissage faible | en partie | AES-GCM | signature RS256 (PKCS#1 v1.5) |
| `v5.0.0-11.3.2` | Chiffrements approuvés (AES-GCM) | couvert | `aes-256-gcm` (`services/mfa.js`) | — |
| `v5.0.0-11.3.3` | Chiffrement authentifié | couvert | GCM | — |
| `v5.0.0-11.4.1` | Fonctions de hachage approuvées | couvert | SHA-256 | — |
| `v5.0.0-11.4.2` | Mots de passe : fonction lente reconnue | prouvé | bcrypt, coût 12 (`passwordHelper.js`) ; `passwordHelper.test.js` | — |
| `v5.0.0-11.4.3` | Hachages résistants aux collisions pour l'intégrité | couvert | SHA-256 (empreintes des documents et des fichiers) | — |
| `v5.0.0-11.4.4` | Dérivation de clés depuis un mot de passe avec étirement | sans objet | aucune clé tirée d'un mot de passe ; HKDF d'un secret du serveur | — |
| `v5.0.0-11.5.1` | Aléa cryptographique pour tout secret | couvert | `crypto.randomBytes`, `randomUUID` | — |
| `v5.0.0-11.6.1` | Algorithmes approuvés pour générer clés et signatures | couvert | RSA 2048, GPG (`deploy/vps/sauvegarder.sh`) | — |

### V12 · Communications sûres (Secure Communication)

| Exigence | Ce qu'elle demande | Verdict | Preuve | Manque |
|---|---|---|---|---|
| `v5.0.0-12.1.1` | TLS 1.2 et 1.3 seulement | en partie | Caddy (installation de base) | relais HTTPS du serveur hors du dépôt |
| `v5.0.0-12.1.2` | Suites de chiffrement recommandées | en partie | idem | idem |
| `v5.0.0-12.1.3` | Certificats clients mTLS vérifiés | sans objet | pas de mTLS | — |
| `v5.0.0-12.2.1` | TLS pour toute connexion d'un client | en partie | Caddy, HSTS | relais hors du dépôt |
| `v5.0.0-12.2.2` | Certificats publics reconnus | en partie | Caddy (ACME) | relais hors du dépôt |
| `v5.0.0-12.3.1` | Connexions entrantes et sortantes chiffrées | en partie | sortants en HTTPS (IA, Expo, sauvegardes, sonde) | SMTP selon le réglage de l'exploitant |
| `v5.0.0-12.3.2` | Les clients TLS vérifient les certificats | couvert | aucune désactivation de la vérification trouvée | — |
| `v5.0.0-12.3.3` | TLS entre services internes | absent | HTTP dans le réseau Docker (base, solveur, bibliothèque, stockage) | une seule machine |
| `v5.0.0-12.3.4` | Certificats de confiance entre services internes | absent | voir 12.3.3 | — |

### V13 · Configuration (Configuration)

| Exigence | Ce qu'elle demande | Verdict | Preuve | Manque |
|---|---|---|---|---|
| `v5.0.0-13.1.1` | Besoins de communication documentés | en partie | `docs/envois-sortants.md` | le contrôle des mots de passe divulgués n'y figure pas |
| `v5.0.0-13.2.1` | Composants du serveur authentifiés entre eux | couvert | jeton d'intégration de la bibliothèque, jeton de service (`jetons.js`), jeton de supervision | — |
| `v5.0.0-13.2.2` | Moindre privilège entre composants | en partie | un compte par service dans `docker-compose` | à relire |
| `v5.0.0-13.2.3` | Pas d'identifiant par défaut entre services | couvert | secrets tirés au hasard (`deploy/vps/generer-env.sh:14`) | — |
| `v5.0.0-13.2.4` | Liste des ressources externes autorisées | couvert | destinations par réglage, aucune implicite (QUA-10) | — |
| `v5.0.0-13.2.5` | Serveur restreint à une liste de destinations sortantes | absent | pas de filtrage sortant dans le dépôt | — |
| `v5.0.0-13.3.1` | Gestion des secrets (coffre) | absent | fichiers `.env` sur le serveur | — |
| `v5.0.0-13.3.2` | Accès aux secrets au plus juste | en partie | réglages lisibles par root seul (`sauvegarder.sh:16`) | — |
| `v5.0.0-13.4.1` | Pas de métadonnées git déployées | couvert | images construites ; site statique | — |
| `v5.0.0-13.4.2` | Modes de débogage coupés en production | couvert | `NODE_ENV=production` ; pas de carte des sources (`frontend/vite.config.js:139`) ; `errorHandler.js:52` | — |
| `v5.0.0-13.4.3` | Pas de liste des répertoires | couvert | nginx et Caddy sans liste | — |
| `v5.0.0-13.4.4` | Méthode TRACE refusée | couvert | aucune route TRACE | — |
| `v5.0.0-13.4.5` | Documentation interne et supervision non exposées | couvert | `/api/supervision/mesures` sous jeton (`supervisionRoutes.js`) | — |

### V14 · Protection des données (Data Protection)

| Exigence | Ce qu'elle demande | Verdict | Preuve | Manque |
|---|---|---|---|---|
| `v5.0.0-14.1.1` | Données sensibles identifiées et classées | en partie | registre des traitements (annexe) | niveaux de protection à écrire |
| `v5.0.0-14.1.2` | Exigences de protection par niveau | en partie | justificatifs (plan VSC-03a) | pas général |
| `v5.0.0-14.2.1` | Pas de donnée sensible dans l'URL | en partie | liens secrets (réinitialisation, agenda, suivi de stage) masqués dans le journal (`loggerMiddleware.js`) | jetons dans l'URL |
| `v5.0.0-14.2.2` | Pas de donnée sensible en cache des intermédiaires | en partie | `no-store` sur certaines routes (`securityMiddleware.js`) | pas partout |
| `v5.0.0-14.2.3` | Rien chez des tiers non sûrs (traceurs) | en partie | aucun traceur ; push générique par défaut | la politique de contenu de `/biblio/` admet des polices Google |
| `v5.0.0-14.2.4` | Chiffrement, conservation, journalisation des données sensibles | en partie | sauvegardes chiffrées ; purges (registre) | durées décidées le 11 déc. (registre, § 3), purges pas encore codées |
| `v5.0.0-14.3.1` | Données effacées du navigateur à la fin de la session | en partie | jeton retiré (`frontend/src/contexts/AuthContext.jsx:132`) | caches hors ligne à relire |
| `v5.0.0-14.3.2` | `Cache-Control: no-store` pour les données sensibles | en partie | `/api/auth`, `/api/admin`, questions, supervision | pas pour toute l'API |
| `v5.0.0-14.3.3` | Stockage du navigateur sans donnée sensible | en partie | préférences ; marques de l'appel hors ligne (`frontend/src/services/appelHorsLigne.js:23`) | à relire |

### V15 · Code et architecture sûrs (Secure Coding and Architecture)

| Exigence | Ce qu'elle demande | Verdict | Preuve | Manque |
|---|---|---|---|---|
| `v5.0.0-15.1.1` | Délais de correction des dépendances documentés | couvert | exceptions d'audit à 30 jours au plus (`deploy/audit-exceptions.json`) | — |
| `v5.0.0-15.1.2` | Inventaire des composants (SBOM) | absent | fichiers de verrouillage seuls | — |
| `v5.0.0-15.1.3` | Fonctions coûteuses documentées | en partie | génération et IA dans leurs plans | pas de liste |
| `v5.0.0-15.2.1` | Composants dans les délais de correction | prouvé | `npm audit` et `scripts/audit.mjs` en CI (`.github/workflows/ci-cd.yml:50`, `:114`) | — |
| `v5.0.0-15.2.2` | Défenses contre les fonctions coûteuses | couvert | une génération à la fois ; délais ; limiteurs | — |
| `v5.0.0-15.2.3` | Seulement le nécessaire en production | en partie | interactions de développement OIDC coupées | code non monté, sans garde, à retirer (`routes/historiqueAffectationRoutes.js`) |
| `v5.0.0-15.3.1` | Seuls les champs utiles renvoyés | en partie | empreinte du mot de passe exclue par défaut (`Users`, portée `withPassword`) | pas de règle générale |
| `v5.0.0-15.3.2` | Pas de redirection suivie vers l'extérieur | en partie | `redirect: "manual"` (`cours/poidsSupport.js:47`) | pas pour tous les appels |
| `v5.0.0-15.3.3` | Protection contre l'affectation de masse | en partie | listes de champs admis (`pick`) dans les routes montées | contrôleurs non montés qui recopient le corps |
| `v5.0.0-15.3.4` | Adresse IP d'origine transmise de façon sûre | couvert | `trust proxy` borné (`app.js:110`) | — |
| `v5.0.0-15.3.5` | Types et égalités strictes | en partie | validations des services ; fichiers déposés : le corps est un `Buffer` non vide avant toute lecture (`utils/depotFichier.js`, puis `Buffer.isBuffer` dans `utils/fichiers.js`, `verifierFichier` et `detecterType`). Les 8 alertes CodeQL `js/type-confusion-through-parameter-tampering` de #615 (`fichiers.js`, `oleOffice.js`, `zipOffice.js`) sont des faux positifs, fermées comme tels sur décision du chef du 24 déc. 2026 | pas de vérification systématique |
| `v5.0.0-15.3.6` | Pas de pollution de prototype | en partie | aucune fusion profonde de l'entrée trouvée | non vérifié partout |
| `v5.0.0-15.3.7` | Pas de pollution des paramètres HTTP | en partie | validation par service | paramètres répétés non refusés partout |

### V16 · Journaux et erreurs (Security Logging and Error Handling)

| Exigence | Ce qu'elle demande | Verdict | Preuve | Manque |
|---|---|---|---|---|
| `v5.0.0-16.1.1` | Inventaire des journaux | en partie | journal de sécurité et journaux du serveur décrits dans le code | pas d'inventaire écrit |
| `v5.0.0-16.2.1` | Quand, où, qui, quoi dans chaque entrée | couvert | `JournalSecurite` (date, compte, acteur, IP, navigateur) | — |
| `v5.0.0-16.2.2` | Horloges synchronisées, dates en UTC | en partie | dates en base ; fuseau de l'école à l'affichage | horloge du serveur hors du dépôt |
| `v5.0.0-16.2.3` | Journaux seulement vers les destinations documentées | couvert | base et sortie standard ; rien au-dehors | — |
| `v5.0.0-16.2.4` | Format commun | couvert | format combiné (`loggerMiddleware.js`) | — |
| `v5.0.0-16.2.5` | Données sensibles masquées dans les journaux | prouvé | `urlMasquee` (`loggerMiddleware.js`) ; `tests/utils/loggerDepot.test.js` | — |
| `v5.0.0-16.3.1` | Toute authentification journalisée | prouvé | `connexion_reussie`, `connexion_echec`, événements de la double authentification ; `journalSecurite.test.js` | — |
| `v5.0.0-16.3.2` | Refus d'autorisation journalisés | en partie | code 403 dans le journal du serveur | pas d'événement de sécurité |
| `v5.0.0-16.3.3` | Événements de sécurité et tentatives de contournement | en partie | jeton de renouvellement rejoué, double authentification bloquée | liste à écrire |
| `v5.0.0-16.3.4` | Erreurs inattendues journalisées | couvert | `middleware/errorHandler.js` | — |
| `v5.0.0-16.4.1` | Pas d'injection dans les journaux | en partie | détails en JSON | non vérifié pour le journal du serveur |
| `v5.0.0-16.4.2` | Journaux protégés contre la modification | en partie | journal en base | aucun scellement |
| `v5.0.0-16.4.3` | Journaux envoyés à un système séparé | absent | décidé : aucune erreur hors du serveur (supervision, 30 oct.) ; gardé pour le pilote (chef, 11 déc., C-3) | à revoir avec EXP-08 |
| `v5.0.0-16.5.1` | Message générique en cas d'erreur | prouvé | « Erreur serveur » en production (`errorHandler.js:52`) ; `tests/middleware/errorHandler.test.js` | — |
| `v5.0.0-16.5.2` | Fonctionnement sûr quand un service externe tombe | couvert | délais et repli (IA, solveur, service des fuites) | — |
| `v5.0.0-16.5.3` | Échec sûr, sans ouverture | couvert | erreur = refus ; dépôt sans stockage refusé | — |

### V17 · WebRTC (WebRTC)

| Exigence | Ce qu'elle demande | Verdict | Preuve | Manque |
|---|---|---|---|---|
| `v5.0.0-17.1.1` | WebRTC | sans objet | aucun WebRTC | — |
| `v5.0.0-17.2.1` | WebRTC | sans objet | aucun WebRTC | — |
| `v5.0.0-17.2.2` | WebRTC | sans objet | aucun WebRTC | — |
| `v5.0.0-17.2.3` | WebRTC | sans objet | aucun WebRTC | — |
| `v5.0.0-17.2.4` | WebRTC | sans objet | aucun WebRTC | — |
| `v5.0.0-17.3.1` | WebRTC | sans objet | aucun WebRTC | — |
| `v5.0.0-17.3.2` | WebRTC | sans objet | aucun WebRTC | — |
