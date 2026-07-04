# 💎 Maison Lumière — boutique de joaillerie (démo)

Mini-app **React (Vite)** simulant une boutique de haute joaillerie type Cartier,
avec une **librairie de state management maison** (`src/lib/store.js`, ~90 lignes).

Toutes les données sont **fictives** : produits, images (Unsplash + fallback SVG),
comptes et paiements. Aucun vrai backend, aucun vrai paiement.

---

## 🚀 Lancer la démo

Pré-requis : **Node.js ≥ 18** (testé sur Node 20).

```bash
cd bijoux-shop     # dossier du projet
npm install        # 1ère fois seulement (~15s)
npm run dev        # démarre le serveur
```

Puis ouvrir dans le navigateur : **http://localhost:5173**

> Le serveur reste actif dans le terminal. `Ctrl + C` pour l'arrêter.

### Autres commandes

```bash
npm run build      # build de production -> dossier dist/
npm run preview    # sert le build de production en local
```

### Ouvrir automatiquement dans Chrome (macOS)

```bash
npm run dev &                                   # serveur en arrière-plan
open -a "Google Chrome" http://localhost:5173   # ouvre Chrome
```

---

## 🔑 Comptes de démonstration

| Rôle       | E-mail             | Mot de passe  |
| ---------- | ------------------ | ------------- |
| **Admin**  | `admin@bijoux.fr`  | `Admin@1234`  |
| **Client** | `client@bijoux.fr` | `Client@1234` |

Les identifiants sont aussi rappelés dans la fenêtre de connexion.

---

## 🧭 Que tester (parcours démo)

1. **Accueil** → parcourir la hero, les univers, la sélection.
2. **Boutique** → filtrer par catégorie, trier par prix / notes.
3. **Fiche produit** → choisir une quantité, *Ajouter au panier* ou *Acheter*.
4. **Panier** → modifier les quantités, retirer, voir le total.
5. **Commande** → cliquer *Passer la commande* :
   - non connecté → la fenêtre de connexion s'ouvre ;
   - connecté → formulaire livraison + paiement (fictif, ex. carte `4242 4242 4242 4242`).
6. **Inscription** → créer un compte (validation FR complète, voir plus bas).
7. **Profil** (`👤` en haut) → infos perso, se déconnecter.
8. **Admin** → se connecter en admin → Profil → **Gestion des assets** :
   ajouter / supprimer une création (elle apparaît aussitôt dans la boutique).

> Comptes et panier sont **persistés** (localStorage) : ils survivent au rafraîchissement.
> Pour repartir de zéro : vider le stockage local du site (DevTools → Application → Local Storage).

---

## ✅ Validation des formulaires (normes FR)

- **E-mail** : format `nom@domaine.fr`.
- **Mot de passe** (inscription) : 8 caractères min., 1 majuscule, 1 minuscule,
  1 chiffre, 1 caractère spécial — avec **jauge de sécurité**.
- **Confirmation** de mot de passe.
- **Nom / prénom** : lettres accentuées, tirets, apostrophes.
- **Téléphone** : format français (`06 12 34 56 78` ou `+33 …`).
- **Code postal** : 5 chiffres.
- **Carte bancaire** : 16 chiffres, expiration `MM/AA` future, cryptogramme 3 chiffres.

Erreurs affichées au *blur* et à la soumission ; scroll auto vers le 1er champ en erreur.

---

## 🧩 La librairie de state — `minï`

API façon Zustand, bâtie sur `useSyncExternalStore` :

```js
import { createStore } from './lib/store.js';

const useCart = createStore(
  (set, get) => ({
    items: [],
    add: (p) => set((s) => ({ items: [...s.items, p] })),
  }),
  { persist: { key: 'cart', pick: (s) => ({ items: s.items }) } },
);

// dans un composant : état complet, ou sélecteur (égalité superficielle)
const items = useCart((s) => s.items);
// hors React
useCart.getState().add(product);
```

Fonctionnalités : sélecteurs avec `shallowEqual` (pas de boucle de rendu),
persistance `localStorage` optionnelle, accès hors-React via `getState` / `setState`.

---

## 📁 Structure

```
bijoux-shop/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx            point d'entrée + router
    ├── App.jsx             layout + routes
    ├── lib/store.js        ⭐ librairie de state (le cœur)
    ├── stores/             auth · cart · products · ui · toast
    ├── api/fakeApi.js      backend simulé (latence, localStorage, comptes seedés)
    ├── data/products.js    catalogue fictif
    ├── utils/              validation (FR) · format prix (€) · placeholder SVG
    ├── components/         Header · Footer · ProductCard · AuthModal · Toasts · …
    ├── pages/              Home · Boutique · ProductDetail · Cart · Checkout · Profile · NotFound
    └── styles/index.css    thème noir / crème / or
```

---

## ⚙️ Stack

- **React 18** + **React Router 6**
- **Vite 5** (dev server + build)
- State management : **maison** (`src/lib/store.js`), zéro dépendance externe

## ⚠️ Avertissements (démo uniquement)

- Les mots de passe sont stockés en clair dans `localStorage` — **jamais** en production.
- Aucune donnée n'est envoyée à un serveur ; le paiement est simulé.
- Images et prix sont fictifs.
