# Gestion du Lycée — application web

Application de gestion administrative pour un lycée : élèves, enseignants, notes,
emploi du temps, absences, finances (entrées/sorties) et configuration
(données de l'établissement, habilitations).

Le projet a deux parties :
- `server/` — l'API backend (Node.js + Express), qui stocke les données dans un fichier `server/data/db.json`.
- `client/` — l'interface web (React + Vite), qui appelle cette API.

---

## 1. Installation en local (pour tester avant de déployer)

Prérequis : [Node.js](https://nodejs.org) version 18 ou plus, installé sur votre ordinateur.

### Démarrer le serveur

```bash
cd server
npm install
npm start
```

Le serveur écoute sur `http://localhost:4000`.

### Démarrer le client (dans un autre terminal)

```bash
cd client
cp .env.example .env
npm install
npm run dev
```

Ouvrez `http://localhost:5173` dans votre navigateur.

---

## 2. Déployer en ligne (accessible par une URL, depuis n'importe quel ordinateur)

La façon la plus simple, sans gérer de serveur vous-même :

### Étape A — Déployer le backend (API)

Utilisez un hébergeur qui garde un disque persistant, par exemple **Render** ou **Railway** (les deux ont une offre gratuite ou très bon marché) :

1. Créez un compte sur [render.com](https://render.com) (ou railway.app).
2. Créez un nouveau **Web Service**, en pointant vers le dossier `server/` de ce projet (déposé sur GitHub, ou envoyé directement).
3. Render détecte `npm install` puis `npm start` automatiquement.
4. Important : activez un **disque persistant** (« Persistent Disk ») monté sur `/app/data` (ou l'équivalent chez votre hébergeur), sinon les données seraient effacées à chaque redéploiement.
5. Une fois déployé, notez l'URL fournie, par exemple `https://lycee-api.onrender.com`.

### Étape B — Déployer le frontend (interface)

1. Créez un compte sur [vercel.com](https://vercel.com) ou [netlify.com](https://netlify.com).
2. Importez le dossier `client/` de ce projet.
3. Dans les paramètres du projet, ajoutez la variable d'environnement :
   - `VITE_API_URL` = l'URL de votre backend (ex. `https://lycee-api.onrender.com`)
4. Lancez le déploiement. Vercel/Netlify exécutent `npm run build` automatiquement et vous donnent une URL publique, par exemple `https://gestion-lycee.vercel.app`.

C'est cette URL (`https://gestion-lycee.vercel.app`) que vous partagez à tous les postes du lycée : aucune installation n'est nécessaire, un navigateur suffit.

---

## 3. Alternative : déployer sur votre propre serveur (VPS) avec Docker

Si le lycée dispose déjà d'un serveur (interne ou loué), vous pouvez tout héberger vous-même.

```bash
# Construire et démarrer le backend
cd server
docker build -t lycee-server .
docker run -d -p 4000:4000 -v $(pwd)/data:/app/data --name lycee-server lycee-server

# Construire le frontend pour la production
cd ../client
echo "VITE_API_URL=http://VOTRE_IP_OU_DOMAINE:4000" > .env
npm install
npm run build
```

Le dossier `client/dist` généré contient l'application statique : servez-le avec n'importe quel serveur web (Nginx, Apache, ou même `npx serve dist`).

---

## 4. Connexion et rôles

L'application impose désormais une connexion (email + mot de passe) avant d'accéder aux données.

### Premier démarrage

Au tout premier démarrage du serveur (quand aucun utilisateur n'existe encore), un compte **Administrateur** est créé automatiquement. Ses identifiants sont :
- Email : celui défini par `ADMIN_EMAIL` dans votre `.env` (par défaut `admin@lycee.local`)
- Mot de passe : celui défini par `ADMIN_PASSWORD` dans votre `.env` (par défaut `admin1234`)

**Important : connectez-vous avec ce compte puis changez immédiatement le mot de passe** via Configuration → Mon compte. Pensez aussi à définir un `JWT_SECRET` fort dans votre `.env` de production (une longue chaîne aléatoire).

### Rôles disponibles et droits

| Rôle | Élèves | Enseignants | Notes | Emploi du temps | Absences | Finances | Configuration |
|---|---|---|---|---|---|---|---|
| Administrateur | écriture | écriture | écriture | écriture | écriture | écriture | écriture + habilitations |
| Direction | écriture | écriture | écriture | écriture | écriture | écriture | lecture |
| Enseignant | lecture | lecture | écriture | lecture | écriture | — | — |
| Secrétariat | écriture | écriture | lecture | écriture | écriture | écriture | — |
| Comptabilité | — | — | — | — | — | écriture | — |
| Vie scolaire | lecture | lecture | — | lecture | écriture | — | — |

Seul le rôle **Administrateur** peut créer, modifier ou désactiver des comptes (Configuration → Habilitations). Chaque utilisateur peut changer son propre mot de passe depuis Configuration → Mon compte, quel que soit son rôle.

Ces droits sont appliqués aussi bien côté interface (les boutons/modules non autorisés sont masqués) que côté serveur (toute tentative directe sur l'API est également bloquée), pour rester fiable même si quelqu'un contourne l'interface.

---

## 5. Notes importantes

- **Sauvegarde** : toutes les données sont dans `server/data/db.json`. Faites des sauvegardes régulières de ce fichier (copie automatique quotidienne recommandée).
- **Logo** : limité à 1,5 Mo pour rester raisonnable en taille.
- **Sécurité** : la connexion est désormais obligatoire (voir section 4 ci-dessus). Changez le mot de passe administrateur par défaut dès la première connexion et définissez un `JWT_SECRET` fort en production.
- **Plusieurs postes simultanés** : oui, comme les données passent par un serveur central, tous les postes voient les mêmes informations en temps quasi réel (après actualisation de la page).
