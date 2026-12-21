# Rapport d’audit et roadmap SEO / GEO

[Ouvrir la checklist de suivi des modifications](SUIVI-SEO-ET-DEVIS.md)

## Cibles retenues le 21 décembre 2026

Le site s’adresse aux particuliers et aux professionnels. Employer « à domicile » pour les appartements et les maisons, et « dans vos locaux professionnels » pour les lieux de travail. Cette décision actualise les recommandations de titre des audits ci-dessous.

## Audit du 20 décembre 2026 — site public et refonte locale

**Verdict.** En ligne, PN Services se présente encore comme un intermédiaire. L’accueil annonce la transmission de la demande à des professionnels et le titre principal de Contact promet une mise en relation. Les mentions légales attribuent le prix et les conditions à un autre professionnel. Dans la refonte locale, les trois prestations et la demande de devis sont bien portées par PN Services. Les deux noms géographiques exclus sont absents du HTML des quatre pages publiques du sitemap et des deux pages de la refonte. [Accueil public](https://ronan077msi.github.io/site_de_nettoyage_suisse/) · [Contact public](https://ronan077msi.github.io/site_de_nettoyage_suisse/contact/)

| Priorité | Constat et effet | Action et critère de réussite |
| --- | --- | --- |
| 1 — Réception du devis | Le script public laisse le bouton actif alors que l’adresse de réception est absente. Après validation des champs, il affiche une indisponibilité et quitte avant l’envoi. Dans la refonte, le bouton est désactivé si cette adresse manque. | Configurer le destinataire de PN Services et un contact de secours opérationnel. Avant publication, vérifier sur un essai autorisé que l’équipe reçoit la demande et que le client obtient la confirmation. |
| 1 — Promesse commerciale | Accueil, Contact, FAQ, pied de page et pages d’information en ligne décrivent l’ancien modèle. La page légale affiche encore un texte d’attente pour les coordonnées. | Publier ensemble les textes cohérents et les coordonnées professionnelles confirmées. Les deux anciennes URL d’information doivent encore mener au contenu correspondant après le passage à deux pages. |
| 2 — Intention de recherche | La refonte a un titre SEO explicite, une description propre à chaque page et trois offres dans le JSON-LD de l’accueil. Son H1 « Un logement propre et prêt pour la suite » reste vague. Le bouton général présélectionne le nettoyage même pour une personne intéressée par le débarras. | Utiliser « Nettoyage de logement, fin de bail et débarras » en H1. Ouvrir le devis général avec le choix libre et conserver la présélection sur chaque bouton de service. |
| 2 — Confiance avant la demande | Les textes expliquent les informations à fournir. Les photos de la refonte sont présentées comme illustratives. | Pour chaque service, publier les tâches effectivement proposées et un exemple réel autorisé. Pour la fin de bail, ajouter une courte liste de préparation à la remise des clés et un lien de devis prérempli. |
| 3 — Chargement mobile | L’image principale du build local pèse 616 449 octets et utilise une source JPEG unique. | Produire une variante mobile WebP ou AVIF et comparer le chargement sur téléphone. Les performances terrain restent à mesurer. |

**Contrôle technique.** Les quatre URL du sitemap public, le sitemap et son fichier robots de projet répondent en HTTP 200. L’accueil et Contact annoncent chacun leur propre URL canonique. Le sitemap local de prévisualisation est vide par conception sans SITE_URL. Le workflow de publication configure cette variable et lit le secret du formulaire. Le branchement prévu dans le workflow ne prouve pas que le secret soit renseigné. [Sitemap public](https://ronan077msi.github.io/site_de_nettoyage_suisse/sitemap.xml)

**Mesure commerciale.** Suivre par prestation les demandes confirmées, les devis acceptés puis les interventions réservées. L’événement local `quote_request_received` correspond à la confirmation serveur. Aucun formulaire réel n’a été soumis pendant l’audit. Les positions Google, le trafic, les ventes et les Core Web Vitals réels ne sont pas établis avec les données consultées.

Les observations du 19 décembre ci-dessous constituent l’historique du projet.

**Projet :** refonte commerciale du site PN Services  
**Date :** 19 décembre 2026  
**Périmètre :** audit du code du site et recommandations de positionnement, SEO, visibilité dans les moteurs IA, conversion et prospection.

**Mise à jour appliquée :** le site commercial est limité à deux pages : Accueil et Contact. Les trois prestations sont présentées sur l’accueil avec des liens de devis préremplis ; les mentions légales et la confidentialité sont intégrées à la page Contact. La réception en production reste à configurer via `VITE_FORM_ENDPOINT`.

## 1. Direction commerciale retenue

Le site doit vendre directement les prestations de PN Services :

1. **Nettoyage** : interventions ponctuelles et entretien régulier, selon les prestations réellement proposées.
2. **Nettoyage de fin de bail avant l’état des lieux** : présenter clairement les tâches comprises et les options réellement disponibles.
3. **Débarras** : expliquer les types de biens pris en charge, le tri, l’évacuation et les exclusions réelles.

Le message du site, ses formulaires, ses sections de prestations et ses appels à l’action doivent présenter clairement chaque service : ce qui est proposé, les éléments à préciser pour le devis et le déroulement prévu.

**Promesse centrale proposée :**

> Un logement propre et prêt pour la suite. Demandez un devis pour un nettoyage, une remise en état avant l’état des lieux ou un débarras.

Cette promesse doit être ajustée aux capacités opérationnelles réelles. Ne publier que les services, délais, garanties et modalités que PN Services peut effectivement assurer.

## 2. Résumé exécutif

Le site a déjà une base technique simple : pages HTML lisibles, balises de titre et description, H1, navigation, FAQ et génération conditionnelle des canonicals, du sitemap et du fichier robots. Le principal frein à la vente n’est pas un manque de termes SEO : c’est l’écart entre l’objectif de vente directe et le message actuel.

Le formulaire présente un avis indiquant que son envoi n’est pas disponible. Le workflow de publication renseigne l’URL du site, mais ne renseigne pas l’endpoint attendu par le formulaire. En l’état du code de déploiement, une demande ne peut donc pas être considérée comme reçue. Il faut résoudre ce point avant d’acheter du trafic ou de pousser les visiteurs vers le formulaire.

### Les cinq priorités

1. **À faire :** connecter le formulaire de devis à un endpoint réel et confirmer la réception côté entreprise.
2. **À valider :** confirmer le périmètre, les conditions et les tarifs des trois prestations avant de les publier.
3. **Appliqué :** présenter les trois prestations dans des sections distinctes sur l’accueil et relier chaque CTA au formulaire correspondant.
4. **Appliqué :** rendre les appels à l’action précis, visibles et préremplir le service sélectionné.
5. **À faire :** publier des preuves vérifiables : photos de vrais chantiers, avis authentiques et méthode de devis.

### Vérifications exécutées

- Build Vite de test avec uniquement Accueil et Contact comme pages commerciales : réussi.
- Parcours simulé accueil → section de prestation → formulaire prérempli : réussi.
- Vérification du build : les seuls fichiers HTML générés sont Accueil et Contact.
- Ancre de confidentialité sur Contact : la rubrique correspondante s’ouvre automatiquement.
- Validation d’un moyen de contact obligatoire : réussi.
- Réponse positive du récepteur de test : un seul événement `quote_request_received` est enregistré.
- Réponse serveur en erreur : les champs sont conservés et aucun événement de conversion n’est enregistré.
- Build sans endpoint : le formulaire reste désactivé et indique que l’envoi n’est pas disponible.

Le récepteur utilisé pour ces vérifications est un simulateur local. Ces résultats valident le fonctionnement du parcours et du suivi, pas la réception de vraies demandes ni des ventes. Il faut configurer l’endpoint de production puis confirmer une demande réelle avant de considérer le canal comme opérationnel.

## 3. Constats et état après mise à jour

| Priorité / état | Constat | Preuve dans le projet | Suite |
|---|---|---|---|
| **P0 — À configurer** | Le formulaire refuse maintenant l’envoi tant qu’aucun endpoint n’est configuré. Le workflow lit `VITE_FORM_ENDPOINT`, mais le secret de dépôt n’est pas présent dans ce projet. | [contact.js](src/js/contact.js#L27), [deploy.yml](.github/workflows/deploy.yml#L27) | Renseigner l’URL publique du service de réception dans les secrets GitHub et confirmer une demande test de bout en bout. Ne placer aucun jeton secret dans l’URL publique. |
| **P0 — Appliqué** | L’accueil et le pied de page présentent les prestations vendues directement par PN Services. Les informations légales sont regroupées sur Contact. | [index.html](index.html#L23), [contact/index.html](contact/index.html#L21), [footer.html](src/footer.html) | Confirmer que l’entreprise réalise les services et valider le contenu opérationnel avant publication. |
| **P1 — Appliqué** | Les trois services ont chacun une section sur l’accueil et un CTA vers Contact qui préremplit le choix du client. | [index.html](index.html#L43), [contact.js](src/js/contact.js#L10) | Compléter les inclusions, exclusions, options, tarifs et preuves avec les informations réelles de l’entreprise. |
| **P1 — Appliqué** | Les appels à l’action nomment le devis et la prestation. Les liens préremplissent le service sélectionné. | [index.html](index.html#L28), [contact.js](src/js/contact.js#L10) | Mesurer clics vers le devis, demandes reçues et ventes ; tester une seule variante de CTA à la fois. |
| **P1 — Appliqué** | Le formulaire est réduit au service, date facultative, détails facultatifs, nom et au moins un moyen de contact. Il conserve les données en cas d’erreur et ne confirme qu’après réponse positive du serveur. | [contact/index.html](contact/index.html#L28), [contact.js](src/js/contact.js#L62) | Vérifier la réception réelle, la notification à l’équipe et le traitement des demandes dans le service connecté. |
| **P1 — À renseigner** | Les coordonnées de l’entreprise et les preuves de chantiers ne sont pas encore disponibles dans le dépôt. | [.env.example](.env.example#L2), [vite.config.js](vite.config.js#L33) | Renseigner les coordonnées professionnelles, publier des photos et avis authentiques autorisés, puis vérifier leur cohérence entre le site et les profils officiels. |
| **P2 — En place, à enrichir** | Accueil et Contact ont des titles et descriptions distincts ; l’accueil présente les trois offres et une FAQ, et le schéma décrit l’organisation et ses offres. | [vite.config.js](vite.config.js#L25), [index.html](index.html) | Enrichir les sections avec le périmètre réel et les preuves de travail. Le balisage aide à décrire l’offre mais ne garantit ni affichage enrichi ni citation IA. |
| **P2 — À mesurer** | Les images JPEG du build pèsent environ 560–620 Ko chacune ; aucune mesure de performance mobile n’a été réalisée. | [index.html](index.html#L34), dossier `dist/assets/` | Optimiser les images puis mesurer les pages publiées avec PageSpeed Insights. |

### Éléments techniques déjà présents

- Le HTML contient `lang="fr-CH"`, une balise viewport, un title et une description.
- L’accueil possède un H1 unique et des titres de section cohérents.
- L’accueil et Contact sont reliés par la navigation ; l’accueil contient une FAQ visible.
- La configuration de production génère canonicals, sitemap et règles robots à partir de `SITE_URL` ([vite.config.js](vite.config.js#L22)).
- Le build local est volontairement en `noindex` et son sitemap est vide lorsque `SITE_URL` est absent. Ce comportement de prévisualisation ne suffit pas à conclure sur le build publié ([vite.config.js](vite.config.js#L27)).

## 4. Architecture à deux pages

| Page | Intention de recherche | Contenu de vente nécessaire | CTA |
|---|---|---|---|
| Accueil | Trouver le service adapté parmi les offres de PN Services | Trois sections distinctes (nettoyage, fin de bail / état des lieux, débarras), bénéfices, étapes, FAQ et liens de devis | **Demander un devis** dans chaque section |
| Contact / devis | Passer à l’action | Formulaire court prérempli selon le service, coordonnées de l’entreprise et rubriques légales/confidentialité en bas de page | **Demander mon devis** |

Les pages commerciales sont limitées à ces deux URL. Les détails des services restent dans des sections ancrées sur l’accueil ; toute nouvelle information doit enrichir ces sections ou la FAQ sans créer une page de prestation supplémentaire.

## 5. Titres et messages proposés

À valider selon les services réellement assurés et la promesse commerciale retenue.

### Accueil

- **Title :** `Nettoyage, fin de bail et débarras | PN Services`
- **H1 :** `Nettoyage et débarras pour préparer votre logement à la suite`
- **Introduction :** `Nettoyage ponctuel ou régulier, nettoyage avant un état des lieux et débarras : découvrez nos services et demandez un devis adapté à votre besoin.`
- **CTA primaire :** `Demander un devis`
- **CTA secondaire :** `Voir nos services`

### Sections des prestations sur l’accueil

- **Nettoyage :** `Nettoyage ponctuel ou régulier` avec un CTA `Demander un devis`.
- **Fin de bail / état des lieux :** expliquer les tâches et informations à préciser, puis ouvrir Contact avec ce service prérempli.
- **Débarras :** demander le type d’objets, le volume et les espaces concernés avant l’évaluation du devis.

### Principes de CTA

1. Un CTA clair par section de prestation ; le formulaire commun reste la destination.
2. Le libellé précise la prochaine étape et la prestation, pas une action vague comme « En savoir plus ».
3. Le même libellé est repris dans le menu, la section de service et le CTA final.
4. Le bouton mobile reste facilement accessible et assez large pour être activé sans zoom.
5. Une erreur de formulaire conserve les informations saisies et explique comment corriger ou contacter l’entreprise.
6. Ne pas promettre « gratuit », « sans engagement », « réponse en 24 h » ou une garantie de résultat sans validation opérationnelle.

## 6. Formulaire de vente recommandé

### Étape initiale courte

- Service souhaité : nettoyage, fin de bail / état des lieux, débarras.
- Nature du besoin et date souhaitée.
- Taille du logement ou estimation du volume, si utile au devis.
- Nom et moyen de réponse préféré.
- Description facultative ; photos facultatives si l’upload est effectivement fonctionnel.

Demander les coordonnées détaillées et informations complémentaires au moment où elles sont utiles au chiffrage et à l’exécution. Préciser à quoi servent les données et qui les reçoit.

### États à prévoir

| État | Message / action |
|---|---|
| Prêt | CTA actif seulement lorsque l’envoi fonctionne. |
| Envoi | Indiquer que la demande part et empêcher le double envoi. |
| Reçu | Confirmer clairement que la demande a été reçue et donner la suite attendue. |
| Erreur | Conserver les champs et proposer un nouvel essai ou un contact alternatif opérationnel. |
| Service indisponible | Ne pas présenter un bouton d’envoi comme fonctionnel ; afficher un moyen de contact réel. |

## 7. Stratégie de contenu SEO et GEO

Le contenu doit servir les personnes qui achètent et rester assez clair pour les moteurs de recherche et assistants IA. Google précise que les bonnes pratiques SEO restent applicables à ses fonctionnalités génératives et qu’aucun balisage GEO spécial n’est requis : [guide Google sur la recherche générative](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide).

### Piliers de contenu

| Pilier | Sections et sujets | But commercial |
|---|---|---|
| Nettoyage de logement | Nettoyage ponctuel, entretien régulier, tâches incluses, préparation de la visite | Obtenir un devis pour le nettoyage |
| Fin de bail et état des lieux | Nettoyage avant état des lieux, checklist par pièce, préparation du logement, questions sur le périmètre | Capter les personnes avec une échéance proche |
| Débarras | Débarras de logement, estimation du volume, objets acceptés, tri, préparation d’une intervention | Obtenir des demandes qualifiées de débarras |
| Prix et déroulement | Éléments qui influencent le prix, informations à préparer, étapes entre demande et intervention | Réduire les objections et clarifier le devis |

### Priorité éditoriale

1. Compléter les trois sections de prestations sur l’accueil avec les tâches incluses, options et exclusions confirmées.
2. Garder une FAQ sur l’accueil avec des réponses directes, précises et vérifiées.
3. Ajouter une checklist pratique de nettoyage avant état des lieux dans l’accueil ou en téléchargement, reliée au formulaire Contact.
4. Ajouter des conseils courts pour estimer un débarras dans la section correspondante de l’accueil.
5. Enrichir l’accueil avec des exemples de chantiers réels et datés lorsqu’ils sont disponibles et publiables.

### Structure qui aide les réponses IA

- Définir chaque prestation dès le premier paragraphe.
- Répondre directement à chaque question sous le titre correspondant.
- Décrire des étapes numérotées, des listes de tâches et des tableaux lorsque cela facilite le choix.
- Distinguer ce qui est inclus, optionnel et exclu.
- Attribuer les conseils à l’entreprise et préciser la date de mise à jour des informations commerciales changeantes.
- Garder les mêmes noms de prestations, promesses et coordonnées sur le site et les profils publics.
- Ne pas fabriquer de données, avis, chiffres de satisfaction ou badges.
- Ne pas publier de fichier spécial ou de balisage en prétendant qu’il garantit les citations IA.

## 8. Psychologie d’achat et confiance

| Frein du client | Réponse sur le site | Principe |
|---|---|---|
| « Je ne sais pas ce qui est compris. » | Liste claire des tâches, options et exclusions dans la section de la prestation sur l’accueil. | Réduire l’incertitude |
| « Je ne connais pas le prix. » | Expliquer les critères qui déterminent le devis et proposer une demande simple. | Réduire le risque perçu |
| « Je ne sais pas à qui je confie le logement. » | Coordonnées complètes, identité d’entreprise, photos et avis authentiques. | Preuve et autorité |
| « La date approche. » | Demander la date souhaitée tôt et expliquer le processus réel de confirmation. | Bénéfice immédiat sans fausse urgence |
| « Le formulaire prend trop de temps. » | Première étape courte, champs conditionnels et progression claire. | Réduire l’effort et le choix |

Utiliser une présentation calme et cohérente avec le design existant : une action principale, une hiérarchie nette, des états de formulaire explicites, un contraste accessible et une expérience mobile fluide. Les témoignages, disponibilités limitées et remises doivent être réels.

## 9. Prospection et acquisition

### Clients prioritaires

1. Personnes qui quittent un logement et cherchent un nettoyage avant l’état des lieux.
2. Propriétaires ou occupants qui veulent un nettoyage ponctuel ou régulier.
3. Personnes qui doivent vider un logement ou évacuer des objets encombrants.
4. Professionnels ayant des besoins répétés lors de changements d’occupants : gestionnaires immobiliers, agences, conciergeries et entreprises de déménagement.

Les trois premiers segments sont à capter d’abord via la recherche et le site. Les entreprises peuvent être contactées directement pour proposer des prestations récurrentes de nettoyage ou de préparation de logements. Utiliser les coordonnées professionnelles publiées, noter la source et la date de vérification, et ne pas collecter en masse les profils de réseaux sociaux ou d’annuaires.

### Idées marketing à tester

| Idée | Démarrage | Signal de réussite | Ressources |
|---|---|---|---|
| Sections de vente sur l’accueil | Décrire chaque service avec bénéfices, périmètre, preuves disponibles et CTA vers le formulaire prérempli. | Demandes de devis qualifiées par prestation. | Faible à moyen : rédaction et intégration. |
| Checklist avant état des lieux | Créer un PDF téléchargeable qui aide réellement à préparer le logement, accessible depuis l’accueil. | Téléchargements, clics vers le devis fin de bail et demandes attribuées. | Faible : contenu et mise en page. |
| Prospection commerciale directe | Présenter une offre de nettoyage ou de préparation de logements à un petit groupe de gestionnaires immobiliers et d’entreprises de déménagement. | Demandes directes et prestations récurrentes confirmées. | Faible : temps commercial. |
| Galerie de chantiers | Publier sur l’accueil des photos avant/après autorisées et annotées par type de prestation. | Interactions CTA et demandes influencées. | Faible à moyen : collecte d’images et consentements. |
| Campagne de recherche payante, en test limité | Acheter seulement des requêtes à forte intention, avec l’accueil comme destination et un CTA vers Contact avec service prérempli. | Coût par demande qualifiée et taux de devis acceptés. | Budget contrôlé, suivi de conversion nécessaire. |

### Signaux de prospection professionnelle

- Activité publique liée à des changements d’occupants ou à des interventions fréquentes sur les logements.
- Besoin récurrent lié au nettoyage de fin de bail ou au débarras, confirmé par les services publiés par l’entreprise.
- Nouveau service, nouvelle équipe ou développement d’une activité de gestion de biens.
- Contact professionnel disponible sur le site de l’entreprise.

Qualifier chaque entreprise avec une source vérifiable et la raison concrète de la prise de contact. Commencer par un pilote court, personnalisé et limité ; mesurer les réponses positives, les demandes reçues et les prestations confirmées.

## 10. Roadmap d’exécution

| Horizon | Actions | Livrables | Mesure |
|---|---|---|---|
| **Semaine 1 — Sécuriser la vente** | **Code appliqué et parcours simulé.** Reste à renseigner le secret `VITE_FORM_ENDPOINT` et les coordonnées professionnelles dans GitHub avant la publication de vrais devis. | Formulaire court, CTA directs, confirmation conditionnée à l’accusé du serveur, événement de conversion. | Smoke test simulé réussi ; confirmer une vraie demande dans le système de réception après configuration. |
| **Semaines 2–3 — Sections commerciales** | **Structure appliquée sur l’accueil.** Valider les inclusions, exclusions, prix et capacités de chaque prestation ; ajuster ensuite les textes aux réponses de l’entreprise. | Sections Nettoyage, Fin de bail / état des lieux et Débarras avec CTA préremplis vers Contact. | Clics CTA, formulaires commencés, demandes réellement reçues par service. |
| **Semaines 4–6 — Contenu de confiance** | À faire : ajouter des photos de chantiers autorisées, des avis vérifiés, une checklist d’état des lieux et des conseils de préparation d’un débarras sur l’accueil. | Contenus utiles intégrés aux deux pages existantes. | Trafic organique, interactions, demandes assistées par contenu. |
| **Semaines 7–8 — Visibilité** | À faire : soumettre le sitemap publié aux outils de suivi de recherche, vérifier l’indexation, mettre à jour les profils officiels de l’entreprise et tester une prospection commerciale directe limitée. | Tableau de suivi SEO/GEO et premiers retours commerciaux. | Impressions, clics, demandes qualifiées et prestations vendues. |
| **Mensuel — Optimiser** | Examiner les recherches, les abandons du formulaire, les prestations demandées, les réponses IA et les retours commerciaux ; mettre à jour les pages. | Liste mensuelle des améliorations classées par impact. | Taux demande reçue / visite, devis envoyés / demandes, ventes / devis, coût par vente. |

## 11. Mesure et expérimentation

### Événement de conversion actuellement implémenté

- `quote_request_received` : envoyé dans `dataLayer` et comme événement navigateur seulement après une réponse HTTP positive avec `{ "ok": true }`. Il contient le service demandé et aucune coordonnée personnelle.

Le projet ne configure pas encore de destination Analytics. Relier cet événement à l’outil réellement utilisé avant de s’appuyer sur des rapports de trafic ou de ventes.

### Événements complémentaires à instrumenter

- `service_view` : consultation d’une section de prestation sur l’accueil.
- `quote_cta_click` : clic sur le CTA de devis, avec nom de prestation.
- `quote_form_start` : première interaction avec le formulaire.
- `phone_click` : clic sur un numéro de téléphone actif.
- `quote_sent` : devis effectivement envoyé côté entreprise.
- `job_won` : prestation confirmée.

Ne pas compter un clic sur « Envoyer » comme une demande reçue. Le suivi doit confirmer la réception côté serveur ; une vente ne se mesure qu’après confirmation de la prestation.

### Tests CTA

Tester une hypothèse à la fois, par exemple :

- « Demander un devis » contre « Recevoir mon devis nettoyage fin de bail ».
- Formulaire en une page contre formulaire court en deux étapes.
- CTA en haut de page contre CTA accompagné d’une preuve de chantier.

Comparer les demandes reçues et qualifiées, pas seulement les clics. Conserver le texte qui améliore les ventes sans augmenter les demandes hors périmètre.

## 12. Points à confirmer avant publication des promesses

- PN Services réalise-t-il directement les trois prestations annoncées ?
- Quelles tâches exactes sont incluses dans chaque service ?
- Le devis est-il gratuit et sans engagement ?
- Quels délais de réponse et dates d’intervention peuvent être tenus ?
- Quels objets ou volumes sont exclus du débarras ?
- Existe-t-il des garanties commerciales vérifiables pour le nettoyage de fin de bail ?
- Quelles photos, évaluations et références de chantiers peuvent être publiées avec autorisation ?
- Quel canal reçoit les formulaires en production et qui les traite ?

Ces réponses servent à rédiger des pages convaincantes sans créer de fausses garanties ou d’attentes impossibles à tenir.

## 13. Sources et fichiers audités

### Documentation externe

- [Google Search Central — guide des fonctionnalités génératives](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)
- [Google Search Central — bonnes pratiques SEO](https://developers.google.com/search/docs/fundamentals/seo-starter-guide)
- [Google Search Central — données structurées pour les entreprises](https://developers.google.com/search/docs/appearance/structured-data/local-business)

### Fichiers du projet

- [Accueil](index.html)
- [Formulaire devis](contact/index.html)
- [Navigation](src/header.html)
- [Pied de page](src/footer.html)
- [Script du formulaire](src/js/contact.js)
- [Configuration de build et SEO](vite.config.js)
- [Workflow de publication](.github/workflows/deploy.yml)
- [Variables d’environnement exemple](.env.example)

**Limite de l’audit :** cette analyse porte sur le dépôt et sa configuration. Les données de Search Console, les analytics, les performances réelles, les demandes reçues et les ventes ne sont pas disponibles dans le projet ; les résultats ne peuvent donc pas encore être chiffrés.
