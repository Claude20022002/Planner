# MOB-01 · Essai de l'application sur un vrai téléphone

Feuille d'essai du lot MOB-01 : l'application est installée sur un Android d'entrée de gamme, et
quatre parcours y sont déroulés — **connexion, emploi du temps, scan d'appel, notification reçue** —
avec des captures rangées dans la recette. C'est le critère de « terminé » du lot, écrit dans
[`MOB-application.md`](../plan/modules/MOB-application.md).

Un essai se note dans le journal ci-dessous, la ligne la plus récente en haut. Un essai raté s'écrit
aussi : c'est lui qui apprend quelque chose. Les défauts trouvés deviennent une ligne du journal
avec leur gravité, et une fiche de session si la correction demande du code.

## 1. Journal des essais

| Date | Appareil (Android, RAM) | Version essayée | Parcours réussis | Ouverture à froid | Défauts | Captures |
|---|---|---|---|---|---|---|
| — | — | — | — | — | — | — |

## 2. Ce que l'essai doit prouver

| Repère | Parcours | Réussi si |
|---|---|---|
| P1 | **Connexion** | l'étudiant entre son identifiant et son mot de passe et arrive au Tableau ; un mot de passe faux est refusé avec un message compréhensible ; l'adresse de l'école peut être changée avant la connexion |
| P2 | **Emploi du temps** | le Tableau montre la prochaine séance, puis la journée ; l'onglet Semaine parcourt les semaines ; une séance ouvre sa fiche (cours, salle, groupe, enseignant) ; les flèches précédent/suivant répondent sans gel |
| P3 | **Scan d'appel** | la caméra s'ouvre, le QR projeté par l'enseignant est lu, la présence est enregistrée et confirmée à l'écran ; un second balayage du même code ne crée pas de doublon |
| P4 | **Notification reçue** | une alerte (report, annulation, changement) apparaît dans la cloche des alertes et, sur un téléphone capable de push, dans le tiroir de notifications ; la toucher ouvre l'écran concerné |
| P0 | **Mesure de départ** (MOB-03, EP-3) | l'ouverture à froid est chronométrée trois fois ; la valeur est notée dans la colonne « Ouverture à froid », avec la marque et la mémoire du téléphone |

P0 ne se rattache pas à MOB-01 : il fournit la mesure de référence que MOB-03 compare après
optimisation. Sur le même appareil, les trois chronométrages et le parcours P2 disent si l'emploi du
temps tient la promesse de EP-3.

## 3. Préparation (une fois par essai)

1. **Le serveur tourne sur le PC du test**, accessible depuis le téléphone :
   - base de développement démarrée (conteneur MySQL), migrations à jour, `node seed.js` passé ;
   - séances présentes pour la semaine : l'application ne montre que ce que le serveur donne ;
   - `cd backend && node server.js`, puis `http://<ip-du-PC>:5000/health` répond.
2. **Le téléphone est sur le même réseau Wi-Fi que le PC.** L'adresse du PC se lit avec
   `ipconfig` (interface Wi-Fi, IPv4).
3. **Le navigateur du téléphone ouvre `http://<ip-du-PC>:5000/health`.** Si la page ne s'ouvre pas,
   le pare-feu du PC bloque le port : autoriser Node.js sur le réseau privé, ou passer Expo en mode
   `--tunnel`. C'est la cause la plus fréquente d'un essai qui échoue avant de commencer.
4. **Expo Go est installé sur le téléphone** (version du SDK 57), et l'application se lance :
   ```bash
   cd mobile
   EXPO_PUBLIC_API_URL=http://<ip-du-PC>:5000 npx expo start
   ```
   puis lecture du QR affiché dans le terminal avec Expo Go. Sur le réseau de l'école, l'adresse
   `192.168.x.y:5000` doit être écrite en entier : sans elle, l'application demande l'adresse au
   premier lancement (écran « Adresse de l'école »).
5. **Comptes de démonstration** (mot de passe `password123`) :

   | Rôle | Identifiant | Usage dans l'essai |
   |---|---|---|
   | Étudiant | `hamza.benali0@hestim.ma` | P1, P2, P3, P4 |
   | Enseignant | `adil.benkirane0@hestim.ma` | projette le QR de l'appel (côté site, P3) |
   | Responsable | `nadia.ouazzani1@hestim.ma` | P4, alerte envoyée vers l'étudiant |

6. **Le site web est ouvert sur le PC**, connecté en enseignant : c'est lui qui projette le QR de
   l'appel (P3). Sur la version fusionnée qui porte MOB-02, la même action existe dans
   l'application de l'enseignant ; d'ici là, le site fait foi.

## 4. Déroulé

### P1 · Connexion

1. Ouvrir l'application, puis toucher le lien d'adresse sous le bouton si l'écran de connexion
   l'affiche : l'adresse de l'école est visible et modifiable.
2. Saisir `hamza.benali0@hestim.ma`, un mot de passe **faux**, valider : le refus s'affiche, l'écran
   reste utilisable, rien ne tourne en boucle.
3. Saisir `password123`, valider : le Tableau s'ouvre.

À noter : le temps de la première connexion, le texte exact du refus, et si le clavier cache le
bouton de validation.

### P2 · Emploi du temps

1. Tableau : vérifier la prochaine séance (cours, heure, salle, groupe), puis « Aujourd'hui ».
2. Onglet Semaine : parcourir une semaine en arrière et une en avant, sans gel ni écran vide.
3. Toucher une séance : la fiche s'ouvre avec le cours, la salle, le groupe et l'enseignant.
4. Éteindre le Wi-Fi et les données mobiles, relire la semaine déjà ouverte : elle reste lisible
   avec la date de sa dernière mise à jour. Rallumer le réseau : le contenu se rafraîchit.

À noter : le temps de réponse des flèches, la lisibilité en plein soleil (luminosité maximale), et
si une ligne de séance tient sans troncature à la taille de police par défaut puis à 130 %.

### P3 · Scan d'appel

1. Sur le site, en enseignant, ouvrir la séance du jour et projeter le QR de l'appel.
2. Sur le téléphone, onglet Scan : autoriser la caméra la première fois, puis cadrer le QR.
3. L'écran confirme la présence (étudiant, cours, heure).
4. Balayer de nouveau le même QR : le message indique que la présence est déjà enregistrée, sans
   doublon.

À noter : l'autorisation de caméra demandée une seule fois, la netteté du viseur, et le délai entre
la lecture et la confirmation.

Cas à essayer si le temps le permet : un QR d'une autre classe (refus attendu), un QR périmé
(refus attendu, avec possibilité de réessayer).

### P4 · Notification reçue

1. Depuis le site, en responsable, envoyer une alerte à l'étudiant (report ou annulation d'une de
   ses séances).
2. Sur le téléphone, ouvrir la cloche des alertes : l'alerte y figure avec son texte et sa date.
3. La toucher : l'écran concerné s'ouvre (la semaine de la séance, pas la semaine en cours).
4. Sur un téléphone capable de push, vérifier la réception dans le tiroir de notifications.

**Limite connue d'Expo Go** : sur Android, les notifications push ne fonctionnent pas dans Expo Go
(cf. `mobile/README.md`). Dans cet essai, P4 se limite donc à la cloche des alertes ; la réception
dans le tiroir demande une version de développement (`npx eas-cli@latest build --profile development`)
et se note « non essayé sous Expo Go » plutôt que « échec ».

## 5. Ce qu'Expo Go empêche d'essayer

| Fonction | Pourquoi | Où se rattache l'essai |
|---|---|---|
| Notification push dans le tiroir | Expo Go sur Android ne reçoit pas de push | P4, version de développement |
| Coffre de l'appel hors ligne (MOB-08) | Expo Go ne fournit pas SQLCipher : le coffre refuse de s'ouvrir et l'écran affiche « indisponible » | essai séparé, sur une version de développement |

Ces deux points ne bloquent pas MOB-01 : les quatre parcours demandés par le plan se déroulent dans
Expo Go.

## 6. Mesures

| Mesure | Comment | Valeur du jour |
|---|---|---|
| Ouverture à froid | arrêter l'application, la relancer, chronométrer jusqu'au Tableau ; trois fois, garder la médiane | — |
| Temps de la connexion | du toucher « Se connecter » à l'affichage du Tableau | — |
| Réponse des flèches de semaine | toucher, chronométrer jusqu'au contenu de la nouvelle semaine | — |
| Lecture du QR | du cadrage à la confirmation de présence | — |

Le seuil de EP-3 est **moins de 2 s** pour l'ouverture, sur le téléphone de référence. Le téléphone
retenu pour les essais est noté dans le journal : c'est lui qui sert à MOB-03.

## 7. Après l'essai

1. Remplir la ligne du journal (date, appareil, version, parcours réussis, mesures, défauts).
2. Ranger les captures dans `docs/recette/captures-mob-01/`, nommées `P1-connexion.png`,
   `P2-semaine.png`, `P3-scan.png`, `P4-alerte.png`.
3. Pour chaque défaut : gravité (bloquant, majeur, mineur), parcours concerné, et la suite — fiche
   de session si la correction demande du code, simple note sinon.
4. Reporter la valeur d'ouverture à froid dans la ligne MOB-03 du suivi, sans modifier ce dernier :
   la mise à jour du suivi revient au chef de projet.
