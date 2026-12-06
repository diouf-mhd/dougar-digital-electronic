# Khalifa — boutique Apple

Le projet prend en charge deux déploiements :

- **Vercel** : application Next.js et API Node, avec persistance Vercel Blob.
- **Gouyhost / hébergement PHP** : export statique du site et API PHP.

## Développement local

```powershell
npm install
Copy-Item .env.example .env.local
npm run dev
```

Définissez `ADMIN_PASSWORD` dans `.env.local`. Sans Vercel Blob, l'API Node utilise `.dev-data/` et `public/dev-uploads/` en local.

## Déployer sur Vercel

1. Dans Vercel, créez un **Blob Store** et reliez-le au projet.
2. Dans **Settings → Environment Variables**, définissez `ADMIN_PASSWORD` et une valeur aléatoire longue pour `SESSION_SECRET`. Le Blob Store relié fournit l’accès OIDC avec `BLOB_STORE_ID`; un `BLOB_READ_WRITE_TOKEN` peut aussi être utilisé si vous configurez un jeton read-write séparément.
3. Configurez le runtime Node.js 20 ou plus récent, puis déployez normalement avec `npm run build` (commande Vercel par défaut).

L'admin se trouve sur `/admin/`. Les données et photos envoyées depuis l'admin sont conservées dans Vercel Blob. Ne publiez jamais les valeurs réelles des secrets dans Git.

## Migrer vers Gouyhost

1. Dans `php-api/config.php`, remplacez `ADMIN_PASSWORD` par un mot de passe fort.
2. Lancez `npm run build:php`.
3. Envoyez le contenu de `out/` dans `public_html`. L'hébergement doit exécuter PHP (7.4 ou plus récent).
4. Autorisez l'écriture dans `api/` pour que PHP puisse enregistrer `api/data.json` et les photos dans `api/uploads/`.

Lors des mises à jour, conservez `api/data.json` et `api/uploads/` sur le serveur pour ne pas perdre les modifications ou photos de l'admin. Les fichiers PHP sont conservés dans `php-api/` et ne sont ajoutés au site statique que par `npm run build:php`.

## Photos et données par défaut

- Les photos des produits sont dans `public/images/`.
- Les photos du haut de page sont dans `public/images/hero/`.
- `data/products.ts` contient les valeurs par défaut ; les changements enregistrés par l'admin les remplacent.
- `npm run images` normalise les photos ; `npm run check-images` vérifie les associations.
