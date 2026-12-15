/* ------------------------------------------------------------------
   Catalogue d’enrichissement
   Clé = nom de l’onglet (majuscules, sans accents ; la casse et les
   accents sont ignorés à la comparaison). « aliases » permet de couvrir
   des variantes d’orthographe d’onglet.

   Champs disponibles (tous facultatifs) :
     title, artists[], authors[], director, category, tags[], subcategory,
     venue, address, duration, age, price, description,
     poster (URL image), video (ID YouTube ou URL d’embed),
     billetreduc (URL de la fiche)

   Astuce affiche BilletRéduc : https://www.billetreduc.com/static/event/<ID>.jpeg
   où <ID> est le numéro à la fin de l’URL de la fiche spectacle.

   category = catégorie principale, parmi :
     Humour, Comédie, Théâtre, Théâtre classique, Comédie musicale,
     Spectacle musical, Concert, Danse & ballet, Cirque,
     Magie & mentalisme, Opéra & lyrique, Jeune public
   tags = étiquettes libres (« One man show », « Biopic », « Famille »…).
   Un tag qui correspond à une autre catégorie y ajoute aussi le spectacle
   (ex. tags ["Famille"] → visible aussi dans « Jeune public »).
------------------------------------------------------------------- */
/* ------------------------------------------------------------------
   Salles
   La salle affichée est toujours celle écrite dans le fichier (dernière
   partie du titre de l’onglet : « Inscriptions - SPECTACLE - Salle »).
   Cette table ne sert qu’à soigner son nom et à donner son adresse.
   Clé = nom tel qu’il est écrit dans le fichier (casse, accents et
   articles ignorés) ; « aliases » pour d’autres écritures.
     venue    : nom affiché
     address  : adresse
     listedAs : nom sous lequel les billetteries rangent cette salle,
                quand c’est une salle à l’intérieur d’un théâtre
   Les salles des fiches du catalogue ci-dessous sont reconnues d’office.
------------------------------------------------------------------- */
window.VENUES = {
  "Petit Gymnase": { venue: "Petit Gymnase", address: "38 boulevard de Bonne-Nouvelle, 75010 Paris", listedAs: "Théâtre du Gymnase Marie-Bell" }
};

window.CATALOG = {
  "LE CID PETE UN CABLE": {
    title: "Le Cid pète un câble",
    category: "Comédie",
    tags: ["Grand auteur classique", "Famille", "Classique revisité"],
    authors: ["Pierre Corneille", "Caroline Vigneaux"],
    director: "Caroline Vigneaux",
    artists: ["Marie Bucher", "Marion De Schrooder", "Albin Duvert", "Florian Schwob",
              "Marie Communal", "Clémence Tenou", "Arthur Rubio", "Matisse Humbert"],
    venue: "Théâtre Hébertot",
    address: "78 bis, boulevard des Batignolles, 75017 Paris",
    duration: "1 h 30",
    age: "Dès 6 ans",
    price: "À partir de 20 € (prix public)",
    description: "Caroline Vigneaux réécrit Le Cid de Corneille pour les ados d’aujourd’hui : l’intrigue et les alexandrins sont conservés, mais mêlés de références actuelles, de musique et de danse. Une relecture drôle et pédagogique, jouée en alternance par une troupe énergique, qui donne envie de lire l’original.",
    poster: "https://www.billetreduc.com/static/event/404531.jpeg",
    billetreduc: "https://www.billetreduc.com/spectacle/le-cid-pete-un-cable-404531",
    video: ""
  },

  "CONSTANCE": {
    title: "Constance : InConstance",
    category: "Humour",
    tags: ["One woman show", "Seul en scène"],
    artists: ["Constance"],
    authors: ["Constance", "Pascal Duclermortier"],
    director: "Éric Chantelauze",
    duration: "1 h 15",
    age: "Dès 14 ans",
    description: "Dans son sixième spectacle, Constance raconte avec mordant et tendresse comment elle a dû réapprendre à vivre après avoir trébuché dans ses émotions. Elle y incarne une galerie de personnages d’une grande humanité, entre éclats de rire et confidences.",
    poster: "https://www.billetreduc.com/static/event/404072.jpeg",
    billetreduc: "https://www.billetreduc.com/spectacle/constance-404072",
    video: ""
  },

  "JULIEN BING": {
    aliases: ["JULIEN BING (PARIS)"],
    title: "Julien Bing : Toute la vérité, rien que la vérité, ou presque",
    category: "Humour",
    tags: ["One man show", "Stand up"],
    artists: ["Julien Bing"],
    venue: "Le Palais des Glaces",
    duration: "1 h 15",
    description: "Entre stand-up, personnages et improvisation, Julien Bing s’amuse des vérités qui dérangent : couple, famille, féminisme, image de soi. Un humour bienveillant et très interactif avec le public.",
    poster: "https://www.billetreduc.com/static/event/400321.jpeg",
    billetreduc: "https://www.billetreduc.com/spectacle/julien-bing-toute-la-verite-400321"
  },

  "WALT, LA FOLIE DISNEY": {
    aliases: ["WALT LA FOLIE DISNEY"],
    title: "Walt, la folie Disney",
    category: "Théâtre",
    tags: ["Seul en scène", "Biopic"],
    artists: ["Clément Vieu"],
    venue: "Théâtre de la Huchette",
    address: "23 rue de la Huchette, 75005 Paris",
    description: "Un seul en scène qui retrace les jeunes années de Walt Disney et la création de Blanche-Neige, premier long métrage d’animation : un portrait du génie créatif, de ses rêves d’enfant et de sa part d’ombre.",
    poster: "https://www.billetreduc.com/static/event/409108.jpeg",
    billetreduc: "https://www.billetreduc.com/spectacle/walt-la-folie-disney-409108"
  },

  "WALID JABBARI": {
    title: "Walid Jabbari : Rebeu de poche",
    category: "Humour",
    tags: ["Stand up", "One man show"],
    artists: ["Walid Jabbari"],
    venue: "Le Trianon",
    duration: "1 h 30",
    description: "Walid Jabbari mêle stand-up et show à l’américaine : impro, danse, chant et une avalanche de références aux années 90 et 2000, à un rythme qui laisse à peine le temps de respirer.",
    poster: "https://www.billetreduc.com/static/event/401255.jpeg",
    billetreduc: "https://www.billetreduc.com/spectacle/walid-jabbari-rebeudepoche-401255"
  },

  "MEHDI BOUSSAIDAN": {
    aliases: ["MEHDI BOUSAIDAN"],
    title: "Mehdi Bousaidan",
    category: "Humour",
    tags: ["One man show", "Stand up"],
    artists: ["Mehdi Bousaidan"],
    venue: "L’Européen",
    address: "5 rue Biot, 75017 Paris",
    duration: "1 h 20",
    age: "Dès 12 ans",
    description: "Né en Algérie, grandi au Québec et installé à Paris, Mehdi Bousaidan décortique les chocs culturels et les absurdités du quotidien, entre autodérision et observations mordantes."
  },

  "CHANTAL LADESOU": {
    title: "Chantal Ladesou : Forever",
    category: "Humour",
    tags: ["One woman show"],
    artists: ["Chantal Ladesou"],
    age: "Tout public",
    description: "Chantal Ladesou revient avec un nouveau one woman show : la compétition du monde du spectacle, les egos et croche-pattes entre comédiens, la vie de couple et le temps qui passe, croqués avec sa gouaille et ses sketchs électriques.",
    poster: "https://www.billetreduc.com/static/event/410548.jpeg",
    billetreduc: "https://www.billetreduc.com/spectacle/chantal-ladesou-forever-410548"
  },

  "CHRISTOPHE ALEVEQUE": {
    title: "Christophe Alévêque : Revue de presse",
    category: "Humour",
    tags: ["Seul en scène", "Réactif à l’actualité"],
    artists: ["Christophe Alévêque"],
    venue: "Café de la Gare",
    address: "41 rue du Temple, 75004 Paris",
    duration: "1 h 30",
    age: "Tout public",
    description: "Christophe Alévêque décortique l’actualité politique et médiatique dans une revue de presse satirique, réécrite et en partie improvisée chaque soir.",
    poster: "https://www.billetreduc.com/static/event/379235.jpeg",
    billetreduc: "https://www.billetreduc.com/379235/evt.htm"
  },

  "THOMAS CROISIERE": {
    title: "Thomas Croisière : La comédie contre-attaque",
    category: "Humour",
    tags: ["One man show", "Cinéma"],
    artists: ["Thomas Croisière"],
    duration: "1 h 20",
    age: "Tout public",
    description: "Après Voyage en comédie, le « Monsieur Cinéma » de France Inter s’attaque aux suites de films cultes : Astérix, Les Bronzés, Les Tuche… 80 minutes de rires, de souvenirs et d’anecdotes sur la comédie populaire.",
    poster: "https://www.billetreduc.com/static/event/405410.jpeg",
    billetreduc: "https://www.billetreduc.com/spectacle/thomas-croisiere-dans-la-comedie-contre-attaque-405410"
  },

  "ROBERT BADINTER": {
    title: "Robert Badinter : L’Enragé de justice",
    category: "Théâtre",
    tags: ["Biopic", "Historique"],
    artists: ["Stéphane Guillon", "Garance Bocobza", "Mathias Maréchal"],
    authors: ["Nina Pynson"],
    director: "Jérémie Lippmann",
    venue: "Théâtre Antoine",
    address: "14 boulevard de Strasbourg, 75010 Paris",
    duration: "1 h 20",
    age: "Dès 12 ans",
    description: "Stéphane Guillon incarne Robert Badinter, de la salle d’assises aux grandes réformes : une pièce qui retrace, entre moments décisifs et instants intimes, le combat d’un homme pour qui la justice était une responsabilité brûlante.",
    poster: "https://www.billetreduc.com/static/event/405820.jpeg",
    billetreduc: "https://www.billetreduc.com/spectacle/robert-badinter-405820"
  },

  "JEREMY HABABOU": {
    aliases: ["JEREMY HABADOU"],
    title: "Jeremy Hababou : Unorthodox Pianist",
    category: "Concert",
    tags: ["Piano", "Musique classique", "Jazz"],
    artists: ["Jeremy Hababou"],
    venue: "Palais des Glaces",
    address: "37 rue du Faubourg du Temple, 75010 Paris",
    duration: "1 h 15",
    description: "Pianiste et compositeur à l’âme voyageuse, Jeremy Hababou passe des grands classiques au jazz et à la chanson, avec humour et poésie, pour un voyage musical intimiste.",
    poster: "https://www.billetreduc.com/static/event/366825.jpeg",
    billetreduc: "https://www.billetreduc.com/spectacle/jeremy-hababou-unorthodox-pianist-366825"
  },

  "LA MAISON HANTEE": {
    title: "La Maison Hantée",
    category: "Spectacle musical",
    tags: ["Famille", "Immersif"],
    venue: "Palais des Glaces",
    address: "37 rue du Faubourg du Temple, 75010 Paris",
    duration: "1 h 20",
    age: "Dès 6 ans",
    director: "Nicolas Nebot",
    description: "Ely, bientôt 12 ans, emménage dans une étrange demeure où l’attend Alfred, un fantôme farceur. Un spectacle musical immersif à 360°, entre frissons, humour et chansons, pour toute la famille.",
    poster: "https://www.billetreduc.com/static/event/370616.jpeg",
    billetreduc: "https://www.billetreduc.com/spectacle/la-maison-hantee-370616"
  },

  "LES PAILLETTES DE LEUR VIE": {
    title: "Les paillettes de leur vie ou la paix déménage",
    category: "Théâtre",
    tags: ["Seul en scène", "Engagé"],
    artists: ["Mickaël Délis"],
    venue: "La Scala Paris",
    address: "13 boulevard de Strasbourg, 75010 Paris",
    age: "Dès 12 ans",
    description: "Dernier volet de la Trilogie du Troisième Type : Mickaël Délis interroge la figure du père et l’héritage, avec une plume drôle, poétique et bouleversante.",
    poster: "https://www.billetreduc.com/static/event/409611.jpeg",
    billetreduc: "https://www.billetreduc.com/spectacle/les-paillettes-de-leur-vie-ou-la-paix-demenage-409611"
  },

  "LE DISCOURS D'UN ROI": {
    title: "Le Discours d’un Roi",
    category: "Théâtre",
    tags: ["Biopic", "Historique"],
    artists: ["Francis Huster", "Philippe Torreton", "Delphine Depardieu", "Gretel Delattre"],
    venue: "Théâtre du Gymnase Marie-Bell",
    address: "38 boulevard de Bonne-Nouvelle, 75010 Paris",
    authors: ["David Seidler"],
    director: "Jérémie Lippmann",
    description: "Adaptation du film oscarisé : dans l’Angleterre des années 30, le futur roi George VI affronte son bégaiement avec l’aide d’un orthophoniste aux méthodes atypiques. Un duo inédit, Francis Huster et Philippe Torreton.",
    poster: "https://www.billetreduc.com/static/event/407842.jpeg",
    billetreduc: "https://www.billetreduc.com/spectacle/le-discours-d-un-roi-407842"
  },

  "A GHOST STORY": {
    aliases: ["2:22 A GHOST STORY", "2 22 A GHOST STORY"],
    title: "2:22 A Ghost Story",
    category: "Théâtre",
    tags: ["Thriller", "Fantastique"],
    artists: ["Louane Emera", "Guillaume Labbé", "Constance Dollé", "Valentin de Carbonnières"],
    venue: "Théâtre Fontaine",
    address: "10 rue Pierre-Fontaine, 75009 Paris",
    authors: ["Danny Robins"],
    director: "Ladislas Chollat",
    description: "Jeanne est persuadée que sa nouvelle maison est hantée ; Sam, astrophysicien cartésien, refuse d’y croire. Avec leurs invités, ils décident de rester éveillés jusqu’à 2h22… Le phénomène du West End arrive à Paris.",
    poster: "https://www.billetreduc.com/static/event/407558.jpeg",
    billetreduc: "https://www.billetreduc.com/spectacle/2-22-407558"
  },

  "ELIE SEMOUN": {
    title: "Élie Semoun : Cactus",
    category: "Humour",
    tags: ["One man show", "Sketch"],
    artists: ["Élie Semoun"],
    description: "Élie Semoun revient avec Cactus, une galerie de personnages et de sketchs piquants comme il en a le secret.",
    poster: "https://www.billetreduc.com/static/event/404449.jpeg",
    billetreduc: "https://www.billetreduc.com/spectacle/elie-semoun-404449"
  },

  "DIPLOMATIE": {
    title: "Diplomatie",
    category: "Théâtre",
    tags: ["Historique"],
    venue: "Théâtre Hébertot",
    address: "78 bis boulevard des Batignolles, 75017 Paris",
    authors: ["Cyril Gély"],
    age: "Dès 14 ans",
    description: "Août 1944 : dans une suite de l’hôtel Meurice, le consul suédois Nordling tente de convaincre le général von Choltitz de ne pas détruire Paris. La rencontre secrète où s’est joué le sort de la capitale.",
    poster: "https://www.billetreduc.com/static/event/405867.jpeg",
    billetreduc: "https://www.billetreduc.com/spectacle/diplomatie-405867"
  },

  "VIVA VERDI": {
    title: "Viva Verdi",
    category: "Théâtre",
    tags: ["Historique", "Spectacle musical"],
    artists: ["Raymond Acquaviva", "Noémie Bianco", "Pierre-Olivier Scotto"],
    venue: "Théâtre Hébertot",
    address: "78 bis boulevard des Batignolles, 75017 Paris",
    authors: ["Pierre-Olivier Scotto"],
    age: "Dès 12 ans",
    description: "L’histoire extraordinaire de Giuseppe et Giuseppina Verdi, entre passion, musique et engagement.",
    poster: "https://www.billetreduc.com/static/event/406555.jpeg",
    billetreduc: "https://www.billetreduc.com/spectacle/viva-verdi-406555"
  },

  "LE GUIDE DU PARFAIT GENTLEMAN ASSASSIN": {
    title: "Le guide du parfait gentleman assassin",
    category: "Comédie musicale",
    tags: ["Comédie"],
    description: "Une comédie musicale à l’humour noir très british : un héritier inattendu décide d’éliminer un à un les membres de sa famille qui le séparent du titre.",
    poster: "https://www.billetreduc.com/static/event/404833.jpeg",
    billetreduc: "https://www.billetreduc.com/spectacle/le-guide-du-parfait-gentleman-assassin-404833"
  },

  "DERNIER COUP DE CISEAUX": {
    title: "Dernier coup de ciseaux",
    category: "Comédie",
    tags: ["Policier", "Interactif"],
    description: "Un meurtre vient d’être commis au-dessus d’un salon de coiffure : c’est au public de mener l’enquête. Une comédie policière interactive dont la fin change chaque soir.",
    poster: "https://www.billetreduc.com/static/event/397061.jpeg",
    billetreduc: "https://www.billetreduc.com/spectacle/dernier-coup-de-ciseaux-397061"
  },

  "LE FANTOME DE L'OPERA": {
    title: "Le Fantôme de l’Opéra",
    category: "Spectacle musical",
    tags: ["Famille"],
    description: "La légende du mystérieux fantôme hantant l’Opéra de Paris et de son amour pour la jeune chanteuse Christine, en spectacle musical.",
    poster: "https://www.billetreduc.com/static/event/402105.jpeg",
    billetreduc: "https://www.billetreduc.com/spectacle/le-fantome-de-lopera-402105"
  },

  "LE DERNIER CEDRE DU LIBAN": {
    title: "Le dernier cèdre du Liban",
    category: "Théâtre",
    tags: ["Théâtre contemporain"],
    venue: "Théâtre de l’Œuvre",
    address: "55 rue de Clichy, 75009 Paris",
    poster: "https://www.billetreduc.com/static/event/411427.jpeg",
    billetreduc: "https://www.billetreduc.com/spectacle/le-dernier-cedre-du-liban-411427"
  },

  "LE PROCES D'UNE VIE": {
    title: "Le Procès d’une vie",
    category: "Théâtre",
    tags: ["Drame"],
    venue: "Théâtre du Splendid Saint-Martin",
    poster: "https://www.billetreduc.com/static/event/397977.jpeg",
    billetreduc: "https://www.billetreduc.com/spectacle/le-proces-d-une-vie-397977"
  },

  "CASSE-NOISETTE": {
    aliases: ["CASSE NOISETTE"],
    title: "Casse-Noisette",
    category: "Danse & ballet",
    tags: ["Ballet", "Musique classique", "Famille"],
    description: "Le ballet de Tchaïkovski d’après Hoffmann : la nuit de Noël, le casse-noisette de Clara prend vie, affronte le Roi des souris et l’emmène dans un royaume féerique. Production Franceconcert, interprétée par le Paris Ballet Theater avec orchestre.",
    artists: ["Paris Ballet Theater"],
    duration: "2 h 10 avec entracte",
    poster: "https://www.franceconcert.fr/wp-content/uploads/2025/09/vente_site_CASSE26-2.jpg",
    video: "fgX0xaPq9EY",
    byVenue: [{"venue": "Théâtre Libre", "address": "4 boulevard de Strasbourg, 75010 Paris", "title": "Casse-Noisette (Blanca Li)", "category": "Danse & ballet", "tags": ["Hip-hop", "Danse", "Famille"], "description": "Blanca Li offre une version hip-hop et moderne de Casse-Noisette, conte merveilleux dont la musique est inoubliable.", "artists": ["Daniel Barros del Rio", "Laura Coduti", "Nelson Ewande", "Daniel Elihu Vazquez Espinosa", "Lidia Rioboo Ballester", "Angel Munoz Villa", "Tianée Achille", "Kevin Staincq"], "director": "Blanca Li et Margalida Riera Roig", "duration": "1 h 10", "age": "Dès 5 ans", "poster": "https://www.billetreduc.com/static/event/400701.jpeg", "billetreduc": "https://www.billetreduc.com/spectacle/casse-noisette-400701", "video": "Bsc2-_AEefg"},
              {"venue": "Scène Parisienne", "title": "Casse-Noisette (jeune public)", "category": "Jeune public", "tags": ["Spectacle musical", "Danse", "Famille"], "description": "Le conte de Noël adapté pour les tout-petits, entre ballet et théâtre, avec danseurs, comédiens et un peu de magie.", "age": "Dès 2 ans", "poster": "https://www.billetreduc.com/static/event/404318.jpeg", "billetreduc": "https://www.billetreduc.com/spectacle/casse-noisette-404318"}]
  },

  "LOOMIE": {
    title: "Loomie",
    category: "Jeune public",
    tags: ["Théâtre immersif", "Science-fiction", "Famille"],
    venue: "Espace Paris Plaine",
    address: "13 rue du Général Guillaumat, 75015 Paris",
    duration: "1 h 10",
    age: "Dès 6 ans",
    description: "Loomie grandit dans un refuge technologique avec six robots animatroniques, sous l’œil d’une intelligence artificielle. Un jour, l’appel de la liberté se fait sentir… Une comédienne face à de vrais robots, inspiré des grandes productions Pixar.",
    poster: "https://www.billetreduc.com/static/event/404058.jpeg",
    billetreduc: "https://www.billetreduc.com/spectacle/loomie-404058"
  },

  "A4 PHILIPPE LAFEUILLE": {
    title: "A4 (comme la feuille)",
    category: "Danse & ballet",
    tags: ["Humour", "Famille"],
    venue: "Bobino",
    address: "20 rue de la Gaîté, 75014 Paris",
    director: "Philippe Lafeuille",
    age: "Dès 6 ans",
    description: "Après Tutu et Car/Men, la nouvelle folie chorégraphique des Chicos Mambo : quatre danseurs (hip-hop, contemporain, acrobate, comédien) sur les Quatre Saisons de Vivaldi, entre danse, cirque, humour et poésie.",
    poster: "https://www.billetreduc.com/static/event/401223.jpeg",
    billetreduc: "https://www.billetreduc.com/spectacle/a4-comme-la-feuille-401223"
  },

  "GIORDA - HYPNOSE": {
    title: "Giorda : Hypn’ose",
    category: "Magie & mentalisme",
    tags: ["Hypnose", "Humour", "Interactif"],
    artists: ["Giorda"],
    description: "La première femme hypnotiseuse de France embarque le public, sur scène comme dans la salle, dans un show où hypnose, humour et improvisation se mêlent.",
    poster: "https://www.billetreduc.com/static/event/406773.jpeg",
    billetreduc: "https://www.billetreduc.com/spectacle/giorda-hypn-ose-406773"
  },

  "LES FROTTEMENTS DU COEUR": {
    title: "Les Frottements du cœur",
    category: "Théâtre",
    tags: ["Seul en scène", "Molière 2026"],
    artists: ["Katia Ghanty"],
    venue: "Théâtre La Bruyère",
    duration: "1 h 25",
    description: "Molière 2026 du seul en scène : Katia Ghanty raconte comment une simple grippe l’a menée en réanimation. Un récit vrai, drôle et bouleversant, hommage aux soignants et aux proches.",
    poster: "https://www.billetreduc.com/static/event/406716.jpeg",
    billetreduc: "https://www.billetreduc.com/spectacle/les-frottements-du-coeur-406716"
  },

  "LA TRESSE": {
    title: "La Tresse",
    category: "Théâtre",
    tags: ["Théâtre contemporain", "Adapté d’un roman", "Drame"],
    venue: "Théâtre de la Renaissance",
    address: "20 boulevard Saint-Martin, 75010 Paris",
    director: "Johanna Boyé",
    authors: ["Laetitia Colombani"],
    description: "Smita en Inde, Giulia en Sicile, Sarah au Canada : trois femmes, trois combats, une même soif de liberté. L’adaptation du roman de Laetitia Colombani, qui joue elle-même dans la pièce.",
    poster: "https://www.billetreduc.com/static/event/406408.jpeg",
    billetreduc: "https://www.billetreduc.com/spectacle/la-tresse-406408"
  },

  "LA DOULEUR": {
    title: "La Douleur",
    category: "Théâtre",
    tags: ["Drame", "Adapté d’un roman"],
    venue: "Théâtre du Gymnase Marie-Bell",
    authors: ["Marguerite Duras"],
    director: "Virginie Gaillard",
    duration: "1 h 15",
    age: "Dès 14 ans",
    description: "Paris libéré, 1945 : Marguerite Duras attend le retour incertain de son mari déporté. Une plongée dans l’un de ses textes les plus intimes, entre amour, absence et mémoire.",
    poster: "https://www.billetreduc.com/static/event/410741.jpeg",
    billetreduc: "https://www.billetreduc.com/spectacle/la-douleur-410741"
  },

  "TOUTES LES CHOSES GENIALES": {
    title: "Toutes les choses géniales",
    category: "Théâtre",
    tags: ["Seul en scène", "Interactif"],
    artists: ["Laurence Gray"],
    venue: "Théâtre Michel",
    duration: "1 h 30",
    description: "Pour chasser les idées noires de sa mère, une petite fille dresse la liste de toutes les choses géniales de la vie. Un seul en scène interactif, drôle et émouvant, sur les bonheurs simples.",
    poster: "https://www.billetreduc.com/static/event/405085.jpeg",
    billetreduc: "https://www.billetreduc.com/spectacle/toutes-les-choses-geniales-405085"
  },

  "LE SECRET DE SHERLOCK HOLMES": {
    title: "Le Secret de Sherlock Holmes",
    category: "Comédie",
    tags: ["Policier", "Famille"],
    venue: "Café de la Gare",
    address: "41 rue du Temple, 75004 Paris",
    duration: "1 h 30",
    description: "Londres, 1881 : Sherlock n’est pas encore le grand Holmes quand un cadavre est découvert sur les bords de la Tamise. Une comédie policière pleine de rebondissements, à voir en famille.",
    poster: "https://www.billetreduc.com/static/event/348882.jpeg",
    billetreduc: "https://www.billetreduc.com/spectacle/le-secret-de-sherlock-holmes-348882"
  },

  "LE SENS DE L'HUMOUR": {
    title: "Le Sens de l’humour",
    category: "Comédie",
    tags: ["Comédie contemporaine"],
    artists: ["Claudia Tagbo", "Florent Peyre", "Arié Elmaleh", "Élise Diamant"],
    authors: ["Sacha Judaszko", "Fabrice Donnio"],
    venue: "Théâtre Antoine",
    address: "14 boulevard de Strasbourg, 75010 Paris",
    description: "Romain a éclaté de rire au pire moment imaginable, et Sarah refuse de lui pardonner. Le temps d’un dîner, quatre visions de l’humour s’affrontent. Par les auteurs de La Moustâche.",
    poster: "https://www.billetreduc.com/static/event/407395.jpeg",
    billetreduc: "https://www.billetreduc.com/spectacle/le-sens-de-l-humour-407395"
  },

  "MADAME JOCONDE": {
    title: "Madame Joconde",
    category: "Comédie",
    tags: ["Parodie", "Historique"],
    venue: "Théâtre du Marais",
    duration: "1 h 10",
    age: "Dès 10 ans",
    authors: ["Rémi Deval"],
    description: "1503 : pour sauver son couple, François Joconde fait peindre sa femme par Léonard de Vinci… sans qu’elle le sache. Une comédie d’époque déjantée, dans la veine de Kaamelott.",
    poster: "https://www.billetreduc.com/static/event/396425.jpeg",
    billetreduc: "https://www.billetreduc.com/spectacle/madame-joconde-396425"
  },

  "ISABELLE'S CABARET ORCHESTRA": {
    title: "Isabelle’s Cabaret Orchestra",
    category: "Concert",
    tags: ["Jazz", "Cabaret"],
    artists: ["Isabelle Georges"],
    venue: "Café de la Danse",
    duration: "1 h 30",
    description: "Avec son septet, Isabelle Georges rend hommage aux grandes voix féminines américaines : Judy Garland, Liza Minnelli, Ella Fitzgerald, Marilyn Monroe… Entre comédie musicale et jazz.",
    poster: "https://www.billetreduc.com/static/event/404953.jpeg",
    billetreduc: "https://www.billetreduc.com/spectacle/isabelle-s-cabaret-orchestra-isabelle-georges-et-son-septet-404953"
  },

  "LES HISTOIRES DE TOTO": {
    title: "Les Histoires de Toto",
    category: "Jeune public",
    tags: ["Humour", "Famille", "Interactif"],
    venue: "La Scène Montparnasse (Grand Point Virgule)",
    age: "Dès 3 ans",
    description: "Toto doit assurer seul le spectacle de fin d’année de son école : maladresses, bêtises, chansons, magie et marionnettes, avec la participation des enfants.",
    poster: "https://www.billetreduc.com/static/event/412646.jpeg",
    billetreduc: "https://www.billetreduc.com/spectacle/les-histoires-de-toto-412646"
  },

  "SANDRA COLOMBO : QUE FAIRE DES CONS ?": {
    aliases: ["SANDRA COLOMBO"],
    title: "Sandra Colombo : Que faire des cons ?",
    category: "Humour",
    tags: ["One woman show", "Stand up"],
    artists: ["Sandra Colombo"],
    venue: "La Scène Montparnasse (Grand Point Virgule)",
    age: "Dès 14 ans",
    description: "Comment repérer les cons, vivre avec, et s’assurer de ne pas en être un ? Le troisième one woman show de Sandra Colombo, drôle, féministe et engagé.",
    poster: "https://www.billetreduc.com/static/event/411449.jpeg",
    billetreduc: "https://www.billetreduc.com/spectacle/sandra-colombo-dans-que-faire-des-cons-411449"
  },

  "ERICK BAERT": {
    aliases: ["ERIK BAERT EN LIVE", "ERICK BAERT EN LIVE"],
    title: "Erick Baert : The Voice’s Performer",
    category: "Humour",
    tags: ["Imitation", "Spectacle musical"],
    artists: ["Erick Baert"],
    venue: "L’Européen",
    address: "5 rue Biot, 75017 Paris",
    description: "Accompagné de musiciens live, Erick Baert reproduit plus de cent voix, de Johnny Hallyday à Céline Dion en passant par Pavarotti et Mika : un feu d’artifice vocal plein d’humour.",
    poster: "https://www.billetreduc.com/static/event/290783.jpeg",
    billetreduc: "https://www.billetreduc.com/spectacle/erick-baert-dans-the-voice-performer-290783"
  },

  "SO CHURCHILL": {
    title: "So Churchill",
    category: "Théâtre",
    tags: ["Seul en scène", "Historique", "Biopic"],
    artists: ["Sylvain Beltran-Lamy"],
    venue: "Théâtre des 2 Ânes",
    duration: "1 h 30",
    description: "1953, jour du prix Nobel de littérature : Churchill vient saluer la femme qui lui a permis de devenir lui-même. Un seul en scène entre rire et émotion sur l’intimité du « Vieux lion ».",
    poster: "https://www.billetreduc.com/static/event/409540.jpeg",
    billetreduc: "https://www.billetreduc.com/spectacle/so-churchill-409540"
  },

  "LEMAN": {
    title: "Léman",
    category: "Concert",
    tags: ["Pop rock", "Chanson française"],
    artists: ["Léman"],
    venue: "L’Olympia",
    address: "28 boulevard des Capucines, 75009 Paris",
    description: "Révélé par « Les Étoiles », le dandy franco-suisse du nouveau rock français défend son premier album « Adieu Musique » : énergie rock, élégance pop et textes engagés.",
    poster: "https://www.fnacspectacles.com/obj/mam/france/94/e9/l-man-tickets_556831_4314431_222x222.jpg"
  },

  "LET'S GO": {
    aliases: ["LETS GO", "LET'S GO !"],
    title: "Let’s Go !",
    category: "Danse & ballet",
    tags: ["Danse contemporaine"],
    artists: ["Compagnie Same But Different"],
    director: "Fauve Hautot et Romain Guillermic",
    venue: "Le 13e Art",
    address: "30 avenue d’Italie, 75013 Paris",
    description: "Neuf danseurs, neuf histoires : la nouvelle création de la compagnie de Fauve Hautot et Romain Guillermic (cérémonie d’ouverture des JO de Paris 2024), une aventure collective où les différences deviennent une force.",
    poster: "https://75.agendaculturel.fr/media/ecKokPUZdmDjOE2ov69VJw/storage/2026/6ac8c8d2e6d2f.webp/fit=cover,w=480,h=600,f=auto,g=auto"
  },

  "LAPONIE": {
    title: "Laponie",
    category: "Comédie",
    tags: ["Comédie contemporaine", "Famille"],
    artists: ["François-Xavier Demaison", "Ophélia Kolb", "Patrick Mille", "Elisa Erka"],
    authors: ["Cristina Clemente", "Marc Angelet"],
    director: "Matthieu Delaporte et Alexandre de La Patellière",
    venue: "Théâtre de la Renaissance",
    address: "20 boulevard Saint-Martin, 75010 Paris",
    description: "Deux sœurs et leurs maris se retrouvent pour le réveillon au pays du Père Noël. Quand la fille de l’une révèle au fils de l’autre que le Père Noël n’existe pas, la soirée tourne au règlement de comptes en pull moche. Par les auteurs du Prénom.",
    poster: "https://files.offi.fr/programmation/3143510/images/1000/d8fa57e4f63190b69ccc9e6d8f747334.jpg"
  },

  "MICHAEL HIRSCH": {
    title: "Michaël Hirsch : Y’a de la joie !",
    category: "Humour",
    tags: ["Seul en scène"],
    artists: ["Michaël Hirsch"],
    venue: "Théâtre de l’Œuvre",
    address: "55 rue de Clichy, 75009 Paris",
    duration: "1 h 15",
    description: "Un an pour apprendre la joie de vivre : après avoir essayé le bonheur version Instagram, Michaël Hirsch part en quête, lit, teste et fait des rencontres étonnantes. Son troisième seul-en-scène, drôle, sensible et joyeux.",
    poster: "https://www.billetreduc.com/static/event/362184.jpeg",
    billetreduc: "https://www.billetreduc.com/spectacle/michael-hirsch-dans-peau-fine-362184"
  },

  "LES OUBLIEES DE LONDRES": {
    title: "Les Oubliées de Londres",
    category: "Comédie",
    tags: ["Policier", "Historique"],
    authors: ["Alexandra Bialy"],
    director: "Alexandra Bialy",
    venue: "Palais des Glaces",
    address: "37 rue du Faubourg du Temple, 75010 Paris",
    age: "Dès 12 ans",
    description: "Londres, 1888 : une femme est assassinée à Whitechapel. Alors que Scotland Yard tarde à agir, les femmes d’une maison close décident de démasquer « Jack » avant qu’il ne les trouve. Une comédie irrévérencieuse et engagée.",
    poster: "https://www.billetreduc.com/static/event/409810.jpeg",
    billetreduc: "https://www.billetreduc.com/spectacle/les-oubliees-de-londres-409810"
  },

  "RADICALE": {
    title: "Radicale",
    category: "Comédie",
    tags: ["Couple", "Santé", "Autobiographique"],
    venue: "Théâtre des Variétés",
    address: "7 boulevard Montmartre, 75002 Paris",
    duration: "1 h 05",
    age: "Dès 12 ans",
    description: "Une comédie légère sur un thème qui ne l’est pas : le cancer de la prostate, abordé avec finesse, humour et délicatesse par trois comédiens justes et investis.",
    poster: "https://www.billetreduc.com/static/event/410005.jpeg",
    billetreduc: "https://www.billetreduc.com/spectacle/radicale-410005"
  },

  "MOUSTACHE ISLAND": {
    title: "Moustache Island",
    category: "Jeune public",
    tags: ["Spectacle musical", "Famille"],
    artists: ["Astien Bosche", "Mathurin Meslay", "Julien Pauriol"],
    director: "Julie Muller",
    venue: "Théâtre Juliette Récamier",
    address: "3 rue Juliette-Récamier, 75007 Paris",
    duration: "1 h",
    age: "Dès 5 ans",
    description: "« Tu ne peux pas aller en vacances ? Alors les vacances viennent à toi ! » Trois experts embarquent les enfants vers une île imaginaire pour une semaine de vacances condensée en une heure : rire, chanter, danser.",
    poster: "https://files.offi.fr/programmation/3361847/images/1000/e8f5ebfc93c8bee2fe34b1661614aaa4.jpeg",
    video: "EMOIAJ8ouMc"
  },

  "LES IMITATEURS": {
    aliases: ["LES IMITATUEURS"],
    title: "Les ImitaTueurs",
    category: "Humour",
    tags: ["Imitation", "Duo d’humoristes"],
    artists: ["Emma Gattuso", "Thibaud Choplin"],
    venue: "Théâtre des 2 Ânes",
    address: "100 boulevard de Clichy, 75018 Paris",
    duration: "1 h 25",
    description: "Le seul duo d’imitateurs de France : 60 imitations parlées et chantées, de Léa Salamé à Pascal Praud, du couple Macron à Mélenchon, dans un face-à-face gauche/droite percutant et libéré du politiquement correct.",
    poster: "https://www.billetreduc.com/static/event/407836.jpeg",
    billetreduc: "https://www.billetreduc.com/spectacle/les-imitatueurs-407836"
  },

  "ZOLA LA RAGE A L'ENCRE": {
    title: "Zola, la rage à l’encre",
    category: "Théâtre",
    tags: ["Historique", "Biopic"],
    artists: ["Elya Birman", "Alexandre Cattez"],
    authors: ["Cliff Paillé"],
    director: "Cliff Paillé",
    venue: "Studio Raspail",
    address: "216 boulevard Raspail, 75014 Paris",
    duration: "1 h 15",
    description: "Face à l’Affaire Dreyfus, Émile Zola voit ses certitudes vaciller. À travers les articles méconnus qui ont précédé « J’accuse », la pièce plonge dans le bureau d’un homme prêt à tout sacrifier pour la vérité.",
    poster: "https://www.billetreduc.com/static/event/412181.jpeg",
    billetreduc: "https://www.billetreduc.com/spectacle/zola-la-rage-a-lencre-412181"
  },

  "FRANCOIS MALLET": {
    title: "François Mallet : Heureux soient les fêlés",
    category: "Humour",
    tags: ["One man show", "Seul en scène"],
    artists: ["François Mallet"],
    director: "Quentin Amiot",
    venue: "Théâtre du Marais",
    duration: "1 h 15",
    age: "Dès 13 ans",
    description: "Bipolaire, gay et patineur artistique : François Mallet raconte sans filtre ses victoires et ses défaites autour de la santé mentale, entre autodérision, personnages délirants et acrobaties sur scène.",
    poster: "https://www.billetreduc.com/static/event/406605.jpeg",
    billetreduc: "https://www.billetreduc.com/spectacle/francois-mallet-dans-heureux-soient-les-feles-406605"
  },

  "PIERRE-ANTOINE DAMECOUR": {
    title: "Pierre-Antoine Damecour : Jamais trop tard",
    category: "Humour",
    tags: ["Stand up", "One man show"],
    artists: ["Pierre-Antoine Damecour"],
    venue: "Palais des Glaces",
    address: "37 rue du Faubourg du Temple, 75010 Paris",
    duration: "1 h",
    age: "Dès 12 ans",
    description: "À la base, sa mère voulait l’appeler Pierre et son père Antoine… Le chroniqueur du « Répondeur » sur RMC présente son premier seul en scène, drôle et sincère, avec sa galerie de personnages.",
    poster: "https://www.billetreduc.com/static/event/409369.jpeg",
    billetreduc: "https://www.billetreduc.com/spectacle/pierre-antoine-damecour-jamais-trop-tard-409369"
  },

  "LA FLEUR AU FUSIL": {
    title: "La Fleur au fusil",
    category: "Théâtre",
    tags: ["Seul en scène", "Historique"],
    artists: ["Lionel Cecilio"],
    director: "Jean-Philippe Daguerre",
    venue: "La Scène Parisienne",
    address: "34 rue Richer, 75009 Paris",
    duration: "1 h 15",
    age: "Dès 12 ans",
    description: "25 avril 1974 : la révolution des Œillets met fin à la plus longue dictature d’Europe sans qu’une goutte de sang ne soit versée. Lionel Cecilio incarne une multitude de personnages dans ce seul en scène bouleversant.",
    poster: "https://www.billetreduc.com/static/event/412424.jpeg",
    billetreduc: "https://www.billetreduc.com/spectacle/la-fleur-au-fusil-412424"
  },

  "CIRCO INFINITO": {
    title: "Circo Infinito",
    category: "Cirque",
    tags: ["Cirque contemporain", "Famille"],
    artists: ["Alejandro Escobedo", "Emily Tissot", "Rémi Bolard"],
    director: "Alejandro Escobedo",
    venue: "Bobino",
    address: "20 rue de la Gaîté, 75014 Paris",
    duration: "1 h 15",
    age: "Dès 4 ans",
    description: "Un « feel good circus show » poétique et sans paroles : entre voiles blanches suspendues, acrobaties aériennes, jonglage, clowns et musique live, une ode à la poésie du quotidien et à la force du collectif, pour toute la famille.",
    poster: "https://www.billetreduc.com/static/event/408960.jpeg",
    billetreduc: "https://www.billetreduc.com/spectacle/circo-infinito-408960"
  },

  "VICTORIA DAUBERVILLE": {
    title: "Victoria Dauberville : Classique ?",
    category: "Danse & ballet",
    tags: ["Ballet", "Famille"],
    artists: ["Victoria Dauberville"],
    director: "Paul Pascot",
    venue: "Théâtre Libre",
    address: "4 boulevard de Strasbourg, 75010 Paris",
    duration: "1 h 15",
    age: "Dès 4 ans",
    description: "Une ballerine s’échappe de sa boîte à musique pour découvrir le monde et trouver sa propre danse. Le premier spectacle de Victoria Dauberville, qui bouscule les codes du ballet classique avec poésie et humour.",
    poster: "https://www.billetreduc.com/static/event/400699.jpeg",
    billetreduc: "https://www.billetreduc.com/spectacle/victoria-dauberville-400699"
  },

  "LES BICHONS": {
    title: "Les Bichons",
    category: "Comédie",
    tags: ["Historique", "Comédie de boulevard"],
    artists: ["Patrick Préjean", "Pierre Douglas", "Sylvain Beltran-Lamy"],
    authors: ["Sylvain Beltran-Lamy"],
    venue: "Théâtre des 2 Ânes",
    address: "100 boulevard de Clichy, 75018 Paris",
    duration: "1 h 30",
    description: "D’après le journal des frères Goncourt : vingt-six ans après la mort de Jules, Edmond rédige son testament, persuadé que son frère est toujours là. Une comédie érudite et mordante, menée tambour battant.",
    poster: "https://www.billetreduc.com/static/event/409532.jpeg",
    billetreduc: "https://www.billetreduc.com/spectacle/les-bichons-409532"
  },

  "SYLVAIN GARY": {
    title: "Sylvain Gary : Il ne pleut plus en Bretagne",
    category: "Concert",
    tags: ["Chanson française", "Humour"],
    artists: ["Sylvain Gary", "François Martin"],
    venue: "L’Auguste Théâtre",
    address: "6 impasse Lamier, 75011 Paris",
    duration: "50 min",
    description: "Dix-huit chansons originales, drôles, poétiques et délicieusement décalées, portées par Sylvain Gary et son complice François Martin au piano, entre jazz, blues et pop.",
    poster: "https://www.billetreduc.com/static/event/412437.jpeg",
    billetreduc: "https://www.billetreduc.com/spectacle/il-ne-pleut-plus-en-bretagne-sylvain-gary-francois-martin-412437"
  },

  "LE LIVRE DE L'INTRANQUILITE": {
    aliases: ["LE LIVRE DE L'INTRANQUILLITE"],
    title: "Le Livre de l’intranquillité",
    category: "Théâtre",
    tags: ["Drame", "Adapté d’un livre"],
    artists: ["François Marthouret"],
    authors: ["Fernando Pessoa"],
    director: "Anne Kessler",
    venue: "Studio Raspail",
    address: "216 boulevard Raspail, 75014 Paris",
    duration: "1 h 20",
    age: "Tout public",
    description: "À la fois chronique du quotidien et méditation philosophique, le journal intime que Fernando Pessoa attribue à Bernardo Soares, modeste employé de bureau à Lisbonne. François Marthouret en restitue les réflexions et les états d’âme, où se côtoient sans cesse lucidité et désespoir.",
    poster: "https://www.billetreduc.com/static/event/414802.jpeg",
    billetreduc: "https://www.billetreduc.com/spectacle/le-livre-de-lintranquilite-414802"
  },

  "INFERNO LA DERNIERE NUIT DU DISCO": {
    aliases: ["INFERNO", "INFERNO - LA DERNIERE NUIT DU DISCO"],
    title: "Inferno, la dernière nuit du disco",
    category: "Spectacle musical",
    tags: ["Comédie musicale", "Disco", "Danse"],
    artists: ["Carmen Maria Vega", "Andie Masazza", "Pierre-Antoine Brunet", "Albertine", "Marc Bouttin"],
    authors: ["Christophe Jambois", "Cécile Chaduteau", "Guillaume Beaujolais", "Chloé Vankeirsbilck"],
    director: "Cécile Chaduteau",
    venue: "Bobino",
    address: "20 rue de la Gaîté, 75014 Paris",
    duration: "2 h",
    age: "Dès 4 ans",
    description: "Carmen, reine des nuits sulfureuses, règne sur l’Inferno, temple de la fête. Bianca, jeune danseuse promise à un brillant avenir, y entre et sa vie bascule. Danse et musique live sur les grands tubes disco-funk, pour une histoire de famille, de pouvoir et de vengeance. Par le directeur musical de Black Legends.",
    poster: "https://files.offi.fr/programmation/3147889/images/1000/1ea4c70f7f944bd83fd072c35abe7a0e.jpg"
  }
};
