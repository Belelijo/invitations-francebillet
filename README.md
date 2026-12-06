# Invitations spectacles — application web

Site web autonome (installable sur téléphone, utilisable hors ligne) qui affiche les spectacles,
les dates et les places restantes du fichier des invitations, avec trois modes d’accès (consultation, collaborateur, administrateur) et une connexion par identifiant et mot de passe.

**Hébergement** : GitHub Pages, depuis la branche `main` de ce dépôt —
https://belelijo.github.io/invitations-francebillet/ (chaque `git push` met le site à jour).
Les mots de passe de la liste `ACCOUNTS` de `service-google/Code.gs` sont volontairement remplacés par
`A-REMPLACER` dans ce dépôt public : ne les renseignez que dans l’éditeur Apps Script.

| Fichier / dossier | Rôle |
|---|---|
| `index.html` | l’application |
| `config.js` | **à renseigner** : adresse du service de données |
| `catalog.js`, `genres.js`, `tabs.js` | affiches vérifiées, genres, liste des onglets |
| `logo.png`, `logo-mark.png`, `icons/`, `manifest.webmanifest`, `sw.js` | logo, icônes, installation, hors ligne |
| `service-google/Code.gs` | le service de données (script Google), voir ci-dessous |

## Comment ça marche

```
Visiteurs ──► site web (votre adresse)  ──►  service de données (script Google, invisible)  ──►  Google Sheets privé
```

Le fichier étant privé, le site ne le lit pas directement : il interroge le **service de données**,
votre script Google. C’est lui qui lit le fichier avec vos droits, cherche les affiches et vidéos,
vérifie la clé du lien (mode d’accès) et retire les noms et e-mails des inscrits avant de répondre.
Ce script ne sert aucune page : les visiteurs n’ont affaire qu’au site web.

## Mise en ligne (une seule fois)

**1. Le service de données** (dans le projet Apps Script existant : Google Sheets › Extensions › Apps Script)
1. Remplacez tout le contenu de **Code.gs** par celui de `service-google/Code.gs`, enregistrez.
2. Supprimez les fichiers **Page**, **Donnees** et **Appli** (ils servaient l’ancienne version hébergée par Google).
3. Vérifiez que le service **Google Sheets API** est présent (colonne de gauche, Services).
4. **Déployer › Gérer les déploiements › ✏️** :
   - *Exécuter en tant que :* **Moi** ;
   - *Qui a accès :* **Tout le monde** (indispensable : le site web l’interroge sans connexion Google ;
     la sécurité repose sur les clés des liens et le masquage des données) ;
   - *Version :* **Nouvelle version** › **Déployer**. Copiez l’adresse qui se termine par `/exec`.

**2. Le site web**
1. Dans `config.js`, collez cette adresse : `scriptUrl: "https://script.google.com/macros/s/…/exec",`
2. Hébergez le dossier sur n’importe quel hébergement de site statique, par exemple :
   - **Netlify Drop** : glissez le dossier sur https://app.netlify.com/drop (compte gratuit pour garder l’adresse) ;
   - **Cloudflare Pages** ou **GitHub Pages** (gratuits) ;
   - ou le serveur web / intranet de l’entreprise (simple copie des fichiers).
   L’adresse doit être en **https** (installation sur téléphone et vidéos intégrées).

**3. L’adresse à partager**
1. Dans `Code.gs`, renseignez `APP_URL` avec l’adresse du site, puis créez une nouvelle version du déploiement.
2. Partagez cette adresse unique à tout le monde : chacun arrive en consultation, et les collaborateurs
   ou l’administrateur se connectent avec le bouton **Se connecter**.

## Comptes et modes d’accès

| Situation | Mode | Droits |
|---|---|---|
| sans connexion | **Consultation** | naviguer, rechercher, voir dates et places ; pas de réservation, pas de fichier, pas de réglages |
| connecté avec un compte « collaborateur » | **Collaborateur** | réserver et ouvrir le fichier ; pas de réglages |
| connecté avec un compte « admin » | **Administrateur** | tout (réglages, copyright, diagnostic) |

- **Gestion des comptes : Réglages › Comptes** (connecté en administrateur) : ajouter un compte,
  changer son mode ou son mot de passe (« Proposer un mot de passe » en génère un), le supprimer.
  Un compte par personne est préférable : on peut en supprimer un sans gêner les autres.
- Les mots de passe sont enregistrés chiffrés dans le service de données : on peut les remplacer, pas les relire.
- Le dernier compte administrateur ne peut être ni supprimé ni rétrogradé, et on ne peut pas supprimer
  le compte avec lequel on est connecté.
- La liste `ACCOUNTS` en haut de `Code.gs` ne sert qu’au premier démarrage et au **secours** :
  mot de passe administrateur perdu → utilisez plutôt `nouveauMotDePasse` (un seul compte, les autres sont conservés) ;
  `reinitialiserComptes` remplace tous les comptes par cette liste. Conseil : gardez au moins deux comptes administrateurs.
- Le mot de passe est vérifié par le service de données et n’est jamais conservé dans le navigateur,
  qui ne garde qu’un jeton de session : 30 jours avec « Rester connecté », sinon jusqu’à la fermeture du navigateur.
- Après 5 mots de passe erronés, le compte est bloqué 15 minutes.
- Changer un mot de passe ou supprimer un compte ferme ses sessions ; `deconnecterTout` les ferme toutes.
- Hors administrateur, les noms, prénoms et e-mails ne sont jamais envoyés au navigateur.
- Les anciens liens à clé (`?cle=…`) sont désactivés (`ALLOW_URL_KEYS` dans `Code.gs`).
- Les collaborateurs doivent pouvoir **modifier** le Google Sheets pour s’inscrire (partage « Éditeur »).

## Favoris et « Mon agenda »

Disponibles pour tout le monde (même sans connexion), enregistrés sur l’appareil :

- **♥ sur une carte** : met le spectacle en favori. Filtre « ♥ Mes favoris » dans la liste des genres.
- **Bouton agenda à côté d’une date** (dans la fiche) : ajoute la date à « Mon agenda ».
- **Mon agenda** (bouton calendrier de l’en-tête) : vues *Liste* et *Calendrier*, places restantes en direct,
  alerte « Même jour » quand deux spectacles tombent le même jour, favoris sans date avec ajout rapide.
  Les dates passées ou retirées du fichier disparaissent d’elles-mêmes.
- **Réserver depuis l’agenda** : collaborateurs et administrateurs ; en consultation, l’agenda est un aperçu.
- **Partager mon agenda** : crée un lien (prénom + spectacles et dates choisis, rien d’autre). La personne
  qui l’ouvre voit les deux agendas comparés : « Ensemble ✓ » pour les dates communes, même spectacle à une
  autre date, et les dates proposées qu’elle peut ajouter en un clic. Les agendas reçus restent disponibles
  dans « Comparer avec » ; un nouveau lien de la même personne remplace le précédent.
- **Favoris partagés** : vos spectacles favoris sans date sont aussi partagés. En comparaison avec une personne,
  la rubrique « Spectacles qui intéressent Marie, sans date choisie » les affiche (« ♥ vous aussi » si vous les
  avez aussi en favori), avec leurs prochaines dates à ajouter en un toucher. En vue « Tout le monde »,
  « Spectacles qui intéressent plusieurs personnes » croise favoris et dates de chacun (« 3 personnes : Marie, Paul + vous »).
- **Homonymes** : deux agendas reçus au même prénom s’affichent « Marie (1) », « Marie (2) » (ordre de réception).
  **Renommer** (à côté de « Retirer cet agenda ») donne un nom à votre convenance (« Marie – Compta »), conservé
  lors des mises à jour et synchronisé entre vos appareils ; nom vide = retour au prénom d’origine. Au moment
  de partager, un aperçu indique ce que verront vos amis et invite à préciser un prénom courant.
- **Tout le monde** (dès deux agendas reçus, dans « Comparer avec ») : tous les agendas reçus superposés
  au vôtre. Chaque date indique qui l’a choisie (« 3 personnes : Alice, Paul + vous ») ; les soirées qui
  réunissent le plus de monde apparaissent en tête, et le calendrier affiche le nombre de personnes par soirée.
- **Synchronisation entre appareils** (encart en haut de « Mon agenda ») : favoris, dates, prénom de partage
  et agendas reçus se retrouvent sur l’ordinateur, le smartphone, etc.
  - connecté avec un compte : automatique, il suffit de se connecter sur chaque appareil ;
  - sans compte : « Créer mon code » donne un code personnel (ex. `LOGE-7K4P-M2QX`) à saisir sur les autres
    appareils (« J’ai déjà un code ») ; ce qui existait déjà sur l’appareil est fusionné, rien n’est perdu.
  - Les données sont rangées par le service dans un fichier Google dédié, créé automatiquement
    (« Invitations spectacles – agendas »), sans toucher au fichier des invitations ; les codes n’y sont pas
    conservés en clair. Quiconque connaît un code voit les favoris et l’agenda correspondants (aucune donnée sensible).
- **Partage en direct** : le lien (court, `…?ag=…`) reste valable ; chaque changement de votre agenda est
  republié automatiquement et vos amis voient la version à jour (« à jour, modifié le … »). Vous seul pouvez
  le modifier (clé secrète, synchronisée entre vos appareils). « Arrêter le partage » le retire : vos amis
  gardent la dernière version, avec une mention. Les anciens liens (`…?agenda=…`) fonctionnent toujours.

## Réglages (administrateur)

- **Copyright** : texte affiché en dernière ligne du bas de page, précédé de ©, pour tous les visiteurs.
- **Diagnostic des affiches**, liste des spectacles sans affiche (bas de page), options d’affichage.

## Fonctionnement

- Le haut du rideau reste fixé en haut de l’écran : la page coulisse dessous, et la barre de recherche se colle juste sous le rideau.
- Sur smartphone, quand on fait défiler la page, la barre du haut se réduit au symbole France Billet
  et à la recherche ; les filtres réapparaissent en revenant en haut de page.
- Sur smartphone, le panneau « Prochaines dates » est replié sur une ligne (avec la prochaine date) ;
  un toucher le déplie, et ce choix est mémorisé.
- Le badge « Powered by Netlify » que Netlify ajoute aux sites gratuits est masqué par une règle de style
  (`#nl-badge-frame`) ; l’option officielle se trouve dans Project configuration › General (offres payantes).
- Les données sont relues toutes les 2 minutes tant que la page est affichée (`refreshMinutes` dans `config.js`).
- Une date sans année est comptée dans l’année en cours (écrire « 15/01/27 » pour l’année suivante).
- Chaque tableau de réservation doit avoir sa ligne « Reste » ; les tableaux sans « Reste », les lignes
  et colonnes masquées et les dates écrites dans la couleur du fond (anciens tableaux) sont ignorés.
- Affiches : `catalog.js` (vérifiées à la main) en priorité, puis recherche automatique par le service
  (BilletRéduc, site de la salle, Offi, etc.). Genres : `genres.js`.

## Outils du service de données (éditeur Apps Script › Exécuter)

| Fonction | Usage |
|---|---|
| `liensAcces` | affiche l’adresse du site, les comptes et l’adresse du service |
| `testComptes` | liste les comptes et leurs sessions ouvertes |
| `nouveauMotDePasse` | **secours ciblé** : nouveau mot de passe pour un seul compte (ex. administrateur oublié) ; renseigner `LOGIN` et `MOT_DE_PASSE` en tête de la fonction, exécuter, puis effacer le mot de passe |
| `reinitialiserComptes` | secours global : remplace **tous** les comptes par la liste `ACCOUNTS` |
| `debloquerComptes` | lève tout de suite le blocage de 15 minutes après 5 mots de passe erronés |
| `deconnecterTout` | ferme toutes les sessions ouvertes |
| `inspectTab` | liste les tableaux de dates d’un onglet (modifier le nom dans la fonction) |
| `testBR` | teste la recherche d’affiches et de vidéos |
| `resetSites` | remet à zéro la liste des sites écartés |
