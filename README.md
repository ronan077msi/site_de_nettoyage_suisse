# PN Services

Site en français romand pour les demandes de nettoyage ponctuel ou régulier dans le canton de Vaud. PN Services facilite gratuitement la mise en relation avec des professionnels du nettoyage.

## Lancer le site

```sh
npm install
npm run dev
npm run build
npm run preview
```

## SEO et publication

Sans `SITE_URL`, la prévisualisation reste en `noindex` et le sitemap est vide. Le workflow GitHub Pages renseigne l'URL canonique avec le chemin du projet, puis génère les canoniques, `robots.txt` et le sitemap des pages publiques. Pour un autre domaine, renseigner `SITE_URL` avec sa base HTTPS, chemin compris si le site n'est pas à la racine.

Les coordonnées de l'exploitant sont injectées depuis les variables `BUSINESS_*`. Elles doivent être renseignées avec les informations réelles avant publication.

## Formulaire

`VITE_FORM_ENDPOINT` configure le service de réception. Le navigateur envoie un POST `multipart/form-data`; le service doit répondre en HTTP 2xx avec `{"ok": true}` après réception effective. Valider les champs et le consentement côté serveur, limiter les abus et adapter la politique de confidentialité aux pratiques réelles.

## Crédits photographiques

Les photographies illustrent le nettoyage; elles ne constituent pas des témoignages ni une liste de partenaires.

| Visuel | Source |
| --- | --- |
| Accueil | [Women in Orange Uniform Cleaning the Floor, Pexels](https://www.pexels.com/photo/women-in-orange-uniform-cleaning-the-floor-6195277/) |
| Nettoyage | [Helena Lopes, Pexels](https://www.pexels.com/photo/woman-cleaning-a-living-room-27176671/) |
| Lavaux | [Severin.stalder, Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Lake_Geneva_with_Vineyards_in_Lavaux.jpg), [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |

Les photos Pexels suivent la [licence Pexels](https://www.pexels.com/license/). Les licences OFL des polices sont conservées dans `src/assets/` et copiées dans le build.
