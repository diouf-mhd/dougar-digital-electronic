# Khalifa — boutique Apple (Next.js + admin PHP)

## 1. Travailler sur le projet
    npm install
    npm run dev          # http://localhost:3000  (l'admin ne marche pas en local sans PHP, c'est normal)

## 2. Mettre vos photos
Dans `public/images/` il y a un dossier par produit (ex : `iphone-18-pro-max/`).
Chaque dossier contient un fichier `A-METTRE.txt` qui liste les noms exacts des photos (une par couleur).
Photos du haut de page : `public/images/hero/slide-1.jpg` … `slide-6.jpg`.
Pour tout mettre au même format (800x1000, fond blanc) :  `npm run images`

## 3. Générer le site à héberger
    npm run build
Le dossier `out/` contient le site complet (y compris `out/api/` pour l'admin).
Envoyez **le contenu** de `out/` dans `htdocs` (ou `public_html`) de votre hébergement (PHP requis).

## 4. Page administrateur
Adresse : `https://votre-site.com/admin/`
Mot de passe : défini dans `public/api/config.php` (`ADMIN_PASSWORD`) — pensez à le changer.
Vous pouvez : changer les prix (un par un ou +/- X % d'un coup), masquer un produit, le marquer « Épuisé »,
mettre une étiquette (Promo…), renommer un produit, et modifier nom du site, numéro WhatsApp, contacts.
Les modifications sont enregistrées dans `api/data.json` sur le serveur.

Important :
- Le dossier `api/` doit être accessible en écriture sur le serveur (droits 755 ou 775).
- Quand vous mettez le site à jour, ne supprimez pas `api/data.json` (sinon vos prix modifiés sont perdus).
- Les prix de `data/products.ts` servent de valeurs de départ ; ceux de l'admin les remplacent.
