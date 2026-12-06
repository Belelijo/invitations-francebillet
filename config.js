/* ------------------------------------------------------------------
   Configuration de l’application — à adapter avant mise en ligne.
   Ces valeurs peuvent aussi être modifiées dans l’appli (⚙︎ Réglages),
   les réglages saisis dans l’appli priment sur ce fichier.
------------------------------------------------------------------- */
window.APP_CONFIG = {
  // Logo affiché au centre de l’en-tête. Vide = le fichier logo.png fourni.
  // Vous pouvez indiquer ici une autre adresse d’image.
  logo: "",

  // Relecture automatique du fichier, en minutes, tant que la page est affichée.
  refreshMinutes: 2,

  // Texte de copyright affiché en dernière ligne du bas de page (précédé de ©).
  // Dans la version hébergée sur Google, il se règle dans l’appli (Réglages, mode administrateur).
  copyright: "",

  // Identifiant du Google Sheets : à laisser vide avec le service de données (scriptUrl). Le service le connaît
  // et ne le transmet qu’aux collaborateurs et administrateurs connectés. À renseigner seulement sans service.
  sheetId: "",

  // ⚠ À RENSEIGNER : adresse du service de données (votre script Google, se termine par /exec).
  // Il lit le fichier privé, trouve les affiches et vidéos, et décide du mode d'accès (clé du lien).
  scriptUrl: "https://script.google.com/macros/s/AKfycbwkFz3_EGwdGwfxUowg-ZlmQ0hirlcRnK8VPKgiP5zkZvZX3_QkSLB-a1vCswIBGx0P6g/exec",


  // Nombre d’onglets lus en partant de la gauche (0 = tous, recommandé :
  // des spectacles en cours se trouvent aussi à droite du fichier).
  maxTabs: 0,

  // Horizon d’affichage des dates, en jours.
  horizonDays: 240,

  // Compléter automatiquement les spectacles inconnus du catalogue
  // avec Wikipédia (photo, résumé, catégorie) quand c’est pertinent.
  wikipedia: true
};
