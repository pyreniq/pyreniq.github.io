# Site officiel PyrénIQ

`pyreniq-public` est le dépôt public du site vitrine officiel de l’application mobile PyrénIQ :

https://nicolaslherm.github.io/pyreniq-public/

Le site présente le produit, renvoie vers l’App Store et héberge les pages publiques de confidentialité, support et suppression du compte. Il est entièrement statique, construit avec Astro et publié gratuitement avec GitHub Pages.

Il n’utilise aucun backend, compte utilisateur, outil d’analyse, cookie marketing ou ressource distante au runtime. Il ne collecte aucune donnée par défaut.

## Architecture

- Astro 6 et TypeScript strict ;
- composants `.astro` sans hydratation cliente ;
- CSS natif dans `src/styles/global.css` ;
- textes et liens communs dans `src/config/site.ts` ;
- images sources dans `src/assets`, optimisées au build ;
- sortie statique dans `dist`.

Les routes historiques utilisées par l’application mobile sont conservées :

- `/privacy.html`, compatible avec `/confidentialite/` ;
- `/support.html`, compatible avec `/support/`.

## Développement local

Node.js 22.12 ou plus récent et npm sont requis.

```sh
npm ci
npm run check
npm run build
npm run validate:build
npm run preview
```

Le preview est généralement disponible sur :

http://localhost:4321/pyreniq-public/

Pour lancer le serveur de développement :

```sh
npm run dev
```

## Tester temporairement avec une base racine

```sh
PUBLIC_SITE_URL=http://localhost:4321 \
PUBLIC_BASE_PATH=/ npm run build

PUBLIC_BASE_PATH=/ npm run validate:build
npm run preview
```

Rejouez ensuite un build normal avant de livrer les fichiers de production.

## Modifier le contenu

- accueil : `src/pages/index.astro` et `src/components/` ;
- pages publiques : `src/pages/confidentialite.astro`, `support.astro` et `suppression-compte.astro` ;
- App Store, support, SEO et routes : `src/config/site.ts` ;
- responsive et identité visuelle : `src/styles/global.css` ;
- captures et marque : `src/assets/`.

L’URL App Store est centralisée dans `src/config/site.ts` et ne doit pas être dupliquée dans les composants.

## GitHub Pages

La configuration de production utilise :

- `site` : `https://nicolaslherm.github.io` ;
- `base` : `/pyreniq-public`.

Le workflow `.github/workflows/website-pages.yml` installe les dépendances, contrôle TypeScript/Astro, construit le site, valide `dist`, puis publie uniquement ce dossier avec les actions GitHub Pages officielles.

Avant le premier déploiement, sélectionner **GitHub Actions** comme source dans Settings → Pages. Aucun déploiement n’est effectué par les commandes locales.

## Confidentialité

Le site ne collecte aucune donnée par défaut, ne dépose aucun cookie non indispensable et ne charge aucun tracker ou script analytique. Les liens App Store et email sont de simples liens externes.
