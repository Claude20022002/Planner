# Identifiants neutres pour l'application mobile

Statut **à viser par le chef**. Mission du 30 novembre 2026, relevé sur `origin/main` à `59a688d7`. Le correctif M-12 a neutralisé le nom affiché et les permissions. Il avait explicitement conservé les identifiants de distribution de l'école pilote.

## Relevé et effets

| Emplacement | Constat | Effet et proposition |
|---|---|---|
| `mobile/app.json:4` | Slug Expo `hestim-planner`. | Proposer `planner`, sous réserve de disponibilité dans le compte Expo choisi. Coût faible côté appareil. Vérifier les références au projet Expo, les liens de partage et l'association EAS avant de renommer un projet existant. |
| `mobile/app.json:8` | Schéma `hestim`. Aucune URL littérale `hestim://` ou forme encodée dans les sources suivies. | Proposer `planner`. Coût faible si aucun lien externe ne dépend de l'ancien schéma. Une nouvelle compilation native est nécessaire. Vérifier QR codes, liens et redirections éventuels hors dépôt avant de retirer l'ancien schéma. |
| `mobile/app.json:12,28` | Android `android.package` et iOS `ios.bundleIdentifier` valent `com.hestim.planner`. | Utiliser le même identifiant DNS inversé sur les deux plateformes, construit sur un domaine confirmé par le chef. Le système traite la nouvelle application comme une installation distincte. Les installations existantes gardent leur ancienne version et leurs données locales. La nouvelle application demande une reconnexion et un nouvel enregistrement des notifications. |
| `mobile/eas.json:17,23` et `mobile/src/config.js` | Les profils preview et production pointent vers le serveur pilote. Le commentaire de configuration documente cette valeur. Aucun des quatre identifiants dans `eas.json`. Les versions EAS sont distantes. | Confirmer le compte, le projet EAS, les profils, les compteurs de version et les identifiants de signature et de notifications pour le nouveau paquet. Les profils EAS déterminent aussi le serveur ciblé. Voir la question 5. |
| Configuration native | Aucun fichier suivi dans `mobile/android` ou `mobile/ios`. `mobile/.gitignore` ignore les dossiers générés. Aucun identifiant de projet EAS dans `app.json` sur cette base. | Après visa, générer dans une copie jetable et contrôler `applicationId`, manifeste Android, `PRODUCT_BUNDLE_IDENTIFIER` et `CFBundleURLTypes` sur iOS. Confirmer les liaisons et les identifiants distants auprès du chef. |
| `mobile/__tests__/cache.test.js:19–22` | Quatre assertions figent les anciennes valeurs. Les tests d'authentification et de thème référencent aussi des clés locales historiques. | Remplacer les quatre assertions par les valeurs visées. Les clés locales relèvent de la compatibilité des données d'une installation. |
| `mobile/package.json:2`, `mobile/package-lock.json:2,8` | Nom npm privé `hestim-planner-mobile`. | Proposer `planner-mobile` dans le manifeste et le verrou. Impact limité à l'identité du projet npm local. |
| Documentation | Le titre de `mobile/README.md` porte encore l'ancien nom et le guide décrit EAS, le compte Expo et l'URL des profils. La conception et la fiche M-12 du 22 novembre documentent la conservation des identifiants. | Actualiser le guide actif selon les réponses, et référencer ce plan depuis la documentation mobile. Les mentions dans la conception M-12 attestent de la décision de l'époque. |
| `scripts/verifier-neutre.mjs:8–12,26–37,40–49` | Le filtre `/HESTIM\|hestim\.ma\|Stendhal\|Gandhi/` lit `mobile/app.json` mais laisse passer les identifiants minuscules. Aucune exception explicite pour ce fichier. EAS, les manifestes npm et la documentation mobile ne sont pas dans la liste des fichiers mobiles lus. L'exception mobile existante couvre `IntroLogo.jsx` pour l'école pilote. | Contrôler explicitement les quatre champs Expo et le nom npm mobile contre les anciens identifiants, avec un message indiquant le champ fautif. Conserver la portée du filtre global et de ses exceptions. Contrôler le guide et EAS selon la décision sur les profils. |

Le relevé mobile a également trouvé des clés de stockage, des champs ClassQuiz, un libellé de test du terminal et les références de l'intro de l'école. La recherche à l'échelle du dépôt retrouve aussi des homonymes dans l'émetteur de jetons, les UID de calendrier, la dérivation MFA et les archives de présentation. Ces usages ont leurs propres contrats.

Pour Google Play, un autre identifiant Android crée une autre application. Apple impose une nouvelle fiche après le premier téléversement d'une build avec l'ancien identifiant. Avant ce seuil, une fiche iOS existante peut encore basculer vers le nouvel identifiant. [Android Developers](https://developer.android.com/build/configure-app-module) · [Apple Developer](https://developer.apple.com/documentation/xcode/changing-the-bundle-identifier) · [Configuration Expo](https://docs.expo.dev/versions/latest/config/app/) · [Liens Expo](https://docs.expo.dev/linking/into-your-app/)

## Questions pour le chef

1. Quel domaine l'équipe possède-t-elle pour les identifiants Android et iOS ? Proposition : confirmer le domaine, adopter son DNS inversé avec le suffixe `.planner` pour les deux plateformes et vérifier sa disponibilité.
2. Quels slug et schéma retenir ? Proposition : `planner` pour les deux, avec vérification dans le compte Expo et essai d'un lien sur les deux plateformes.
3. À quel moment et dans quel ordre basculer ? Proposition : relever d'abord l'état des comptes, des liens et des installations pilotes, puis appliquer les quatre changements ensemble avant le premier téléversement dans les magasins. Si le domaine tarde et que les liens et le projet Expo sont vérifiés, le slug et le schéma peuvent être traités en premier.
4. Quelles installations ou fiches existent déjà ? Proposition : relever APK installés, pistes Play, premiers téléversements Apple et liens distribués. Si seuls des APK pilotes circulent, prévenir les testeurs de la réinstallation, de la reconnexion et du traitement des données locales, en particulier les saisies d'appel en attente de synchronisation.
5. Quel compte Expo et quelles URL doivent porter les profils ? Proposition : garder preview pour le serveur pilote, fournir l'URL de production approuvée par configuration EAS avant une compilation destinée aux magasins et préciser la procédure dans le guide.
6. Neutraliser aussi le nom npm et le titre du guide ? Proposition : adopter `planner-mobile` et « Planner — application mobile étudiant » dans le même lot.

## Vérification après visa

- Exécuter le test mobile ciblé, vérifier la cohérence manifeste/verrou, puis lancer `node scripts/verifier-neutre.mjs`. Vérifier qu'une réintroduction de chaque ancienne valeur fait échouer le contrôle ciblé.
- Lire la configuration Expo résolue et les configurations natives générées sur les plateformes disponibles. Vérifier le nouveau lien, le lancement, la connexion et les notifications sur une version de test autorisée. Vérifier que l'ancienne installation et la nouvelle sont distinctes lorsque des APK pilotes existent.
- Le chef contrôle les comptes EAS et magasins, les signatures, les notifications et le serveur cible avant de lancer les opérations de distribution.
