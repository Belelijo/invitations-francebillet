# Invitations spectacles — application web

Site web autonome (installable sur téléphone, utilisable hors ligne) qui affiche les spectacles,
les dates et les places restantes du fichier des invitations, avec des comptes (ami, collaborateur, administrateur), des groupes qui partagent leurs agendas et une connexion par identifiant et mot de passe.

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
| sans connexion | **Consultation** | naviguer, rechercher, voir dates et places ; favoris et agenda gardés sur l’appareil seulement |
| connecté avec un compte « ami » | **Ami** | comme la consultation, avec favoris et agenda synchronisés entre appareils et partagés avec ses groupes |
| connecté avec un compte « collaborateur » | **Collaborateur** | en plus : réserver, ouvrir le fichier, case « Réservé » et participants ; pas de réglages |
| connecté avec un compte « admin » | **Administrateur** | tout : en plus, réglages, comptes, groupes, copyright, diagnostic |

- **Gestion des comptes : Réglages › Comptes** (connecté en administrateur) : ajouter un compte (identifiant,
  mot de passe, nom affiché facultatif, mode), changer son mode ou son mot de passe (« Proposer un mot de passe »
  en génère un), son nom affiché, le supprimer. Une zone de recherche retrouve un compte ou un groupe. Un compte par personne : c’est lui qui porte l’agenda.
- Chacun peut changer son **nom affiché** (celui que voient ses groupes) dans « Mon compte ».
- Chacun peut aussi y **changer son mot de passe** (« Changer mon mot de passe » : l’actuel est demandé, 8 caractères
  au minimum) ; ses autres appareils sont alors déconnectés. L’administrateur peut toujours le remplacer.
- Les mots de passe sont enregistrés chiffrés dans le service de données : on peut les remplacer, pas les relire.
- Le dernier compte administrateur ne peut être ni supprimé ni rétrogradé, et on ne peut pas supprimer
  le compte avec lequel on est connecté. Un compte supprimé est retiré de ses groupes.
- La liste `ACCOUNTS` en haut de `Code.gs` ne sert qu’au premier démarrage et au **secours** :
  mot de passe administrateur perdu → utilisez plutôt `nouveauMotDePasse` (un seul compte, les autres sont conservés) ;
  `reinitialiserComptes` remplace tous les comptes par cette liste. Conseil : gardez au moins deux comptes administrateurs.
- Le mot de passe est vérifié par le service de données et n’est jamais conservé dans le navigateur,
  qui ne garde qu’un jeton de session : 30 jours avec « Rester connecté », sinon jusqu’à la fermeture du navigateur.
- Après 5 mots de passe erronés, le compte est bloqué 15 minutes.
- Changer un mot de passe ou le mode d’un compte, ou le supprimer, ferme ses sessions ; `deconnecterTout` les ferme toutes.
- Hors administrateur, les noms, prénoms et e-mails du fichier ne sont jamais envoyés au navigateur.
- Les anciens liens à clé (`?cle=…`) sont désactivés (`ALLOW_URL_KEYS` dans `Code.gs`).
- Les collaborateurs doivent pouvoir **modifier** le Google Sheets pour s’inscrire (partage « Éditeur »).

## Groupes

- **Gestion : Réglages › Groupes** (administrateur). Un groupe a un nom et des membres choisis parmi les comptes
  déclarés ; chaque case cochée ou nom modifié est enregistré aussitôt. Il peut y avoir plusieurs groupes, et un
  même compte peut appartenir à plusieurs d’entre eux (A avec B dans « Famille », A avec C dans « Collègues »).
- Les membres d’un groupe **voient les favoris et l’agenda les uns des autres**, automatiquement : il n’y a plus de
  lien de partage à envoyer. Deux personnes qui n’ont aucun groupe en commun ne se voient pas.
- Un administrateur qui veut partager son agenda avec un groupe doit s’y cocher lui-même.

## Favoris et « Mon agenda »

- **♥ sur une carte** : met le spectacle en favori. Filtre « ♥ Mes favoris » dans la liste des genres.
- **Bouton agenda à côté d’une date** (dans la fiche) : ajoute la date à « Mon agenda ».
- **Mon agenda** (bouton calendrier de l’en-tête) : liste des dates par mois, places restantes en direct,
  alerte « Même jour » quand deux spectacles tombent le même jour, favoris sans date avec ajout rapide.
  Les dates passées ou retirées du fichier disparaissent d’elles-mêmes.
- **Synchronisation** : avec un compte (ami, collaborateur ou administrateur), favoris et agenda se retrouvent sur
  tous les appareils où l’on se connecte. Sans compte, ils restent sur l’appareil. Les anciens codes de
  synchronisation (`LOGE-7K4P-M2QX`) et les liens « Partager mon agenda » (`…?ag=…`, `…?agenda=…`) n’existent plus.
- **Mon agenda est rangé en blocs repliables** (le choix replié / déplié est gardé) :
  - *Spectacles réservés* ; *Mes dates choisies* ; *Favoris sans date* ; *Intérêts des amis*.
  - Les correspondances avec les membres de vos groupes s’affichent d’office, sans rien choisir : une étiquette par
    groupe de personnes (« 3 personnes : Alice, Paul + vous » pour la même date, « Alice · sam. 12 déc. » pour une
    autre date du même spectacle, « ♥ Paul » pour un favori sans date).
  - *Intérêts des amis* : les favoris et les dates des membres de vos groupes que vous n’avez ni en favori ni dans
    votre agenda (ceux que vous partagez figurent déjà dans les blocs précédents). Les cases à cocher, tous groupes
    confondus, limitent la liste à certaines personnes ; les dates qu’elles ont choisies sont proposées en vert.
- **Parcours** : une fiche ouverte depuis l’agenda se referme sur l’agenda ; depuis la page principale, sur la page.
- **Réserver depuis l’agenda** : collaborateurs et administrateurs.
- **Case « Réservé »** (collaborateurs et administrateurs, dans la fiche d’un spectacle et dans Mon agenda) : à cocher une fois la
  réservation réellement faite. Le bouton « Réserver » reste affiché mais devient inactif ; décocher la case le
  réactive. La date est ajoutée à l’agenda si elle n’y était pas.
  - **Participants** : on indique qui accompagne, parmi les membres de ses groupes ; « Modifier les participants »
    permet d’y revenir à tout moment.
  - **Section « Spectacles réservés »** (en tête de Mon agenda) : toutes les dates cochées « Réservé », et celles qu’un
    membre de vos groupes a réservées pour vous. Elles ne figurent plus parmi vos dates choisies ni dans les
    comparaisons. Décocher la case les remet parmi vos dates.
  - Chaque participant voit la date dans son propre agenda, avec la mention « Réservé par … pour vous »
    (il n’y voit que les autres participants qu’il côtoie dans un de ses groupes).
  - Les autres membres du groupe voient eux aussi la réservation dès que des participants sont indiqués : étiquette
    verte « Réservé par … avec … » sur le spectacle, dans *Intérêts des amis*, ou dans *Mes dates choisies* /
    *Favoris sans date* s’ils s’y intéressent déjà. Sans participants, la date reste une simple date choisie.
  - Si les participants appartiennent à un autre groupe (la personne qui réserve est dans les groupes A et B, et y va
    avec des membres de B), les membres de A voient « Réservé par … », sans les noms : le service ne leur transmet
    que le nombre de ces participants.
  - À l’inverse, si un membre de vos groupes participe à une réservation faite par quelqu’un que vous ne côtoyez pas,
    vous voyez « Réservé : … y participe », avec les seuls participants de vos groupes ; ni la personne qui a
    réservé ni les autres participants ne sont nommés.
- Les données sont rangées par le service dans un fichier Google dédié, créé automatiquement
  (« Invitations spectacles – agendas »), sans toucher au fichier des invitations.

## Réglages (administrateur)

Quatre blocs repliables, chacun de sa couleur et repliés à l’ouverture : **Comptes**, **Groupes**, **Configuration** (copyright, adresse du
service, onglets lus, horizon d’affichage, BilletRéduc, Wikipédia) et **Diagnostic** (affiches, spectacles à enrichir).

- **Copyright** : texte affiché en dernière ligne du bas de page, précédé de ©, pour tous les visiteurs.
- **Diagnostic des affiches**, liste des spectacles sans affiche (bas de page), options d’affichage.

## Fonctionnement

- Le haut du rideau reste fixé en haut de l’écran : la page coulisse dessous, et la barre de recherche se colle juste sous le rideau.
- Sur smartphone, quand on fait défiler la page, la barre du haut se réduit au symbole France Billet
  et à la recherche ; les filtres réapparaissent en revenant en haut de page.
- Le badge « Powered by Netlify » que Netlify ajoute aux sites gratuits est masqué par une règle de style
  (`#nl-badge-frame`) ; l’option officielle se trouve dans Project configuration › General (offres payantes).
- Les données sont relues toutes les 2 minutes tant que la page est affichée (`refreshMinutes` dans `config.js`).
- Une date sans année est comptée dans l’année en cours. Autour du Nouvel An, elle passe à l’année voisine
  quand cela la rapproche d’aujourd’hui : « 11/01 » lu en décembre est en janvier prochain (à moins de 65 jours,
  ou de six mois si l’onglet a d’autres dates proches). Écrire « 15/06/27 » pour une date plus lointaine.
- **La salle est celle du fichier** : dernière partie du titre de l’onglet, « Inscriptions - SPECTACLE - Salle »
  (cellule A1, ou une des lignes suivantes de la colonne A). Elle l’emporte toujours sur le catalogue et sur les
  fiches trouvées en ligne. `catalog.js` (table `VENUES` et fiches) ne fait que soigner son nom et donner l’adresse.
- **Fiche, affiche et lien de réservation suivent la salle** : le service cherche la fiche BilletRéduc du spectacle
  *dans cette salle*. S’il n’existe qu’une fiche pour une autre salle (tournée, reprise), seuls l’accroche, la durée,
  la distribution et la vidéo en sont repris ; l’affiche est alors cherchée sur le site de la salle ou sur une page
  qui cite la salle, et à défaut le spectacle s’affiche sans affiche plutôt qu’avec celle d’une autre salle.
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
