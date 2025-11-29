# Guide de Déploiement - Firebase

Ce guide vous explique comment déployer votre application sur **Firebase**.

## Prérequis

1.  Un compte Google / Firebase.
2.  Node.js installé sur votre ordinateur.

## Étape 1 : Créer le Projet Firebase

1.  Allez sur la [Console Firebase](https://console.firebase.google.com/).
2.  Créez un nouveau projet (ex: `mon-calendrier-avent`).
3.  **Désactivez Google Analytics** (pas nécessaire pour ce projet).

## Étape 2 : Configurer Firestore et Storage

1.  Dans le menu de gauche, allez dans **Build > Firestore Database**.
2.  Cliquez sur **Créer une base de données**.
3.  Choisissez le mode **Production**.
4.  Sélectionnez une région proche (ex: `eur3` pour l'Europe de l'Ouest).
5.  Allez dans **Build > Storage**.
6.  Cliquez sur **Commencer**.
7.  Validez la création du bucket (mode Production).

## Étape 3 : Récupérer les Clés (Service Account)

Pour que l'application puisse écrire dans la base de données, il lui faut une clé privée.

1.  Dans la console Firebase, cliquez sur la roue dentée (Paramètres du projet).
2.  Allez dans l'onglet **Comptes de service**.
3.  Cliquez sur **Générer une nouvelle clé privée**.
4.  Un fichier JSON va se télécharger. **Gardez-le précieusement et ne le partagez jamais.**

## Étape 4 : Configurer l'Application Localement

1.  Ouvrez votre fichier `.env.local` (ou créez-le).
2.  Ajoutez les variables suivantes en utilisant les infos du fichier JSON téléchargé :

```env
# ID du projet (project_id dans le JSON)
FIREBASE_PROJECT_ID=votre-projet-id

# Email du client (client_email dans le JSON)
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@votre-projet.iam.gserviceaccount.com

# Clé privée (private_key dans le JSON)
# IMPORTANT : Copiez tout le contenu entre les guillemets, y compris les \n
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n..."

# Nom du bucket Storage (visible dans l'onglet Storage de la console)
# Généralement : votre-projet-id.firebasestorage.app
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=votre-projet-id.firebasestorage.app
```

## Étape 5 : Pousser sur GitHub

1.  Créez un nouveau dépôt sur [GitHub](https://github.com/new) (ne cochez pas "Add a README", "Add .gitignore", etc. pour qu'il soit vide).
2.  Dans votre terminal (VS Code), lancez ces commandes :

```bash
# Initialiser git (si ce n'est pas déjà fait)
git init

# Ajouter tous les fichiers
git add .

# Faire le premier commit
git commit -m "Initial commit"

# Lier votre dépôt local à GitHub (remplacez l'URL par la vôtre)
git branch -M main
git remote add origin https://github.com/VOTRE-NOM/VOTRE-PROJET.git

# Pousser le code
git push -u origin main
```

## Étape 6 : Déploiement sur Vercel (Recommandé pour Next.js + Firebase)
2.  Allez sur [Vercel](https://vercel.com) et importez votre projet GitHub.
3.  Dans la configuration du projet sur Vercel, ajoutez les **Variables d'Environnement** que vous avez mises dans `.env.local` (`FIREBASE_PROJECT_ID`, etc.).
4.  Déployez !

## Alternative : Déploiement sur Firebase Hosting

Si vous tenez absolument à tout mettre sur Firebase :

1.  Installez les outils Firebase : `npm install -g firebase-tools`
2.  Connectez-vous : `firebase login`
3.  Initialisez le projet : `firebase init`
    - Sélectionnez **Hosting** et **Functions** (pour le SSR Next.js).
    - Sélectionnez votre projet existant.
    - Répondez "Yes" pour utiliser TypeScript.
4.  Il faudra configurer `firebase.json` pour utiliser Next.js avec Cloud Functions, ce qui est plus complexe que Vercel. Je recommande vivement Vercel pour l'hébergement du site.
