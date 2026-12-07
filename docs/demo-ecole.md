# Lancer l'application avec les données de l'école (démonstration)

Étude MOB-ODOO. **Aucun fichier de production n'est modifié** : l'application mobile reste telle quelle, seule son adresse d'API change. Le serveur de démonstration remplace Planner et lit des JSON conformes à [data-contract.md](data-contract.md).

## 1. Vérifier les données

```bash
node scripts/validate-json.mjs --exemples                              # exemples du dépôt
node scripts/validate-json.mjs emploi-du-temps mon-dossier/emploi-du-temps.json   # un fichier reçu
```

Sortie `OK`, ou la liste des champs non conformes (chemin et raison). Code de sortie 1 si un fichier est refusé.

## 2. Démarrer le serveur de démonstration

```bash
# Exemples du dépôt, dates ramenées à aujourd'hui
node scripts/serveur-demo-odoo.mjs --exemples nominal --decaler
# Données de l'école : un dossier avec connexion.json, emploi-du-temps.json, alertes.json, annonces.json
node scripts/serveur-demo-odoo.mjs --dossier ./donnees-ecole --port 3100
```

Le serveur refuse de démarrer si un fichier est absent ou non conforme. Cas disponibles : `nominal`, `limite`, `vide`.

## 3. Lancer l'application

Téléphone et ordinateur sur le même Wi-Fi ; `192.168.1.10` = adresse IP du PC.

```bash
cd mobile
npm install
EXPO_PUBLIC_API_URL=http://192.168.1.10:3100 npx expo start     # PowerShell : $env:EXPO_PUBLIC_API_URL="http://192.168.1.10:3100"
```

Connexion : n'importe quel identifiant et mot de passe (le serveur de démonstration accepte tout). Écrans qui répondent : Tableau, Semaine, Alertes, Annonces, Compte. Les autres onglets (quiz, jeux, bibliothèque) affichent une erreur : hors démonstration.

## 4. Limites

- `http://` n'est accepté qu'en développement (`mobile/src/config.js:127`) : un APK de démonstration exige une adresse HTTPS.
- Le chargement n'a pas été essayé sur un téléphone dans cette session ; le serveur est testé par `node --test scripts/tests/contrat-odoo.test.mjs`.
