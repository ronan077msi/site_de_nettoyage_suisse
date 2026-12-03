# Travaux Vaud

Site local en français romand. Accueil, demande de mise en relation, mentions légales et confidentialité. Le nom d’affichage « Travaux Vaud » est provisoire.

## Lancer le site

```sh
npm install
npm run dev
npm run build
npm run preview
```

Vite sert le développement sur `http://127.0.0.1:5175/` et le build sur `http://127.0.0.1:4175/`. Le dossier à héberger est `dist/`, à la racine du domaine avec prise en charge des URL de répertoire.

## Personnaliser

Copier `.env.example` vers `.env.local`, renseigner le domaine HTTPS, l’identité et les coordonnées réelles, puis reconstruire. Les valeurs d’identité sont injectées dans les pages par Vite. La marque visible est définie dans `src/header.html`, `src/footer.html` et les métadonnées HTML. La palette et la typographie sont dans `src/styles/_variables.scss`.

La prévisualisation bloque l’indexation. Avec un domaine, les coordonnées et un service d’envoi configurés, Vite génère les URL canoniques, les URL Open Graph, `robots.txt` et le sitemap des pages Accueil et Contact.

## Connecter les demandes

`VITE_FORM_ENDPOINT` est une URL publique HTTPS, ou un chemin de même origine. Le navigateur envoie le formulaire avec un POST `multipart/form-data` et demande du JSON. Après réception effective de la demande, répondre en HTTP 2xx avec `{"ok": true}`. Le formulaire conserve les saisies en cas d’erreur. Pour un service externe, adapter si nécessaire `src/js/contact.js` au format de réponse et configurer le CORS pour le domaine du site.

L’API doit valider les champs et le consentement côté serveur, limiter les requêtes abusives et protéger les données. Avant publication, adapter la politique de confidentialité aux pratiques réelles, notamment les destinataires, la durée de conservation et les éventuels transferts liés au prestataire. Les pièces jointes pourront être ajoutées si le service d’envoi sait les recevoir et les traiter.

## Crédits photographiques

Les photos de chantier illustrent les métiers. Elles ne représentent pas une liste d’artisans partenaires. Versions redimensionnées et optimisées depuis les fichiers d’origine.

| Visuel | Source |
| --- | --- |
| Accueil | [Women in Orange Uniform Cleaning the Floor, Pexels](https://www.pexels.com/photo/women-in-orange-uniform-cleaning-the-floor-6195277/) |
| Peinture | [Pexels, photo 6474301](https://www.pexels.com/photo/a-man-working-at-a-construction-site-6474301/) |
| Construction et rénovation | [Pexels, photo 7031405](https://www.pexels.com/photo/modern-residential-house-facade-in-countryside-7031405/) |
| Maçonnerie | [GOWTHAM AGM, Pexels](https://www.pexels.com/photo/close-up-of-man-building-bricks-wall-19688828/) |
| Carrelage | [Sergei Starostin, Pexels](https://www.pexels.com/photo/construction-worker-laying-tile-in-renovation-project-29181494/) |
| Plâtrerie | [Trần Hồng Công, Pexels](https://www.pexels.com/photo/worker-on-construction-site-10383579/) |
| Nettoyage | [Helena Lopes, Pexels](https://www.pexels.com/photo/woman-cleaning-a-living-room-27176671/) |
| Collaboration | [Emmanuel Codden, Pexels](https://www.pexels.com/photo/builders-working-at-construction-site-15794759/) |
| Lavaux | [Severin.stalder, Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Lake_Geneva_with_Vineyards_in_Lavaux.jpg), [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Version redimensionnée, recadrage à l’affichage. |

Les photos Pexels sont distribuées selon la [licence Pexels](https://www.pexels.com/license/). Les licences OFL des polices Manrope et DM Sans sont conservées dans `src/assets/` et copiées dans le build.
