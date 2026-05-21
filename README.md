# PRTheory — Plateforme Communauté Casino

## Stack
- **Backend** : Node.js + Express + MongoDB (Mongoose)
- **Auth** : JWT (7 jours)
- **Frontend** : HTML/CSS/JS vanilla SPA, servi par Express
- **Hébergement** : Render (web service) + MongoDB Atlas

## Structure
```
prtheory/
├── backend/
│   ├── server.js           ← point d'entrée
│   ├── models/
│   │   ├── User.js         ← utilisateurs + comptes casino
│   │   ├── Transaction.js  ← wagers et dépôts
│   │   ├── ShopItem.js     ← articles boutique
│   │   └── Redemption.js   ← échanges effectués
│   ├── routes/
│   │   ├── auth.js         ← /api/auth/register + login
│   │   ├── user.js         ← /api/user/me, stats, transactions, casino-accounts
│   │   ├── leaderboard.js  ← /api/leaderboard?casino=&period=
│   │   ├── shop.js         ← /api/shop + redeem
│   │   └── admin.js        ← /api/admin/* (protégé)
│   └── middleware/
│       ├── auth.js         ← vérification JWT
│       └── admin.js        ← vérification rôle admin
└── frontend/
    ├── index.html          ← SPA shell
    ├── css/main.css        ← design system PRTheory
    └── js/
        ├── api.js          ← toutes les requêtes API
        ├── auth.js         ← état auth + toast + modal
        ├── router.js       ← SPA router hash-based
        └── pages/
            ├── home.js
            ├── casinos.js
            ├── leaderboard.js
            ├── shop.js
            └── dashboard.js  ← + login + register
```

## Déploiement Render

### 1. MongoDB Atlas
1. Crée un cluster gratuit sur https://cloud.mongodb.com
2. Crée un user BDD + whitelist `0.0.0.0/0`
3. Récupère la connection string : `mongodb+srv://user:pass@cluster.mongodb.net/prtheory`

### 2. Render
1. Push ce repo sur GitHub
2. Render > New Web Service > connecte ton repo
3. **Root Directory** : `backend`
4. **Build command** : `npm install`
5. **Start command** : `npm start`
6. Variables d'environnement :
   - `MONGODB_URI` = ta connection string Atlas
   - `JWT_SECRET` = une longue chaîne aléatoire (ex: `openssl rand -hex 32`)

### 3. Premier lancement — créer le compte admin
```bash
# Via curl, après déploiement :
curl -X POST https://ton-app.onrender.com/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","email":"ton@email.com","password":"motdepasse"}'

# Puis manuellement dans MongoDB Atlas, changer role "user" → "admin" pour cet utilisateur
# Ou via MongoDB Compass : collection users, champ role = "admin"
```

### 4. Initialiser la boutique (en tant qu'admin)
```bash
# Récupère d'abord ton token JWT via /api/auth/login, puis :
curl -X POST https://ton-app.onrender.com/api/admin/seed-shop \
  -H "Authorization: Bearer TON_TOKEN"
```

## Routes Admin

| Méthode | Route | Description |
|---------|-------|-------------|
| POST | `/api/admin/transaction` | Ajouter un wager/dépôt pour un user |
| POST | `/api/admin/transaction/bulk` | Import en masse |
| GET | `/api/admin/users` | Tous les users |
| POST | `/api/admin/shop/item` | Créer un item boutique |
| GET | `/api/admin/redemptions` | Échanges en attente |
| PUT | `/api/admin/redemptions/:id` | Marquer comme livré |

### Exemple : créditer un wager manuellement
```bash
curl -X POST https://ton-app.onrender.com/api/admin/transaction \
  -H "Authorization: Bearer TON_TOKEN_ADMIN" \
  -H "Content-Type: application/json" \
  -d '{
    "userIdentifier": "DarkKnight_77",
    "casino": "ezz",
    "type": "wager",
    "amount": 5000,
    "note": "Wager Race semaine 21"
  }'
```

## Système de Points
- **1 point** par €1 wagéré
- **2 points** par €1 déposé
- Points crédités manuellement chaque semaine via l'API admin
- Les points sont permanents (jamais expirés, sauf si échangés)

## Pages
- `/` (`#home`) — landing + mini leaderboard
- `#casinos` — présentation des 3 casinos + codes promo
- `#leaderboard` — classement live par casino + période
- `#shop` — boutique échange de points
- `#dashboard` — espace membre (auth requis)
- `#login` / `#register` — auth
