# Guide d'installation — SmartPrice Energy

Ce fichier explique comment installer et lancer le projet **SmartPrice Energy** sur un ordinateur local, étape par étape.

Le projet contient généralement deux parties :

```text
Price-caclculator/
├── backend/     # API Node.js / Express + MySQL + OpenRouter/OpenAI
└── frontend/    # Interface React
```

---

## 1. Objectif du projet

**SmartPrice Energy** est une application web qui permet d'estimer le prix commercial d'articles liés à l'électricité et à l'énergie.

L'utilisateur peut :

- saisir un article, par exemple : `disjoncteur 32A`, `câble solaire 4mm²`, `panneau solaire 400W`
- choisir le pays d'achat
- choisir le pays intermédiaire
- choisir le pays de vente
- ajouter les frais de transport, dédouanement, taxes, marge
- activer une provision optionnelle de 10% pour les pannes / risques
- obtenir un coût de revient et un prix de vente
- générer une analyse avec l'IA

---

## 2. Prérequis à installer

Avant de commencer, installer ces outils :

### 2.1 Node.js

Télécharger Node.js LTS :

```text
https://nodejs.org
```

Après installation, vérifier dans PowerShell ou Terminal :

```bash
node --version
npm --version
```

Exemple de résultat attendu :

```text
v20.x.x
10.x.x
```

### 2.2 XAMPP ou MySQL

Option simple pour débutants : installer XAMPP.

```text
https://www.apachefriends.org
```

Puis lancer :

```text
Apache  -> Start
MySQL   -> Start
```

### 2.3 VS Code

Télécharger Visual Studio Code :

```text
https://code.visualstudio.com
```

### 2.4 Compte OpenRouter

Créer un compte sur OpenRouter :

```text
https://openrouter.ai
```

Créer une clé API depuis :

```text
Profile -> Keys -> Create Key
```

La clé ressemble à :

```text
sk-or-v1-xxxxxxxxxxxxxxxx
```

Ne jamais publier cette clé sur GitHub.

---

## 3. Récupérer le projet depuis GitHub

Remplacer le lien par le lien réel de ton dépôt GitHub :

```bash
git clone https://github.com/USERNAME/Price-caclculator.git
cd Price-caclculator
```

Exemple :

```bash
git clone https://github.com/UNeescl0/Price-caclculator.git
cd Price-caclculator
```

---

## 4. Structure attendue du projet

Après téléchargement, la structure doit ressembler à ceci :

```text
Price-caclculator/
│
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   └── commercialController.js
│   ├── routes/
│   │   └── commercial.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   └── CommercialPage.jsx
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
│
└── INSTALLATION.md
```

La structure exacte peut changer selon ta version, mais il faut toujours avoir :

```text
backend/
frontend/
```

---

## 5. Configuration de la base de données MySQL

### 5.1 Créer la base de données

Ouvrir phpMyAdmin :

```text
http://localhost/phpmyadmin
```

Créer une nouvelle base de données :

```text
Nom : smartprice
Interclassement conseillé : utf8mb4_unicode_ci
```

### 5.2 Importer la base de données

Si le projet contient un fichier SQL, par exemple :

```text
database/smartprice.sql
```

Alors dans phpMyAdmin :

```text
smartprice -> Importer -> Choisir le fichier smartprice.sql -> Exécuter
```

### 5.3 SQL minimal si aucune base n'est fournie

Si le projet ne contient pas encore de fichier SQL, créer au minimum la table des taux de change :

```sql
CREATE DATABASE IF NOT EXISTS smartprice
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE smartprice;

CREATE TABLE IF NOT EXISTS taux_change (
    id INT AUTO_INCREMENT PRIMARY KEY,
    devise_source VARCHAR(10) NOT NULL,
    devise_cible VARCHAR(10) NOT NULL,
    taux DECIMAL(12,6) NOT NULL,
    date_mise_a_jour DATE DEFAULT (CURRENT_DATE),
    UNIQUE KEY unique_taux (devise_source, devise_cible)
);

INSERT INTO taux_change (devise_source, devise_cible, taux) VALUES
('CNY', 'MAD', 1.38),
('USD', 'MAD', 10.00),
('EUR', 'MAD', 10.80),
('TRY', 'MAD', 0.31),
('INR', 'MAD', 0.12),
('AED', 'MAD', 2.72),
('SAR', 'MAD', 2.66),
('JPY', 'MAD', 0.066),
('MAD', 'XOF', 60.00),
('MAD', 'DZD', 13.50),
('MAD', 'TND', 0.31),
('MAD', 'EUR', 0.092),
('MAD', 'USD', 0.10)
ON DUPLICATE KEY UPDATE taux = VALUES(taux);
```

---

## 6. Installer et configurer le Backend

### 6.1 Aller dans le dossier backend

```bash
cd backend
```

### 6.2 Installer les dépendances

```bash
npm install
```

Si le projet est nouveau ou si des packages manquent :

```bash
npm install express mysql2 cors dotenv openai
npm install nodemon --save-dev
```

Si le backend utilise le SDK officiel OpenRouter au lieu du package `openai`, installer aussi :

```bash
npm install @openrouter/sdk
```

### 6.3 Créer le fichier `.env`

Dans le dossier `backend`, créer un fichier :

```text
.env
```

Coller ceci dedans :

```env
PORT=5000

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=smartprice

OPENROUTER_API_KEY=sk-or-v1-colle-ta-cle-ici
```

Remplacer :

```text
sk-or-v1-colle-ta-cle-ici
```

par ta vraie clé OpenRouter.

Si ton MySQL a un mot de passe, modifier :

```env
DB_PASSWORD=ton_mot_de_passe
```

Si tu utilises XAMPP par défaut, le mot de passe est souvent vide :

```env
DB_PASSWORD=
```

### 6.4 Vérifier le script `package.json`

Dans `backend/package.json`, vérifier que tu as :

```json
{
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  }
}
```

### 6.5 Lancer le backend

```bash
npm run dev
```

Si `npm run dev` ne fonctionne pas :

```bash
npm start
```

Résultat attendu :

```text
Serveur démarré sur le port 5000
Connecté à MySQL
```

Le backend doit être disponible ici :

```text
http://localhost:5000
```

---

## 7. Installer et configurer le Frontend

Ouvrir un deuxième terminal.

### 7.1 Aller dans le dossier frontend

Depuis la racine du projet :

```bash
cd frontend
```

Si tu es encore dans `backend`, utiliser :

```bash
cd ../frontend
```

### 7.2 Installer les dépendances

```bash
npm install
```

Si des packages manquent :

```bash
npm install react-icons react-markdown
```

### 7.3 Créer un fichier `.env` frontend si nécessaire

Dans `frontend/.env`, ajouter :

```env
REACT_APP_API_URL=http://localhost:5000/api
```

Important : dans React, les variables doivent commencer par :

```text
REACT_APP_
```

### 7.4 Lancer le frontend

Pour un projet React créé avec Create React App :

```bash
npm start
```

Ne pas utiliser :

```bash
npm run dev
```

sauf si le projet utilise Vite.

Le navigateur doit s'ouvrir ici :

```text
http://localhost:3000
```

---

## 8. Lancer le projet complet

Il faut deux terminaux ouverts.

### Terminal 1 — Backend

```bash
cd Price-caclculator/backend
npm run dev
```

### Terminal 2 — Frontend

```bash
cd Price-caclculator/frontend
npm start
```

---

## 9. Tests rapides

Dans l'application, tester par exemple :

```text
Disjoncteur 32A Schneider
Câble solaire 4mm²
Panneau solaire 400W
Onduleur Huawei 10kW
Interrupteur Legrand
Batterie lithium 5kWh
```

Exemple de scénario :

```text
Article : Disjoncteur 32A Schneider
Quantité : 100
Pays source : Chine
Pays intermédiaire : Maroc
Pays de vente : Sénégal
Transport : 15%
Dédouanement : 10%
Taxes : 20%
Provision pannes / risques : activée
Marge : 30%
```

Résultat attendu :

```text
- coût total de la marchandise
- transport
- dédouanement
- taxes
- provision optionnelle 10%
- coût de revient total
- coût de revient unitaire
- prix de vente unitaire
- bénéfice total
- analyse IA
```

---

## 10. Problèmes fréquents et solutions

### Problème 1 : `npm run dev` ne marche pas dans frontend

Erreur possible :

```text
Missing script: "dev"
```

Solution :

```bash
npm start
```

Dans Create React App, la commande correcte est généralement `npm start`.

---

### Problème 2 : Erreur de connexion au backend

Vérifier que le backend est lancé :

```bash
cd backend
npm run dev
```

Vérifier aussi que le frontend appelle le bon port :

```text
http://localhost:5000/api
```

---

### Problème 3 : Erreur MySQL

Vérifier que MySQL est démarré dans XAMPP.

Vérifier aussi le fichier :

```text
backend/.env
```

Exemple :

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=smartprice
```

---

### Problème 4 : Clé OpenRouter incorrecte

Vérifier dans `backend/.env` :

```env
OPENROUTER_API_KEY=sk-or-v1-xxxxxxxx
```

Ne pas mettre d'espace avant ou après la clé.

---

### Problème 5 : `react-markdown` introuvable

Installer le package dans le frontend :

```bash
cd frontend
npm install react-markdown
```

Puis relancer :

```bash
npm start
```

---

### Problème 6 : `react-icons/fa` introuvable

Installer le package :

```bash
cd frontend
npm install react-icons
```

Puis relancer :

```bash
npm start
```

---

### Problème 7 : Le port 5000 est déjà utilisé

Changer le port dans `backend/.env` :

```env
PORT=5001
```

Puis modifier l'URL côté frontend :

```env
REACT_APP_API_URL=http://localhost:5001/api
```

Relancer backend et frontend.

---

## 11. Commandes GitHub utiles

### 11.1 Voir l'état du projet

```bash
git status
```

### 11.2 Ajouter le guide d'installation

```bash
git add INSTALLATION.md
```

### 11.3 Ajouter aussi les fichiers importants

```bash
git add .
```

### 11.4 Créer un commit

```bash
git commit -m "Add installation guide"
```

### 11.5 Envoyer vers GitHub

```bash
git push origin main
```

---

## 12. Fichiers à ne jamais envoyer sur GitHub

Ne jamais publier :

```text
backend/.env
frontend/.env
node_modules/
```

Créer ou vérifier le fichier `.gitignore` à la racine :

```gitignore
node_modules/
.env
backend/.env
frontend/.env
.DS_Store
npm-debug.log
```

Créer un fichier d'exemple sécurisé :

```text
backend/.env.example
```

Contenu conseillé :

```env
PORT=5000

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=smartprice

OPENROUTER_API_KEY=your_openrouter_api_key_here
```

---

## 13. Résumé rapide pour lancer le projet

Après installation, chaque fois que tu veux lancer le projet :

### Backend

```bash
cd Price-caclculator/backend
npm run dev
```

### Frontend

```bash
cd Price-caclculator/frontend
npm start
```

Puis ouvrir :

```text
http://localhost:3000
```

---

## 14. Faire des modifications après un push

Après avoir envoyé le projet sur GitHub, tu peux toujours modifier ton projet localement puis envoyer les changements.

Le cycle normal est :

```text
modifier les fichiers -> git status -> git add -> git commit -> git push
```

### 14.1 Modifier un fichier

Exemple : tu modifies un fichier dans VS Code :

```text
frontend/src/pages/CommercialPage.jsx
```

ou :

```text
INSTALLATION.md
```

### 14.2 Vérifier les fichiers modifiés

Dans le dossier principal du projet :

```bash
git status
```

### 14.3 Ajouter les modifications

Pour ajouter tous les fichiers modifiés :

```bash
git add .
```

Ou ajouter seulement un fichier précis :

```bash
git add INSTALLATION.md
```

### 14.4 Créer un nouveau commit

Exemple :

```bash
git commit -m "Update installation guide"
```

Autres exemples de messages de commit :

```bash
git commit -m "Fix frontend commercial page"
git commit -m "Add risk provision option"
git commit -m "Update backend commercial calculation"
git commit -m "Improve README documentation"
```

### 14.5 Envoyer les modifications vers GitHub

```bash
git push origin main
```

### 14.6 Commandes complètes après chaque modification

```bash
git status
git add .
git commit -m "Describe your changes"
git push origin main
```

### 14.7 Si GitHub contient déjà des changements

Si tu as modifié un fichier directement sur GitHub, récupère d'abord les changements :

```bash
git pull origin main
```

Puis refais :

```bash
git add .
git commit -m "Update project"
git push origin main
```

### 14.8 Si tu as publié un fichier `.env` par erreur

Si un fichier secret a été ajouté par erreur, retire-le du suivi Git :

```bash
git rm --cached backend/.env
git rm --cached frontend/.env
git commit -m "Remove env files from repository"
git push origin main
```

Ensuite, change ta clé API OpenRouter, car une clé publiée sur GitHub doit être considérée comme compromise.


---

## 15. Notes importantes

- L'IA donne une estimation, pas un prix officiel.
- Les prix peuvent varier selon le pays, le fournisseur, la marque, la quantité et la disponibilité.
- Pour un résultat plus fiable, il faut enrichir la base de données avec des prix réels.
- La clé API doit rester privée.
- Le fichier `.env` ne doit jamais être publié sur GitHub.
