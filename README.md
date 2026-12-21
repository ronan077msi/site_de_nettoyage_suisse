# PN Services

Site commercial pour les prestations directes de nettoyage ponctuel ou régulier, de nettoyage avant état des lieux et de débarras.

## Lancer le site

```sh
npm install
npm run dev
npm run build
npm run preview
```

## Vérifier le parcours de devis

Le smoke test utilise Chrome en mode headless et un endpoint local fictif ; il ne transmet aucune demande réelle.

```sh
npm.cmd run build -- --mode smoke --base=/site_de_nettoyage_suisse/
node conversion-smoke.mjs
npm.cmd run build
node conversion-smoke.mjs --no-endpoint
```

Le premier parcours vérifie les CTA, le service prérempli, la validation, l’accusé de réception simulé et l’état d’erreur. Le second vérifie que le formulaire reste désactivé et affiche son indisponibilité sans endpoint.

## Pages publiques

- `/` — accueil et présentation des trois prestations.
- `/contact/` — formulaire de devis et informations légales/confidentialité accessibles par ancres.

## Publication et référencement

Renseigner `SITE_URL` pour produire les canonicals, `robots.txt` et le sitemap des pages publiques. Sans cette variable, le build de prévisualisation reste en `noindex`.

Le workflow GitHub Pages lit `VITE_FORM_ENDPOINT` depuis les secrets GitHub. Cet endpoint doit accepter un POST `multipart/form-data` et répondre en HTTP 2xx avec `{"ok": true}` après réception effective de la demande. Sans endpoint, le bouton de formulaire reste désactivé et l’interface indique que les devis en ligne ne sont pas disponibles.

Le workflow lit aussi `BUSINESS_EMAIL` et `BUSINESS_PHONE` depuis les variables GitHub pour les informations légales de la page contact. Vérifier ces valeurs et le service de réception avant publication.

## Formulaire

Le formulaire demande le service, une date facultative, des détails facultatifs, le nom et au moins un moyen de contact valide (e-mail ou téléphone). La confirmation et l’événement `quote_request_received` ne sont déclenchés qu’après une réponse serveur confirmant `{ "ok": true }`.

Le service de réception doit vérifier les champs côté serveur, protéger les données, prévenir les envois abusifs et suivre la politique de confidentialité réelle.

## Crédits photographiques

Les photographies illustrent les prestations ; elles ne constituent ni des témoignages ni des résultats de chantiers réalisés par PN Services.

| Visuel | Source |
| --- | --- |
| Accueil | `img_heros.jpeg` |
| Services | `img_services.jpeg` |
| Contact et détails de prestation | `img_Votre service de nettoyage.jpeg` |

Les licences OFL des polices sont conservées dans `src/assets/` et copiées dans le build.
