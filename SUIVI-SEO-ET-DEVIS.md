# PN Services — Suivi des modifications SEO et du parcours de devis

**Point de départ au 20 décembre 2026.** Le site public propose encore une mise en relation et son formulaire ne transmet pas les demandes. La refonte locale présente déjà les trois prestations de PN Services en vente directe. Les deux noms géographiques exclus étaient absents des quatre pages publiques et des deux pages locales contrôlées. [Rapport d’audit](rapport-roadmap-seo-geo.md)

Cocher une tâche après son contrôle et ajouter sur la même ligne la date, la version vérifiée (locale ou publique) et le résultat.

## Priorité 1 — Permettre au client de joindre PN Services

- [ ] **Raccorder le formulaire.** Configurer `VITE_FORM_ENDPOINT` pour la publication. Vérifier sur un envoi d’essai autorisé que PN Services reçoit le service demandé et le moyen de contact, puis que le visiteur voit la confirmation.
- [ ] **Prévoir l’indisponibilité.** Tester le parcours lorsque la réception échoue. Le visiteur conserve sa saisie et peut utiliser le téléphone ou l’e-mail professionnel affiché.
- [ ] **Harmoniser la vente directe.** Relire ensemble l’accueil, Contact, la FAQ, le pied de page, les mentions légales et la confidentialité. Le visiteur doit comprendre qui établit le devis, réalise l’intervention et reçoit ses coordonnées. Remplacer les textes provisoires par les informations confirmées.

## Priorité 2 — Aider le visiteur à choisir et à demander un devis

- [ ] **Nommer l’offre dès le premier écran.** Employer « Nettoyage de logement, fin de bail et débarras » comme titre principal. Vérifier sa lisibilité sur téléphone avec le bouton « Demander un devis ».
- [x] **Corriger les deux boutons généraux.** *(20 décembre 2026, refonte locale vérifiée dans Chrome.)* Le premier écran et le bandeau final proposent les trois prestations, mais leurs boutons « Demander un devis » ouvrent actuellement le formulaire avec le nettoyage présélectionné. Leur donner la même destination neutre que les liens de l’en-tête, de la FAQ et du pied de page. Vérifier que les cinq entrées générales ouvrent le sélecteur sur « Choisissez un service ».
- [ ] **Préserver le choix sur les trois fiches de prestation.** Les liens de nettoyage, fin de bail et débarras transmettent déjà le service correspondant. Cliquer sur chacun depuis un téléphone et vérifier la valeur affichée à l’arrivée. Garder « Voir nos services » comme action secondaire sur l’accueil.
- [x] **Éviter le retour en haut de Contact.** *(20 décembre 2026, refonte locale vérifiée dans Chrome.)* Sur cette page, le bouton « Demander un devis » de l’en-tête renvoie vers la page déjà ouverte. Le faire pointer vers le formulaire et vérifier que les champs déjà saisis sont conservés.
- [x] **Préciser la dernière action.** *(20 décembre 2026, refonte locale vérifiée dans Chrome.)* Tester « Envoyer ma demande de devis » sur le bouton de soumission pour distinguer l’envoi du simple accès au formulaire. Après réception, rappeler que PN Services répond par le moyen de contact indiqué.
- [ ] **Expliquer ce que couvre le devis.** Détailler les tâches effectivement proposées et les facteurs de prix, par exemple le nombre de pièces ou le volume à évacuer. Faire valider les exemples par PN Services.
- [ ] **Montrer le travail réalisé.** Présenter un chantier réel avec l’accord du client, le besoin initial et les tâches effectuées. Identifier les photos d’illustration comme telles.
- [ ] **Préparer la remise des clés.** Ajouter une courte liste pratique dans la section fin de bail, suivie d’un lien vers le devis de cette prestation.

## Publication — Vérifier ce que voient le client et les moteurs

- [ ] **Respecter la consigne géographique.** Rechercher les deux noms exclus et leurs variantes dans les textes, titres, descriptions, textes alternatifs, aperçus de partage et données structurées. Répéter sur le HTML publié.
- [ ] **Préserver les anciens liens.** Vérifier que `/mentions-legales/` et `/confidentialite/` conduisent aux rubriques correspondantes de Contact après le passage à deux pages.
- [ ] **Contrôler l’indexabilité sur le domaine publié.** Ouvrir l’accueil, Contact et le sitemap. Vérifier les réponses HTTP 200, les URL canoniques, les titres et descriptions propres à chaque page, ainsi que l’absence de la directive de prévisualisation `noindex`. Contrôler le résultat dans Search Console lorsque l’accès est disponible.
- [ ] **Rejouer le parcours public.** Sur téléphone puis ordinateur, ouvrir chaque prestation depuis l’accueil et confirmer que les liens fonctionnent sous le chemin réel de publication.

## Priorité 3 — Mesurer la vitesse et les ventes

- [ ] **Alléger la photo principale.** Le JPEG local pèse 616 449 octets. Préparer une variante mobile WebP ou AVIF et comparer le poids téléchargé et le délai d’affichage sur le même appareil.
- [ ] **Compter les demandes reçues.** Vérifier que l’événement `quote_request_received` est compté une fois après confirmation du serveur et zéro fois en cas d’échec.
- [ ] **Suivre les résultats par prestation.** Pour une même période, relever les clics organiques, les demandes reçues, les devis acceptés et les interventions réservées. Consigner la première période comme référence avant de comparer les suivantes.
