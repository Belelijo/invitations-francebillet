/**
 * Invitations spectacles — SERVICE DE DONNÉES de l'application web
 * (l'application elle-même est un site web ; ce script ne sert aucune page)
 *
 * 1. Lit le Google Sheets (noms d’onglets, gid, valeurs) : plus besoin de clé d’API.
 * 2. Cherche la fiche BilletRéduc de chaque spectacle côté serveur (affiche, genre,
 *    accroche, vidéo…) : plus besoin de relais CORS public.
 *
 * Installation : voir README.md, section « Script Google ».
 */
// ⚙ Identifiant du Google Sheets (partie entre /d/ et /edit dans son adresse). Il n'est renseigné que dans
// l'éditeur Apps Script : dans le dépôt public il reste « A-REMPLACER », et le site ne le reçoit que pour
// les collaborateurs et administrateurs connectés (bouton « Réserver »).
const SHEET_ID = "A-REMPLACER";
// ⚙ Adresse de votre site web (ex. "https://invitations-francebillet.netlify.app"), sans « / » final.
// Facultative : affichée par liensAcces et sur la page du service ; le site fonctionne même si elle reste vide.
const APP_URL = "https://belelijo.github.io/invitations-francebillet";
const SCRIPT_VERSION = "2026-12-15a";   // affichée par le diagnostic de l'appli
let TRACE = null;                        // journal des requêtes en mode diagnostic
// Une requête en échec (site injoignable, délai…) ne doit jamais faire échouer tout le lot
const FAILED = { getResponseCode: () => 0, getContentText: () => "", getHeaders: () => ({}), getBlob: () => ({ getBytes: () => [] }) };
// Un site injoignable ou trop lent fait échouer tout un fetchAll. Google indique son adresse dans
// le message d'erreur : on l'écarte (pour 1 h) et on relance le lot sans lui. Au plus 4 reprises.
/* Billetteries protégées contre les robots : elles gardent la connexion ouverte sans répondre
   aux serveurs Google et bloquent l'exécution. Elles ne sont jamais interrogées. */
const NEVER = /(^|\.)(fnacspectacles\.com|francebillet\.com|ticketmaster\.(fr|com)|seetickets\.(com|fr)|digitick\.com|eventim\.(fr|de|com)|weezevent\.com)$/;

/* Sites écartés, mémorisés dans les propriétés du script : { hôte: date d'expiration } */
function props() { return PropertiesService.getScriptProperties(); }
function badHosts() {
  let b = {};
  try { b = JSON.parse(props().getProperty("badHosts") || "{}"); } catch (e) {}
  const now = Date.now(); let changed = false;
  Object.keys(b).forEach(h => { if (b[h] < now) { delete b[h]; changed = true; } });
  if (changed) try { props().setProperty("badHosts", JSON.stringify(b)); } catch (e) {}
  return b;
}
function markBad(h, hours, why) {
  if (!h || /billetreduc\.com$/.test(h)) return;             // la source principale n'est jamais écartée
  const b = badHosts(); b[h] = Date.now() + (hours || 1) * 3600000;
  try { props().setProperty("badHosts", JSON.stringify(b)); } catch (e) {}
  log("Site écarté pour " + (hours || 1) + " h (" + (why || "ne répond pas") + ") : " + h);
}
/* Auto-réparation : chaque lot en cours est noté. Si une exécution a été coupée en plein lot
   (site qui ne répond jamais), l'exécution suivante écarte ces sites pour 24 h. */
const RUN_ID = Utilities.getUuid().slice(0, 8);
let VERBOSE = false;
function healInflight() {
  try {
    const all = props().getProperties(), now = Date.now();
    Object.keys(all).filter(k => k.indexOf("inflight:") === 0).forEach(k => {
      let v = {}; try { v = JSON.parse(all[k]); } catch (e) {}
      if (now - (v.t || 0) > 120000) {                        // lot resté sans réponse plus de 2 min
        (v.hosts || []).forEach(h => markBad(h, 24, "a bloqué une exécution précédente"));
        props().deleteProperty(k);
      }
    });
  } catch (e) {}
}
function fetchSafe(reqs) {
  const out = reqs.map(() => FAILED);
  const bad = badHosts();
  let idx = reqs.map((r, i) => i).filter(i => { const h = hostOf(reqs[i].url); return !bad[h] && !NEVER.test(h); });
  for (let attempt = 0; attempt < 4 && idx.length; attempt++) {
    if (Date.now() > DEADLINE) break;                       // budget de temps épuisé
    const hosts = idx.map(i => hostOf(reqs[i].url)).filter((h, k, a) => h && a.indexOf(h) === k);
    const key = "inflight:" + RUN_ID;
    try { props().setProperty(key, JSON.stringify({ t: Date.now(), hosts: hosts.filter(h => !/billetreduc\.com$/.test(h)) })); } catch (e) {}
    if (VERBOSE) log("   … interroge : " + hosts.join(", "));
    try {
      const rs = UrlFetchApp.fetchAll(idx.map(i => reqs[i]));
      rs.forEach((r, k) => { out[idx[k]] = r; });
      return out;
    } catch (e) {
      const m = String(e && e.message || e).match(/https?:\/\/[^\s"'<>]+/);
      const h = m ? hostOf(m[0]) : "";
      if (!h) break;                                        // erreur sans adresse : on n'insiste pas
      markBad(h, 1); bad[h] = 1;
      idx = idx.filter(i => hostOf(reqs[i].url) !== h);
    } finally {
      try { props().deleteProperty(key); } catch (e) {}
    }
  }
  return out;
}
// Sources directes (BilletRéduc, Fnac Spectacles, YouTube…) d'abord, dans leur propre lot : un moteur
// de recherche lent ne peut plus les bloquer. Les moteurs ne sont interrogés qu'ensuite, s'il reste du temps.
const ENGINES = /(^|\.)(bing\.com|duckduckgo\.com|mojeek\.com|yahoo\.com)$/;
function fetchTiered(reqs) {
  const out = reqs.map(() => FAILED);
  const direct = [], engines = [];
  reqs.forEach((r, i) => (ENGINES.test(hostOf(r.url)) ? engines : direct).push(i));
  fetchAllT(direct.map(i => reqs[i])).forEach((r, k) => { out[direct[k]] = r; });
  if (engines.length && DEADLINE - Date.now() > 20000) fetchAllT(engines.map(i => reqs[i])).forEach((r, k) => { out[engines[k]] = r; });
  return out;
}
// Journal en direct dans l'éditeur (Journal d'exécution)
function log(msg) { try { console.log(msg); } catch (e) {} }
let DEADLINE = Infinity;
function fetchAllT(reqs) {
  if (!reqs.length) return [];
  const rs = fetchSafe(reqs);
  if (TRACE) rs.forEach((r, i) => TRACE.push((r.getResponseCode() || "échec") + "  " + String(reqs[i].url).slice(0, 110)));
  return rs;
}
const BR = "https://www.billetreduc.com";
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36";
const STOP = ["LE","LA","LES","DE","DU","DES","ET","UN","UNE","L","D","AU","AUX","EN","A","THE","DANS","AVEC","SPECTACLE"];

/* ================= Accès =================
   La protection principale se règle au déploiement (« Qui a accès »).
   En complément, vous pouvez restreindre à des adresses ou des domaines précis :
   ex. ["prenom.nom@exemple.fr", "@exemple.fr"]. Liste vide = pas de restriction supplémentaire.
   (L'adresse du visiteur n'est connue que si le déploiement exige une connexion Google.) */
const ALLOWED = [];

function visitorEmail() { try { return String(Session.getActiveUser().getEmail() || "").toLowerCase(); } catch (e) { return ""; } }
function isAllowed() {
  if (!ALLOWED.length) return true;
  const email = visitorEmail();
  if (!email) return false;
  return ALLOWED.some(a => { a = String(a).toLowerCase().trim(); return a.charAt(0) === "@" ? email.endsWith(a) : email === a; });
}

/* ================= Comptes et modes d'accès =================
   Sans connexion, le site s'ouvre en CONSULTATION (navigation seule, favoris gardés sur l'appareil).
   Bouton « Se connecter » : identifiant + mot de passe → mode du compte.
     ami           : consultation, avec favoris et agenda synchronisés et partagés avec ses groupes
     collaborateur : + réservation et ouverture du fichier, sans les réglages
     admin         : tout (réglages, comptes, groupes, case « Réservé » et participants)
   Les comptes se gèrent dans l'application (Réglages › Comptes, en administrateur). Ils sont enregistrés
   dans les propriétés du script, mots de passe chiffrés (empreinte SHA-256 salée, non réversible).
   La liste ci-dessous ne sert qu'au tout premier démarrage, et à la fonction de secours
   reinitialiserComptes() (en cas de perte du mot de passe administrateur). */
const ACCOUNTS = [
  { login: "collaborateur", motDePasse: "A-REMPLACER", role: "collaborateur" },
  { login: "admin",         motDePasse: "A-REMPLACER", role: "admin" }
];
const SESSION_JOURS = 30;        // durée d'une session « Rester connecté »
const SESSION_HEURES = 12;       // durée d'une session sans « Rester connecté »
// Anciens liens à clé (…?cle=…) : désactivés. Passez à true pour les réautoriser temporairement.
const ALLOW_URL_KEYS = false;
const ACCESS_KEYS = { collaborateur: "", admin: "" };

function pwHash(salt, pw) {
  return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, salt + "|" + String(pw)));
}
function newSalt() { return Utilities.getUuid().replace(/-/g, ""); }
function normRole(r) { return r === "admin" ? "admin" : r === "collaborateur" ? "collaborateur" : "ami"; }
function cleanName(n) { return String(n == null ? "" : n).replace(/\s+/g, " ").trim().slice(0, 40); }
function nameOf(a) { return (a && a.nom) || (a && a.login) || ""; }
function storedAccounts() {
  let list = null;
  try { list = JSON.parse(props().getProperty("comptes") || "null"); } catch (e) {}
  if (!Array.isArray(list) || !list.length) {                 // premier démarrage : comptes initiaux
    list = ACCOUNTS.map(a => { const salt = newSalt(); return { login: String(a.login).toLowerCase(), role: normRole(a.role), nom: cleanName(a.nom), salt: salt, hash: pwHash(salt, a.motDePasse), modifie: Date.now() }; });
    props().setProperty("comptes", JSON.stringify(list));
  }
  return list;
}
function saveAccounts(list) { props().setProperty("comptes", JSON.stringify(list)); }
function accountFor(login) {
  login = String(login || "").trim().toLowerCase();
  return storedAccounts().filter(a => a.login === login)[0] || null;
}
function accountStamp(a) {             // change si le mot de passe ou le rôle change : invalide les sessions
  return String(a.hash).slice(0, 12) + (a.role === "admin" ? "A" : a.role === "collaborateur" ? "C" : "F");
}
function newSession(a, days) {
  const token = Utilities.getUuid().replace(/-/g, "") + Utilities.getUuid().replace(/-/g, "").slice(0, 12);
  const dur = days * 86400000;
  props().setProperty("s:" + token, JSON.stringify({ l: a.login, e: Date.now() + dur, h: accountStamp(a) }));
  return { jeton: token, expire: Date.now() + dur };
}
function sessionOf(token) {
  token = String(token || "");
  if (!/^[\w-]{20,80}$/.test(token)) return null;
  let v; try { v = JSON.parse(props().getProperty("s:" + token) || "null"); } catch (e) { v = null; }
  if (!v) return null;
  const a = accountFor(v.l);
  if (!a || v.e < Date.now() || v.h !== accountStamp(a)) { try { props().deleteProperty("s:" + token); } catch (e) {} return null; }
  return { login: a.login, role: normRole(a.role), nom: nameOf(a) };
}
function roleOf(p) {
  const s = sessionOf(p.jeton);
  if (s) return s.role;
  const cle = String(p.cle || "").trim();
  if (ALLOW_URL_KEYS && cle) {
    if (cle === ACCESS_KEYS.admin) return "admin";
    if (cle === ACCESS_KEYS.collaborateur) return "collaborateur";
  }
  return "consultation";
}
function roleFor(cle) { return roleOf({ cle: cle }); }   // compatibilité

/* ================= Synchronisation des favoris et agendas =================
   Chaque compte a son « espace » : favoris, dates de l'agenda et réservations confirmées. Il suffit de se
   connecter sur un autre appareil pour les y retrouver. Les données sont rangées dans un fichier Google dédié,
   créé automatiquement (« Invitations spectacles – agendas »). Sans compte, tout reste sur l'appareil. */
const SYNC_MAX = 45000;                     // taille maximale d'un espace (caractères JSON)
function syncSpace(p) {
  const se = sessionOf(p.jeton);
  return se ? { id: "u:" + se.login, label: "compte « " + se.login + " »", se: se } : null;
}
function syncSheet() {
  let id = props().getProperty("syncSheetId"), ss = null;
  if (id) { try { ss = SpreadsheetApp.openById(id); } catch (e) { ss = null; } }
  if (!ss) {
    ss = SpreadsheetApp.create("Invitations spectacles – agendas (données de l'application, ne pas modifier)");
    ss.getSheets()[0].setName("agendas").getRange(1, 1, 1, 3).setValues([["espace", "données", "mis à jour"]]);
    props().setProperty("syncSheetId", ss.getId());
    log("Fichier des agendas créé : " + ss.getUrl());
  }
  return ss.getSheets()[0];
}
function syncFind(sh, id) {
  const last = sh.getLastRow(); if (last < 2) return 0;
  const ids = sh.getRange(2, 1, last - 1, 1).getValues();
  for (let i = 0; i < ids.length; i++) if (ids[i][0] === id) return i + 2;
  return 0;
}
/* Réservations confirmées : { "onglet|date": { avec: [identifiants des participants], t: horodatage } } */
// Qui peut cocher « Réservé » et choisir ses participants : ceux qui peuvent réserver
function canReserve(role) { return role === "admin" || role === "collaborateur"; }
function cleanResa(resa) {
  const out = {};
  if (!resa || typeof resa !== "object") return out;
  Object.keys(resa).slice(0, 300).forEach(k => {
    const v = resa[k] || {};
    out[String(k).slice(0, 200)] = { avec: (Array.isArray(v.avec) ? v.avec : []).slice(0, 40).map(x => String(x).toLowerCase().slice(0, 40)), t: +v.t || 0 };
  });
  return out;
}
function syncGet(p) {
  const sp = syncSpace(p); if (!sp) throw new Error("Connectez-vous pour synchroniser votre agenda.");
  const sh = syncSheet(), row = syncFind(sh, sp.id);
  if (!row) return { data: null, maj: 0, espace: sp.label };
  const v = sh.getRange(row, 2, 1, 2).getValues()[0];
  let data = null; try { data = JSON.parse(v[0]); } catch (e) {}
  return { data: data, maj: +v[1] || 0, espace: sp.label };
}
function syncPut(p) {
  const sp = syncSpace(p); if (!sp) throw new Error("Connectez-vous pour synchroniser votre agenda.");
  let data = p.data;
  if (typeof data === "string") { try { data = JSON.parse(data); } catch (e) { data = null; } }
  if (!data || typeof data !== "object") throw new Error("Données invalides.");
  const clean = {
    shows: (data.shows || []).slice(0, 500).map(String),
    dates: (data.dates || []).slice(0, 1000).map(String),
    resa: canReserve(sp.se.role) ? cleanResa(data.resa) : {}       // case « Réservé » : collaborateurs et administrateurs
  };
  const json = JSON.stringify(clean);
  if (json.length > SYNC_MAX) throw new Error("Agenda trop volumineux : retirez des favoris ou des dates.");
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const sh = syncSheet(), now = Date.now();
    let row = syncFind(sh, sp.id);
    if (!row) { sh.appendRow([sp.id, json, now]); }
    else sh.getRange(row, 2, 1, 2).setValues([[json, now]]);
    return { ok: true, maj: now, espace: sp.label };
  } finally { lock.releaseLock(); }
}

/* ================= Groupes =================
   Un groupe réunit des comptes : ses membres voient les favoris et les agendas les uns des autres, sans lien
   de partage. Un compte peut appartenir à plusieurs groupes. Les groupes se gèrent dans l'application
   (Réglages › Groupes, en administrateur) ; ils sont enregistrés dans les propriétés du script (« g:… »). */
const GROUP_ID_RE = /^[a-z0-9]{6,16}$/;
function allGroups() {
  const all = props().getProperties(), out = [];
  Object.keys(all).filter(k => k.indexOf("g:") === 0).forEach(k => {
    try { const g = JSON.parse(all[k]); if (g && g.id && Array.isArray(g.membres)) out.push(g); } catch (e) {}
  });
  return out.sort((a, b) => String(a.nom).localeCompare(String(b.nom)));
}
function listGroups() {
  const known = {}; storedAccounts().forEach(a => { known[a.login] = true; });
  return allGroups().map(g => ({ id: g.id, nom: g.nom, membres: g.membres.filter(l => known[l]), par: g.par || "", modifie: g.modifie || 0 }));
}
function saveGroup(p, me) {
  const nom = cleanName(p.nom);
  if (!nom) throw new Error("Donnez un nom au groupe.");
  const known = {}; storedAccounts().forEach(a => { known[a.login] = true; });
  let membres = p.membres;
  if (typeof membres === "string") membres = membres.split(",");
  membres = (Array.isArray(membres) ? membres : []).map(x => String(x).trim().toLowerCase()).filter((x, i, arr) => known[x] && arr.indexOf(x) === i).slice(0, 60);
  let id = String(p.id || "");
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const others = allGroups().filter(g => g.id !== id);
    if (others.some(g => String(g.nom).toLowerCase() === nom.toLowerCase())) throw new Error("Un groupe porte déjà ce nom.");
    let prev = null;
    if (id) {
      if (!GROUP_ID_RE.test(id)) throw new Error("Groupe invalide.");
      try { prev = JSON.parse(props().getProperty("g:" + id) || "null"); } catch (e) {}
      if (!prev) throw new Error("Groupe introuvable.");
    } else {
      if (others.length >= 100) throw new Error("Trop de groupes (100 au maximum).");
      id = Utilities.getUuid().replace(/-/g, "").slice(0, 10);
    }
    props().setProperty("g:" + id, JSON.stringify({ id: id, nom: nom, membres: membres, par: prev ? prev.par : (me ? me.login : ""), modifie: Date.now() }));
  } finally { lock.releaseLock(); }
  return { ok: true, id: id, groupes: listGroups() };
}
function deleteGroup(p) {
  const id = String(p.id || "");
  if (!GROUP_ID_RE.test(id)) throw new Error("Groupe invalide.");
  props().deleteProperty("g:" + id);
  return { ok: true, groupes: listGroups() };
}
function dropFromGroups(login) {             // compte supprimé : retiré de ses groupes
  allGroups().forEach(g => {
    if (g.membres.indexOf(login) < 0) return;
    g.membres = g.membres.filter(l => l !== login); g.modifie = Date.now();
    props().setProperty("g:" + g.id, JSON.stringify(g));
  });
}
/* Mes groupes, avec les favoris, l'agenda et les réservations de chaque membre.
   Dans une réservation, seuls les participants que je côtoie dans un de mes groupes me sont transmis ;
   pour les autres, je ne reçois que leur nombre (la réservation s'affiche alors sans leurs noms). */
function myGroups(p) {
  const se = sessionOf(p.jeton);
  if (!se) throw new Error("Connectez-vous pour voir vos groupes.");
  const accounts = {}; storedAccounts().forEach(a => { accounts[a.login] = a; });
  const mine = listGroups().filter(g => g.membres.indexOf(se.login) >= 0);
  const visible = {}; visible[se.login] = true;
  mine.forEach(g => g.membres.forEach(l => { visible[l] = true; }));
  const docs = {};
  /* parts : réservations faites par quelqu'un que je ne côtoie pas, auxquelles participe un membre de mes groupes.
     { membre: { date: { avec: [autres participants que je côtoie], autres: nombre de ceux que je ne côtoie pas } } }
     Le nom de la personne qui a réservé n'est pas transmis. */
  const parts = {};
  if (mine.length) {
    const sh = syncSheet(), last = sh.getLastRow();
    if (last >= 2) sh.getRange(2, 1, last - 1, 3).getValues().forEach(r => {
      const id = String(r[0]), who = id.slice(2);
      if (id.indexOf("u:") !== 0 || !accounts[who]) return;
      let d = null; try { d = JSON.parse(r[1]); } catch (e) {}
      if (!d) return;
      if (visible[who]) { docs[who] = { d: d, maj: +r[2] || 0 }; return; }
      if (!canReserve(accounts[who].role)) return;
      const src = cleanResa(d.resa);
      Object.keys(src).forEach(k => {
        const avec = src[k].avec.filter(x => accounts[x]);
        if (avec.indexOf(se.login) >= 0) return;
        avec.filter(x => visible[x]).forEach(l => {
          (parts[l] = parts[l] || {})[k] = { avec: avec.filter(x => visible[x] && x !== l), autres: avec.filter(x => !visible[x]).length };
        });
      });
    });
  }
  const member = l => {
    const a = accounts[l], doc = docs[l] || { d: {}, maj: 0 }, resa = {};
    const src = canReserve(a.role) ? cleanResa(doc.d.resa) : {};
    // « autres » : nombre de participants que je ne côtoie dans aucun groupe (leurs noms ne sont pas transmis)
    Object.keys(src).forEach(k => {
      const vis = src[k].avec.filter(x => visible[x]);
      resa[k] = { avec: vis, autres: src[k].avec.filter(x => accounts[x] && !visible[x]).length, t: src[k].t };
    });
    return { login: l, nom: nameOf(a), role: normRole(a.role), moi: l === se.login, shows: (doc.d.shows || []).map(String), dates: (doc.d.dates || []).map(String), resa: resa, part: parts[l] || {}, maj: doc.maj };
  };
  return { moi: { login: se.login, nom: se.nom, role: se.role }, groupes: mine.map(g => ({ id: g.id, nom: g.nom, membres: g.membres.map(member) })) };
}

/* Connexion : 5 essais ratés → compte bloqué 15 min */
function login(p) {
  const id = String(p.login || "").trim().toLowerCase();
  const cache = CacheService.getScriptCache(), failKey = "fail:" + id;
  const fails = parseInt(cache.get(failKey) || "0", 10);
  if (fails >= 5) throw new Error("Trop d'essais. Réessayez dans 15 minutes.");
  const a = accountFor(id);
  if (!a || pwHash(a.salt, p.motDePasse || "") !== a.hash) {
    cache.put(failKey, String(fails + 1), 900);
    Utilities.sleep(600);                                  // ralentit les essais automatiques
    throw new Error("Identifiant ou mot de passe incorrect.");
  }
  cache.remove(failKey);
  purgeSessions();
  const se = newSession(a, p.rester === "1" ? SESSION_JOURS : SESSION_HEURES / 24);
  return { ok: true, jeton: se.jeton, login: a.login, role: normRole(a.role), nom: nameOf(a), expire: se.expire };
}

/* Gestion des comptes (administrateur uniquement) */
const LOGIN_RE = /^[a-z0-9][a-z0-9._-]{1,39}$/;
function listAccounts() {
  const all = props().getProperties(), now = Date.now(), open = {};
  Object.keys(all).filter(k => k.indexOf("s:") === 0).forEach(k => { try { const v = JSON.parse(all[k]); if (v.e > now) open[v.l] = (open[v.l] || 0) + 1; } catch (e) {} });
  const rank = { admin: 0, collaborateur: 1, ami: 2 };
  return storedAccounts().map(a => ({ login: a.login, role: normRole(a.role), nom: a.nom || "", modifie: a.modifie || 0, sessions: open[a.login] || 0 }))
    .sort((x, y) => (rank[x.role] - rank[y.role]) || x.login.localeCompare(y.login));
}
function saveAccount(p, me) {
  const login = String(p.login || "").trim().toLowerCase();
  const role = normRole(p.role);
  const pw = String(p.motDePasse || "");
  const list = storedAccounts();
  const i = list.findIndex(a => a.login === login);
  if (p.nouveau === "1") {
    if (!LOGIN_RE.test(login)) throw new Error("Identifiant invalide : 2 à 40 caractères, lettres minuscules, chiffres, point, tiret ou soulignement.");
    if (i >= 0) throw new Error("Ce compte existe déjà.");
    if (pw.length < 8) throw new Error("Le mot de passe doit faire au moins 8 caractères.");
    const salt = newSalt();
    list.push({ login: login, role: role, nom: cleanName(p.nom), salt: salt, hash: pwHash(salt, pw), modifie: Date.now() });
  } else {
    if (i < 0) throw new Error("Compte introuvable.");
    if (list[i].role === "admin" && role !== "admin" && list.filter(a => a.role === "admin").length === 1)
      throw new Error("Impossible : c'est le dernier compte administrateur.");
    if (pw && pw.length < 8) throw new Error("Le mot de passe doit faire au moins 8 caractères.");
    list[i].role = role;
    if (p.nom != null) list[i].nom = cleanName(p.nom);
    if (pw) { list[i].salt = newSalt(); list[i].hash = pwHash(list[i].salt, pw); }
    list[i].modifie = Date.now();
  }
  saveAccounts(list);
  const out = { ok: true, comptes: listAccounts() };
  // l'administrateur a modifié son propre compte : ses autres sessions tombent, celle-ci est renouvelée
  if (me && me.login === login) { const a = accountFor(login); Object.assign(out, newSession(a, SESSION_JOURS), { role: a.role }); }
  return out;
}
function deleteAccount(p, me) {
  const login = String(p.login || "").trim().toLowerCase();
  const list = storedAccounts();
  const a = list.filter(x => x.login === login)[0];
  if (!a) throw new Error("Compte introuvable.");
  if (a.role === "admin" && list.filter(x => x.role === "admin").length === 1) throw new Error("Impossible : c'est le dernier compte administrateur.");
  if (me && me.login === login) throw new Error("Vous ne pouvez pas supprimer le compte avec lequel vous êtes connecté.");
  saveAccounts(list.filter(x => x.login !== login));        // ses sessions deviennent invalides (compte introuvable)
  dropFromGroups(login);
  return { ok: true, comptes: listAccounts() };
}

/* Chacun peut changer le nom sous lequel ses groupes le voient */
function setMyName(p) {
  const se = sessionOf(p.jeton);
  if (!se) throw new Error("Connectez-vous pour changer votre nom.");
  const list = storedAccounts(), i = list.findIndex(a => a.login === se.login);
  list[i].nom = cleanName(p.nom);
  saveAccounts(list);
  return { ok: true, nom: nameOf(list[i]) };
}

/* Chacun peut changer son propre mot de passe, en donnant l'actuel (l'administrateur garde la main sur tous les comptes).
   Les autres sessions du compte tombent ; celle-ci est renouvelée pour la durée qui lui restait. */
function setMyPassword(p) {
  const token = String(p.jeton || ""), se = sessionOf(token);
  if (!se) throw new Error("Connectez-vous pour changer votre mot de passe.");
  const cache = CacheService.getScriptCache(), failKey = "fail:" + se.login;
  const fails = parseInt(cache.get(failKey) || "0", 10);
  if (fails >= 5) throw new Error("Trop d'essais. Réessayez dans 15 minutes.");
  const list = storedAccounts(), i = list.findIndex(a => a.login === se.login);
  const old = String(p.ancien || ""), pw = String(p.motDePasse || "");
  if (pwHash(list[i].salt, old) !== list[i].hash) {
    cache.put(failKey, String(fails + 1), 900);
    Utilities.sleep(600);
    throw new Error("Mot de passe actuel incorrect.");
  }
  cache.remove(failKey);
  if (pw.length < 8) throw new Error("Le nouveau mot de passe doit faire au moins 8 caractères.");
  if (pw === old) throw new Error("Le nouveau mot de passe doit être différent de l'actuel.");
  let exp = 0; try { exp = JSON.parse(props().getProperty("s:" + token) || "{}").e || 0; } catch (e) {}
  list[i].salt = newSalt(); list[i].hash = pwHash(list[i].salt, pw); list[i].modifie = Date.now();
  saveAccounts(list);
  try { props().deleteProperty("s:" + token); } catch (e) {}
  const s = newSession(list[i], Math.max(exp - Date.now(), 3600000) / 86400000);
  return { ok: true, jeton: s.jeton, expire: s.expire };
}

function purgeSessions() {
  try {
    const all = props().getProperties(), now = Date.now();
    Object.keys(all).filter(k => k.indexOf("s:") === 0).forEach(k => {
      let v = null; try { v = JSON.parse(all[k]); } catch (e) {}
      if (!v || v.e < now) props().deleteProperty(k);
    });
  } catch (e) {}
}

/* Hors administrateur, les noms, prénoms et e-mails ne quittent pas le serveur : chaque cellule
   remplie qui n'est ni une date, ni un en-tête, ni un nombre est remplacée par « • » (la ligne reste
   « occupée », ce qui suffit pour compter les places et trouver la première ligne libre). */
function sanitizeRows(rows) {
  return (rows || []).map((row, r) => row.map((v, c) => {
    v = String(v == null ? "" : v);
    if (!v.trim() || r < 2) return v;
    if (r < 5 && c === 0 && /^\s*(inscriptions?|invitations?)\b/i.test(v)) return v;            // titre « Inscriptions - SPECTACLE - Salle » placé plus bas
    if (/^\s*(?:[a-zéèûô.]+\s+)?\d{1,2}\s*\/\s*\d{1,2}/i.test(v)) return v;                 // date
    if (/^\s*(nom|pr[ée]nom|nb|nombre|mail|e-mail|t[ée]l|reste|complet|merci|places?)\b/i.test(v)) return v;  // en-têtes
    if (/^\s*-?\d+([.,]\d+)?\s*$/.test(v)) return v;                                           // nombres
    return "•";
  }));
}

/* Aiguillage commun : appels par adresse (/exec?action=…) et appels de la page hébergée (api) */
function route(p) {
  if (p.action === "login") return login(p);
  if (p.action === "syncGet") return syncGet(p);
  if (p.action === "syncPut") return syncPut(p);
  if (p.action === "groupes") return myGroups(p);
  if (p.action === "setName") return setMyName(p);
  if (p.action === "setPassword") return setMyPassword(p);
  if (p.action === "logout") { try { if (/^[\w-]{20,80}$/.test(String(p.jeton || ""))) props().deleteProperty("s:" + p.jeton); } catch (e) {} return { ok: true }; }
  const role = roleOf(p);
  if (p.action === "diag" && role !== "admin") throw new Error("Réservé à l'administrateur");
  if (p.action === "whoami") { const se = sessionOf(p.jeton); return { role: role, login: se ? se.login : "", nom: se ? se.nom : "" }; }
  if (["listGroups", "saveGroup", "deleteGroup"].indexOf(p.action) >= 0) {
    if (role !== "admin") throw new Error("Réservé à l'administrateur");
    if (p.action === "listGroups") return { groupes: listGroups() };
    if (p.action === "saveGroup") return saveGroup(p, sessionOf(p.jeton));
    return deleteGroup(p);
  }
  if (["listAccounts", "saveAccount", "deleteAccount"].indexOf(p.action) >= 0) {
    if (role !== "admin") throw new Error("Réservé à l'administrateur");
    const me = sessionOf(p.jeton);
    if (p.action === "listAccounts") return { comptes: listAccounts() };
    if (p.action === "saveAccount") return saveAccount(p, me);
    return deleteAccount(p, me);
  }
  // réglages partagés (copyright) : enregistrés dans les propriétés du script, modifiables par l'administrateur seul
  if (p.action === "setSettings") {
    if (role !== "admin") throw new Error("Réservé à l'administrateur");
    PropertiesService.getScriptProperties().setProperty("copyright", String(p.copyright || "").slice(0, 200));
    return { ok: true };
  }
  if (p.action === "br") {
    const names = String(p.names || "").split("|").map(s => s.trim()).slice(0, 20);
    const venues = String(p.venues || "").split("|").map(s => s.trim());
    const hints = String(p.titles || "").split("|").map(s => s.trim());
    return brBatch(names, venues, p.nocache === "1", 0, hints);
  }
  if (p.action === "ping") return { ok: true, version: SCRIPT_VERSION, time: new Date().toISOString() };
  if (p.action === "diag") {
    TRACE = [];
    const t0 = Date.now();
    const r = brBatch([String(p.name || "")], [String(p.venue || "")], true, 0, [String(p.title || "")]).list[0];
    const out = { version: SCRIPT_VERSION, ms: Date.now() - t0, result: r, requests: TRACE };
    TRACE = null;
    return out;
  }
  const data = readSheet(parseInt(p.maxTabs, 10) || 0);
  if (role !== "admin") data.tabs.forEach(t => { t.rows = sanitizeRows(t.rows); });
  data.role = role;
  if (role === "admin" || role === "collaborateur") data.fichier = SHEET_ID;   // sert à ouvrir le fichier pour réserver
  data.copyright = PropertiesService.getScriptProperties().getProperty("copyright") || "";
  return data;
}

/* Appelée par la page hébergée via google.script.run */
function api(p) {
  if (!isAllowed()) throw new Error("Accès refusé");
  return route(p || {});
}

function doPost(e) {
  let p = {};
  try { p = JSON.parse((e && e.postData && e.postData.contents) || "{}"); } catch (err) {}
  let out;
  try { if (!isAllowed()) throw new Error("Accès refusé"); out = route(p); }
  catch (err) { out = { error: String(err && err.message || err) }; }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  const p = (e && e.parameter) || {};
  // Sans « action » : simple message (ce script n'est pas l'application, seulement son service de données)
  if (!p.action) {
    return HtmlService.createHtmlOutput('<div style="font:16px/1.5 system-ui,sans-serif;max-width:560px;margin:15vh auto;padding:0 20px;text-align:center">' +
      '<h1 style="font-size:20px">Service de données</h1><p>Ce lien est le service de données des Invitations spectacles. ' +
      (APP_URL ? 'Ouvrez l\u2019application : <a href="' + APP_URL + '" target="_top">' + APP_URL + '</a>' : 'Ouvrez l\u2019application web.') + '</p></div>').setTitle("Service de données");
  }
  let out;
  try {
    if (!isAllowed()) throw new Error("Accès refusé");
    out = route(p);
  } catch (err) {
    out = { error: String(err && err.message || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

/* ---------------- Lecture du fichier ---------------- */
function readSheet(maxTabs) {
  const t0 = Date.now();
  try { const r = readSheetFast(maxTabs); log("Fichier lu en " + Math.round((Date.now() - t0) / 1000) + " s (" + r.tabs.length + " onglets)"); return r; }
  catch (e) { log("Lecture rapide indisponible (" + String(e.message).slice(0, 120) + "). Lecture onglet par onglet, plus lente. Pour l'accélérer : Services › + › Google Sheets API › Ajouter."); }
  const ss = SpreadsheetApp.openById(SHEET_ID);
  let sheets = ss.getSheets().filter(s => !s.isSheetHidden());
  if (maxTabs > 0) sheets = sheets.slice(0, maxTabs);
  const out = {
    title: ss.getName(),
    tabs: sheets.map((s, i) => {
      const values = s.getDataRange().getDisplayValues().slice(0, 220).map(r => r.slice(0, 26));
      return { name: s.getName(), gid: s.getSheetId(), index: i, rows: values };
    })
  };
  log("Fichier lu en " + Math.round((Date.now() - t0) / 1000) + " s (" + out.tabs.length + " onglets)");
  return out;
}
// Texte invisible : sa couleur est (presque) celle du fond. Fond absent = blanc ; composante absente = 0.
function invisibleText(fg, bg) {
  fg = fg || {}; bg = bg || { red: 1, green: 1, blue: 1 };
  const d = Math.abs((fg.red || 0) - (bg.red || 0)) + Math.abs((fg.green || 0) - (bg.green || 0)) + Math.abs((fg.blue || 0) - (bg.blue || 0));
  return d < 0.15;
}
// Lecture rapide : tout le fichier en quelques appels, via le service avancé « Google Sheets API »
// (éditeur › Services › + › Google Sheets API › Ajouter). Sans ce service : lecture onglet par onglet.
function readSheetFast(maxTabs) {
  if (typeof Sheets === "undefined") throw new Error("service « Google Sheets API » non ajouté au projet");
  const meta = Sheets.Spreadsheets.get(SHEET_ID, { fields: "properties.title,sheets.properties(sheetId,title,index,hidden)" });
  let tabs = (meta.sheets || []).map(x => x.properties).filter(p => !p.hidden).sort((a, b) => a.index - b.index);
  if (maxTabs > 0) tabs = tabs.slice(0, maxTabs);
  const values = [];
  for (let i = 0; i < tabs.length; i += 100) {
    const ranges = tabs.slice(i, i + 100).map(t => "'" + t.title.replace(/'/g, "''") + "'!A1:Z220");
    const r = Sheets.Spreadsheets.Values.batchGet(SHEET_ID, { ranges: ranges, valueRenderOption: "FORMATTED_VALUE" });
    (r.valueRanges || []).forEach(v => values.push(v.values || []));
  }
  // lignes et colonnes masquées (par l'utilisateur ou par un filtre) : leurs cellules sont ignorées
  try {
    const hid = Sheets.Spreadsheets.get(SHEET_ID, {
      ranges: tabs.map(t => "'" + t.title.replace(/'/g, "''") + "'!A1:Z220"),
      fields: "sheets(properties(title),data(startRow,startColumn,rowMetadata(hiddenByUser,hiddenByFilter),columnMetadata(hiddenByUser,hiddenByFilter)))"
    });
    (hid.sheets || []).forEach(sh => {
      const k = tabs.findIndex(t => t.title === sh.properties.title);
      const rows = values[k]; const d = (sh.data || [])[0];
      if (k < 0 || !rows || !d) return;
      const hr = (d.rowMetadata || []).map(m => !!(m.hiddenByUser || m.hiddenByFilter));
      const hc = (d.columnMetadata || []).map(m => !!(m.hiddenByUser || m.hiddenByFilter));
      let blanked = 0;
      rows.forEach((row, r) => row.forEach((v, c) => { if ((hr[r] || hc[c]) && v !== "") { row[c] = ""; blanked++; } }));
      if (blanked) log("Onglet « " + sh.properties.title + " » : " + blanked + " cellule(s) masquée(s) ignorée(s).");
    });
  } catch (e) { log("Lignes masquées non vérifiées : " + e.message); }
  // cellules de date écrites en blanc ou barrées (anciens tableaux rendus invisibles) : ignorées
  try {
    const DATE_RE = /^\s*(?:[a-zéèûô.]+\s+)?\d{1,2}\s*\/\s*\d{1,2}/i, cells = [];
    const colName = c => { let s = ""; c++; while (c > 0) { const m = (c - 1) % 26; s = String.fromCharCode(65 + m) + s; c = Math.floor((c - 1) / 26); } return s; };
    values.forEach((rows, k) => (rows || []).forEach((row, r) => row.forEach((v, c) => { if (v && String(v).length <= 40 && DATE_RE.test(v)) cells.push({ k: k, r: r, c: c }); })));
    for (let i = 0; i < cells.length; i += 250) {
      const part = cells.slice(i, i + 250);
      const fr = Sheets.Spreadsheets.get(SHEET_ID, {
        ranges: part.map(x => "'" + tabs[x.k].title.replace(/'/g, "''") + "'!" + colName(x.c) + (x.r + 1)),
        fields: "sheets(properties(title),data(startRow,startColumn,rowData(values(effectiveFormat(backgroundColor,textFormat(strikethrough,foregroundColor))))))"
      });
      let hiddenDates = 0;
      (fr.sheets || []).forEach(sh => {
        const k = tabs.findIndex(t => t.title === sh.properties.title);
        (sh.data || []).forEach(d => {
          const cell = (((d.rowData || [])[0] || {}).values || [])[0];
          const ef = cell && cell.effectiveFormat || {};
          const tf = ef.textFormat || {};
          if ((invisibleText(tf.foregroundColor, ef.backgroundColor) || tf.strikethrough) && values[k] && values[k][d.startRow || 0]) { values[k][d.startRow || 0][d.startColumn || 0] = ""; hiddenDates++; }
        });
      });
      if (hiddenDates) log(hiddenDates + " date(s) invisible(s) (texte de la couleur du fond) ou barrée(s) ignorée(s).");
    }
  } catch (e) { log("Apparence des dates non vérifiée : " + e.message); }
  return { title: meta.properties && meta.properties.title, tabs: tabs.map((t, i) => ({ name: t.title, gid: t.sheetId, index: i, rows: values[i] || [] })) };
}

/* ---------------- Recherche BilletRéduc ---------------- */
function norm(s) { return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase().replace(/[^A-Z0-9]+/g, " ").trim(); }
function toks(s) { return norm(s).split(" ").filter(x => x && STOP.indexOf(x) < 0); }
function slugify(s) { return String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/&/g, " et ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""); }
function decode(s) {
  return String(s || "").replace(/&amp;/g, "&").replace(/&#39;|&#x27;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (m, n) => String.fromCharCode(+n)).replace(/\s+/g, " ").trim();
}
function near(a, b) {
  if (a === b) return true;
  if (a.length < 5 || Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, diff = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++diff > 1) return false;
    if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
  }
  return diff + (a.length - i) + (b.length - j) <= 1;
}
function matchScore(name, cand) {
  const A = toks(name), B = toks(cand);
  if (!A.length || !B.length) return 0;
  let hit = 0; A.forEach(x => { if (B.indexOf(x) >= 0 || B.some(y => near(x, y))) hit++; });
  if (hit < A.length) return (A.length >= 3 && hit / A.length >= 0.75) ? hit / A.length : 0;
  const union = {}; A.concat(B).forEach(x => union[x] = 1);
  return 1 + hit / Object.keys(union).length;
}
/* Salles : deux noms désignent la même salle quand les mots significatifs du plus court sont tous dans l'autre
   (« Européen » = « L'Européen », « Scène Montparnasse (ex Grand Point Virgule) » = « La Scène Montparnasse »).
   Un nom fait seulement de mots passe-partout (« Comédie de Paris ») doit correspondre mot pour mot. */
const VENUE_STOP = ["LE", "LA", "LES", "L", "DE", "DU", "DES", "D", "EX", "THEATRE", "PARIS", "SALLE", "A", "AU", "ET"];
function venueToks(s) { return norm(s).split(" ").filter(x => x && VENUE_STOP.indexOf(x) < 0); }
function sameVenue(a, b) {
  const bare = s => norm(s).replace(/^(LE|LA|LES|L) /, "");
  if (bare(a) && bare(a) === bare(b)) return true;
  const A = venueToks(a), B = venueToks(b);
  if (!A.length || !B.length) return false;
  const s = A.length <= B.length ? A : B, l = s === A ? B : A;
  if (!s.every(x => l.indexOf(x) >= 0 || l.some(y => near(x, y)))) return false;
  return s.length === l.length || s.some(x => GENERIC_VENUE.indexOf(x) < 0);
}
function searchUrls(name, hint) {
  const slug = slugify(name);
  const q = encodeURIComponent("site:billetreduc.com " + name);
  const q2 = encodeURIComponent("billetreduc " + name);
  const words = s => String(s).replace(/[^\p{L}\p{N}'’]+/gu, " ").replace(/\s+/g, " ").trim();   // la recherche BilletRéduc bute sur la ponctuation
  const urls = [
    BR + "/search?searchString=" + encodeURIComponent(words(name)),  // recherche BilletRéduc
    BR + "/artiste/" + slug,                                  // page artiste
    "https://www.bing.com/search?q=" + q + "&setlang=fr&cc=FR",
    "https://lite.duckduckgo.com/lite/?q=" + q,
    "https://www.mojeek.com/search?q=" + q2
  ];
  // onglet « ARTISTE - SPECTACLE » : la page de l'artiste (ses deux premiers mots) liste toutes ses fiches
  const w = words(name).split(" ");
  if (w.length > 2) urls.splice(2, 0, BR + "/artiste/" + slugify(w.slice(0, 2).join(" ")));
  // titre complet lu dans le fichier (« MARC ROUGE "REVIENT SUR SITE" ») : seconde recherche, plus précise
  if (hint && norm(hint) !== norm(name)) urls.splice(1, 0, BR + "/search?searchString=" + encodeURIComponent(words(hint)));
  return urls;
}
function candidates(html) {
  // page de recherche BilletRéduc : seuls les résultats comptent, pas les liens du menu
  const sp = html.indexOf('id="search-page"');
  if (sp > 0) html = html.slice(sp);
  html = html.replace(/%2F/gi, "/").replace(/%3A/gi, ":").replace(/%2D/gi, "-").replace(/\\u002f/gi, "/");
  const out = [], seen = {};
  const re = /\/spectacle\/([a-z0-9-]+?)-(\d{4,7})(?=["'#?\/&\s<])/g;
  let m;
  while ((m = re.exec(html))) {
    if (seen[m[2]]) continue;
    seen[m[2]] = 1;
    out.push({ id: m[2], slug: m[1], url: BR + "/spectacle/" + m[1] + "-" + m[2], order: out.length });
  }
  const re2 = /href="[^"]*?\/(\d{4,7})\/evt\.htm"[^>]*>([^<]{3,140})</g;
  while ((m = re2.exec(html))) {
    if (seen[m[1]]) continue;
    seen[m[1]] = 1;
    out.push({ id: m[1], slug: slugify(decode(m[2]).split(" - ")[0]), url: BR + "/" + m[1] + "/evt.htm", order: out.length });
  }
  const re3 = /\/spectacle\/[a-z0-9-]+?-(\d{4,7})"[^>]*>\s*<img[^>]*alt="Affiche de ([^"]+)"/g;
  while ((m = re3.exec(html))) out.forEach(c => { if (c.id === m[1]) c.alt = decode(m[2]); });
  // cartes de la recherche : le titre exact figure sur l'image, avant le lien
  const re4 = /id="event_(\d{4,7})"[\s\S]{0,1500}?alt="Affiche de ([^"]+)"/g;
  while ((m = re4.exec(html))) out.forEach(c => { if (c.id === m[1] && !c.alt) c.alt = decode(m[2]); });
  return out;
}
const VOCAB = ["One man show","One woman show","Stand up","Seul en scène","Duo d'humoristes","Plateau d'humoristes","Comedy club","Improvisation","Imitation","Sketch","Humour",
  "Comédie musicale","Spectacle musical","Théâtre musical","Cabaret","Revue","Comédie pop'","Comédie contemporaine","Comédie classique","Comédie",
  "Théâtre contemporain","Théâtre classique","Grand auteur classique","Théâtre immersif","Théâtre","Drame","Tragédie","Romance","Fantastique","Historique","Biopic","Thriller","Policier","Engagé","Lecture",
  "Famille","Familial","Enfants","Ados","Jeune public","Concert","Chanson française","Musique classique","Pop","Rock","Jazz","Rap","Hip-hop","Danse","Ballet","Cirque","Magie","Mentalisme","Hypnose","Opéra","Opérette","Marionnette","Mime","Immersif","Divertissement"];
function extractTags(html, venue, title) {
  // zone d’en-tête de la fiche : du titre jusqu’au prix / bouton Réserver
  const h1 = html.search(/<h1[\s>]/i);
  let zone = h1 >= 0 ? html.slice(h1, h1 + 6000) : "";
  const stop = zone.search(/À partir de|A partir de|Réserver|Favoris/);
  if (stop > 0) zone = zone.slice(0, stop);
  let text = " " + decode(zone.replace(/<[^>]+>/g, " ")) + " ";
  [venue, title].forEach(x => { if (x) text = text.split(x).join(" "); });
  // mots-clés de la page, sans le titre, la salle, la ville ni les artistes
  const kw = meta(html, "keywords").split(",").map(k => k.trim()).filter(Boolean);
  const kwText = kw.slice(1).filter(k => !/sorties|r[ée]ductions|paris|billet/i.test(k) && (!venue || norm(k) !== norm(venue))).join(" , ");
  const found = [];
  [text, " " + kwText + " "].forEach(src => {
    let t = src;
    VOCAB.forEach(v => {
      const re = new RegExp("(^|[\\s,.;:•|])" + v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?=[\\s,.;:•|]|$)", "i");
      const m = t.match(re);
      if (m) { found.push({ v: v, i: m.index + (src === text ? 0 : 100000) }); t = t.replace(re, (all, pre) => pre + " ".repeat(all.length - pre.length)); }
    });
  });
  return found.sort((a, b) => a.i - b.i).map(f => f.v).filter((v, i, arr) => arr.indexOf(v) === i).slice(0, 8);
}
/* Vidéo d'une page : YouTube (lien, intégration, miniature, données JSON), Vimeo, Dailymotion */
function extractVideo(html) {
  const h = String(html || "").replace(/\\\//g, "/").replace(/\\u002[fF]/g, "/").replace(/&amp;/g, "&");
  const yt = [
    /youtube(?:-nocookie)?\.com\/(?:embed\/|watch\?(?:[^"'\s]*?&)?v=|v\/|shorts\/|live\/)([\w-]{11})/,
    /youtu\.be\/([\w-]{11})/,
    /(?:img\.youtube\.com|i\.ytimg\.com|i[0-9]\.ytimg\.com)\/vi(?:_webp)?\/([\w-]{11})\//,
    /["']videoId["']\s*:\s*["']([\w-]{11})["']/,
    /data-(?:video-?id|youtube-?id|yt-?id|ytid|embed-?id)\s*=\s*["']([\w-]{11})["']/i,
    /<lite-youtube[^>]+videoid\s*=\s*["']([\w-]{11})["']/i
  ];
  for (let i = 0; i < yt.length; i++) { const m = h.match(yt[i]); if (m && !/^(videoseries|embed)$/.test(m[1])) return m[1]; }
  let m = h.match(/player\.vimeo\.com\/video\/(\d{6,12})/) || h.match(/vimeo\.com\/(\d{6,12})(?=["'\/?\s])/);
  if (m) return "https://player.vimeo.com/video/" + m[1];
  m = h.match(/dailymotion\.com\/(?:embed\/)?video\/([a-z0-9]{6,9})/i) || h.match(/dai\.ly\/([a-z0-9]{6,9})/i);
  if (m) return "https://www.dailymotion.com/embed/video/" + m[1];
  return "";
}
/* Recherche d'une bande-annonce : YouTube, puis liens YouTube trouvés par Bing et DuckDuckGo */
function videoTitleScore(name, title) {
  const A = toks(name), B = toks(title);
  if (!A.length || !B.length) return 0;
  let hit = 0; A.forEach(x => { if (B.indexOf(x) >= 0 || B.some(y => near(x, y))) hit++; });
  const ratio = hit / A.length;
  // tous les mots, ou au moins 60 % (ex. « Sandra Colombo – extrait » pour « Sandra Colombo : Que faire des cons ? »)
  if (ratio < 0.6 && !(A.length >= 2 && B.indexOf(A[0]) >= 0 && B.indexOf(A[1]) >= 0)) return 0;
  let sc = ratio;
  if (/bande|teaser|trailer|extrait|spectacle|th[ée][aâ]tre|sc[eè]ne|one (wo)?man|humour|live/i.test(title)) sc += 0.5;
  return sc;
}
function youtubeCandidates(html) {
  const out = [], seen = {};
  // résultats YouTube : un bloc "videoRenderer" par vidéo
  html.split('"videoRenderer":{').slice(1).forEach(chunk => {
    const id = (chunk.match(/^"videoId":"([\w-]{11})"/) || chunk.match(/"videoId":"([\w-]{11})"/) || [])[1];
    const t = chunk.match(/"title":\{"runs":\[\{"text":"((?:[^"\\]|\\.)*)"/) || chunk.match(/"title":\{"simpleText":"((?:[^"\\]|\\.)*)"/);
    if (!id || seen[id]) return;
    let title = t ? t[1] : "";
    try { title = JSON.parse('"' + title + '"'); } catch (e) {}
    seen[id] = 1; out.push({ id: id, title: title });
  });
  // pages de résultats Bing / DuckDuckGo : liens youtube.com/watch avec leur texte
  const re = /<a[^>]+href="[^"]*?(?:youtube\.com(?:%2F|\/)watch(?:%3F|\?)v(?:%3D|=)|youtu\.be(?:%2F|\/))([\w-]{11})[^"]*"[^>]*>([\s\S]{0,400}?)<\/a>/gi;
  let m;
  while ((m = re.exec(html))) {
    if (seen[m[1]]) continue;
    seen[m[1]] = 1; out.push({ id: m[1], title: decode(m[2].replace(/<[^>]+>/g, " ")) });
  }
  return out;
}
function videoSearch(items) {
  if (!items.length) return [];
  const reqs = [], own = [];
  // mots du titre complet du fichier absents du nom de l'onglet (« BLANCA LI » pour l'onglet « CASSE-NOISETTE ») :
  // ils précisent la recherche et départagent les vidéos de spectacles homonymes
  const extra = items.map(t => { const A = toks(t.n); return toks(t.h || "").filter(x => A.indexOf(x) < 0 && !A.some(y => near(x, y))); });
  items.forEach((t, k) => {
    const q = t.n + (extra[k].length ? " " + extra[k].join(" ") : "") + " spectacle";
    ["https://www.youtube.com/results?hl=fr&gl=FR&search_query=" + encodeURIComponent(q),
     "https://www.bing.com/search?setlang=fr&cc=FR&q=" + encodeURIComponent("site:youtube.com " + t.n),
     "https://lite.duckduckgo.com/lite/?q=" + encodeURIComponent("site:youtube.com " + t.n)].forEach(u => { reqs.push(fetchOpts(u)); own.push(k); });
  });
  const rs = fetchTiered(reqs);
  const best = items.map(() => ({ id: "", score: 0 }));
  rs.forEach((r, j) => {
    if (r.getResponseCode() !== 200) return;
    const k = own[j];
    youtubeCandidates(r.getContentText()).slice(0, 12).forEach(c => {
      let sc = videoTitleScore(items[k].n, c.title);
      if (sc > 0 && extra[k].length) {
        const B = toks(c.title), part = extra[k].filter(x => B.indexOf(x) >= 0).length / extra[k].length;
        if (!items[k].sure && part < 0.5) sc = 0;          // sans fiche, la vidéo doit citer le titre complet du fichier
        else sc += 0.5 * part;
      }
      if (sc > best[k].score) best[k] = { id: c.id, score: sc };
    });
  });
  return best.map(b => b.id);
}
/* Dernier recours pour l'affiche : recherche d'images Bing, titre vérifié */
function imageSearch(items) {
  if (!items.length) return [];
  const rs = fetchAllT(items.map(t => fetchOpts("https://www.bing.com/images/search?form=HDRSC2&first=1&q=" +
    encodeURIComponent(t.n + " " + (t.v || "") + " affiche spectacle"))));
  const cands = rs.map((r, k) => {
    if (r.getResponseCode() !== 200) return [];
    const html = r.getContentText().replace(/&quot;/g, '"'), re = /"murl":"(https?:[^"]+)"[\s\S]{0,600}?"t":"([^"]*)"/g, out = [];
    // salle connue : l'image doit la citer (titre ou adresse), sinon c'est peut-être l'affiche d'une autre salle ou d'un homonyme
    const vt = venueToks(items[k].v || "").filter(x => x.length >= 4 && GENERIC_VENUE.indexOf(x) < 0);
    let m;
    while ((m = re.exec(html)) && out.length < 6) {
      const title = decode(m[2]);
      if (matchScore(items[k].n, title) < 1 || /logo|favicon/i.test(m[1]) || NOT_POSTER.test(hostOf(m[1]))) continue;
      const where = norm(title + " " + m[1]);
      if (items[k].v && !(vt.length ? vt.every(x => where.indexOf(x) >= 0) : where.indexOf(norm(items[k].v)) >= 0)) continue;
      out.push({ poster: m[1], title: title });
    }
    return out;
  });
  const flat = [];
  cands.forEach((arr, k) => arr.slice(0, 3).forEach(c => flat.push([k, c])));
  const ok = validImages(flat.map(f => f[1].poster));
  const best = items.map(() => null);
  flat.forEach((f, j) => { if (ok[j] && !best[f[0]]) best[f[0]] = { poster: f[1].poster, sourceName: "Recherche d'images", url: f[1].poster, title: f[1].title }; });
  return best;
}
function meta(html, name) {
  const re = new RegExp('<meta[^>]+(?:property|name)="' + name + '"[^>]+content="([^"]*)"', "i");
  const re2 = new RegExp('<meta[^>]+content="([^"]*)"[^>]+(?:property|name)="' + name + '"', "i");
  const m = html.match(re) || html.match(re2);
  return m ? decode(m[1]) : "";
}
function parseEvent(html) {
  const info = {};
  info.poster = meta(html, "og:image");
  info.keywords = meta(html, "keywords");
  const ogt = meta(html, "og:title");
  if (ogt) info.title = ogt.split(" : ")[0];
  const h2s = [], re = /<h2[^>]*>([\s\S]{20,400}?)<\/h2>/g;
  let m;
  while ((m = re.exec(html))) h2s.push(decode(m[1].replace(/<[^>]+>/g, "")));
  // Accroche : le sous-titre de la présentation ; s'il s'arrête au milieu d'une phrase, la première ligne du texte la termine
  const dt = html.match(/<h2[^>]*id="event-description-title"[^>]*>([\s\S]*?)<\/h2>/);
  let desc = dt ? decode(dt[1].replace(/<[^>]+>/g, " ")) : "";
  if (desc && !/[.!?…»"”]$/.test(desc)) {
    const tx = html.match(/id="event-description-text"[^>]*>\s*<div>([\s\S]*?)<\/div>/);
    const next = tx ? decode(tx[1].replace(/<[^>]+>/g, " ")) : "";
    if (next && next.length < 220) desc += " " + next;
  }
  if (!desc) desc = h2s.find(t => t.length > 25 && t.length < 260 && !/avis|distribution|photos|vid[ée]o|classement|lieu|s[ée]ances|propos|pourquoi|spectacles dans|tu pourrais/i.test(t)) || "";
  if (!desc) { const og = meta(html, "og:description").replace(/\s*Tarifs, infos et réservation en ligne\.?$/i, ""); if (!/R[ée]serve avec Billet/i.test(og)) desc = og; }   // pas la phrase publicitaire
  info.description = desc;
  const et = html.match(/class="event-title[^"]*"[^>]*>([^<]+)</);
  if (et && decode(et[1])) info.title = decode(et[1]).split(/\s+\|\s+/)[0];   // « Titre | dans le cadre de… »
  const v = html.match(/href="#event-venue"[^>]*>([^<]+)</);
  info.venue = v ? decode(v[1]) : "";
  const ad = html.match(/class="event-venue-address"[^>]*>([^<]+)</);
  info.address = ad ? decode(ad[1]) : "";
  // durée et âge : seulement les champs prévus pour cela (un « 19h30 » pris au hasard dans la page est un horaire)
  const du = html.match(/class="event-rating-duration"[^>]*>([^<]+)</);
  info.duration = du ? decode(du[1]) : "";
  const ag = html.match(/class="event-description-age"[^>]*>([^<]+)</);
  info.age = ag ? decode(ag[1]).replace(/^pour\s+/i, "").replace(/^./, c => c.toUpperCase()) : "";
  info.video = extractVideo(html);
  const arts = [], ra = /href="[^"]*\/artiste\/[^"]+"[^>]*>([^<]{2,40})</g;
  while ((m = ra.exec(html))) { const a = decode(m[1]); if (arts.indexOf(a) < 0 && !/tous les artistes|alexis michalik|alil vardar|moli[èe]re/i.test(a)) arts.push(a); }
  info.artists = arts.slice(0, 10);
  // Distribution détaillée de la fiche : artistes, auteurs et metteurs en scène y sont séparés
  const roles = {}, ri = /class="event-artists-list-title"[^>]*>([^<]+)<\/span>\s*<div class="event-artists-list-content">([\s\S]*?)<\/div>/g;
  while ((m = ri.exec(html))) {
    const label = norm(m[1]), names = [], rn = />([^<]{2,60})<\/a>/g;
    let x;
    while ((x = rn.exec(m[2]))) { const a = decode(x[1]); if (a && names.indexOf(a) < 0) names.push(a); }
    const key = /^ARTISTE/.test(label) ? "artists" : /^AUTEUR/.test(label) ? "authors" : /^METTEUR/.test(label) ? "directors" : "";
    if (key && names.length) roles[key] = (roles[key] || []).concat(names);
  }
  if (roles.artists || roles.authors || roles.directors) {
    info.artists = (roles.artists || []).slice(0, 12);
    info.authors = (roles.authors || []).slice(0, 6);
    info.director = (roles.directors || []).slice(0, 4).join(", ");
  }
  info.tags = extractTags(html, info.venue, info.title);
  const pl = html.match(/href="((?:https:\/\/www\.billetreduc\.com)?\/spectacle\/[a-z0-9-]+-\d{4,7})"[^>]*>\s*Paris\s*</);
  info.parisUrl = pl ? (pl[1].indexOf("http") === 0 ? pl[1] : BR + pl[1]) : "";
  info.paris = /\b75\d{3}\s+Paris\b/i.test(info.address || html);
  return info;
}
function fetchOpts(url) {
  return { url: url, muteHttpExceptions: true, followRedirects: true, validateHttpsCertificates: false, headers: { "User-Agent": UA, "Accept-Language": "fr-FR,fr;q=0.9" } };
}
function brBatch(names, venues, nocache, budgetMs, hints) {
  const T0 = Date.now(); DEADLINE = T0 + (budgetMs || 75000);
  healInflight();
  const timeLeft = () => DEADLINE - Date.now();
  venues = venues || []; hints = hints || [];
  const cache = CacheService.getScriptCache();
  const list = new Array(names.length).fill(null), todo = [];
  names.forEach((n, i) => {
    if (!n) return;
    const key = ("br6:" + norm(n) + "|" + norm(venues[i] || "") + "|" + norm(hints[i] || "")).slice(0, 240);
    const c = nocache ? null : cache.get(key);
    if (c != null) list[i] = JSON.parse(c); else todo.push({ i: i, n: n, v: venues[i] || "", h: hints[i] || "", key: key });
  });
  if (todo.length) {
    // 1. Recherche : toutes les sources en parallèle
    const reqs = [], owners = [];
    todo.forEach((t, k) => searchUrls(t.n, t.h).forEach(u => { reqs.push(fetchOpts(u)); owners.push(k); }));
    log("Recherche BilletRéduc pour " + todo.length + " spectacle(s)…");
    const resps = fetchTiered(reqs);
    const cands = todo.map(() => []);
    resps.forEach((r, j) => { if (r.getResponseCode() === 200) cands[owners[j]] = cands[owners[j]].concat(candidates(r.getContentText())); });
    // 2. Les fiches les plus proches du titre, lues en parallèle (davantage quand la salle est connue :
    //    un même spectacle a une fiche par salle, il faut trouver celle de la bonne salle)
    const evReqs = [], evOwn = [];
    todo.forEach((t, k) => {
      const ranked = rank(t.n, cands[k], t.h).slice(0, t.v ? 8 : 4);
      t.ranked = ranked;
      ranked.forEach(c => { evReqs.push(fetchOpts(c.url)); evOwn.push([k, c]); });
    });
    const evs = evReqs.length ? fetchAllT(evReqs) : [];
    evs.forEach((r, j) => {
      const own = evOwn[j], c = own[1];
      if (r.getResponseCode() === 200) c.info = parseEvent(r.getContentText());
    });
    // 3. Départage : même salle que le fichier > Paris > score du titre > fiche la plus récente
    todo.forEach(t => {
      let best = null, bestScore = -1;
      (t.ranked || []).forEach(c => {
        // fiche titrée sans le nom de l'onglet (« Voir le jour » pour l'onglet « VICTOR PABLO ») :
        // retenue seulement si elle cite bien ce nom (titre ou artistes)
        if (c.weak && !(c.info && matchScore(t.n, [c.info.title || "", (c.info.artists || []).join(" "), (c.info.authors || []).join(" "), c.info.director || ""].join(" ")) >= 1)) return;
        // toutes les fiches qui contiennent le titre sont quasi à égalité ; la salle et Paris départagent
        let sc = c.score >= 1 ? 1 + (c.score - 1) * 0.2 : c.score;
        c.sameVenue = !!(t.v && c.info && c.info.venue && sameVenue(t.v, c.info.venue));
        if (c.info) {
          if (c.sameVenue) sc += 1;
          if (c.info.paris) sc += 0.3;
        }
        sc += (+c.id) / 1e9;
        if (sc > bestScore) { bestScore = sc; best = c; }
      });
      // la fiche retenue n’est pas parisienne mais indique sa version parisienne : on la suit
      if (best && best.info && !best.info.paris && best.info.parisUrl && !t.v) {
        try {
          const o = fetchOpts(best.info.parisUrl); delete o.url;
          const r = UrlFetchApp.fetch(best.info.parisUrl, o);
          const m = best.info.parisUrl.match(/-(\d{4,7})$/);
          if (r.getResponseCode() === 200 && m) best = { id: m[1], url: best.info.parisUrl, alt: "", info: parseEvent(r.getContentText()) };
        } catch (e) {}
      }
      if (best && t.v && !best.sameVenue) {
        // La salle du fichier fait foi. Aucune fiche pour cette salle (ou fiche illisible) : c'est le même spectacle
        // ailleurs. On garde ce qui décrit le spectacle (accroche, durée, artistes, genre, vidéo), jamais ce qui
        // dépend de la salle (affiche, lien de réservation, nom et adresse de la salle).
        const bi = best.info || {};
        list[t.i] = { source: "web", sourceName: "", url: "", poster: "", title: bi.title || best.alt || "", description: bi.description || "",
          duration: bi.duration || "", age: bi.age || "", artists: bi.artists || [], authors: bi.authors || [], director: bi.director || "",
          tags: bi.tags || [], video: bi.video || "", otherVenue: bi.venue || "", venueMismatch: true };
      } else if (best) {
        const info = { id: best.id, url: best.url, poster: BR + "/static/event/" + best.id + ".jpeg", title: best.alt || "" };
        if (best.info) Object.keys(best.info).forEach(k => { const v = best.info[k]; if (v && (typeof v !== "object" || v.length)) info[k] = v; });
        if (best.info && best.info.poster) { info.ogImage = best.info.poster; info.poster = best.info.poster; }
        if (best.sameVenue) info.venueChecked = true;
        list[t.i] = info;
      }
    });
    // 4. Vérification des affiches BilletRéduc : image de la fiche, puis adresse standard ; la première qui existe est retenue
    const brItems = todo.filter(t => list[t.i] && list[t.i].id);
    const brUrls = [], brOwn = [];
    brItems.forEach(t => {
      const inf = list[t.i];
      [inf.ogImage, BR + "/static/event/" + inf.id + ".jpeg"].filter((u, ix, arr) => u && arr.indexOf(u) === ix)
        .forEach(u => { brUrls.push(u); brOwn.push(t.i); });
      inf.poster = "";
    });
    if (timeLeft() < 8000) {
      // plus le temps de vérifier : l'image de la fiche BilletRéduc est fiable, on la garde telle quelle
      brItems.forEach(t => { const inf = list[t.i]; inf.poster = inf.ogImage || (BR + "/static/event/" + inf.id + ".jpeg"); inf.sourceName = "BilletRéduc"; });
    } else {
      const okBr = validImages(brUrls);
      brUrls.forEach((u, j) => { const inf = list[brOwn[j]]; if (okBr[j] && !inf.poster) { inf.poster = u; inf.sourceName = "BilletRéduc"; } });
    }
    // 5. Pas d'affiche BilletRéduc : Fnac Spectacles, site de la salle, puis sites culturels
    const needPoster = todo.filter(t => !list[t.i] || !list[t.i].poster);
    log("Fiches BilletRéduc trouvées : " + (todo.length - todo.filter(t => !list[t.i]).length) + "/" + todo.length + " (" + Math.round((Date.now() - T0) / 1000) + " s)");
    if (needPoster.length && timeLeft() > 20000) {
      log("Recherche d'affiches sur les autres sites pour " + needPoster.length + " spectacle(s)…");
      const web = posterSearch(needPoster);
      needPoster.forEach((t, k) => {
        const w = web[k];
        if (!w) return;
        if (list[t.i]) { list[t.i].poster = w.poster; list[t.i].posterSource = w.sourceName; list[t.i].posterUrl = w.url; if (!list[t.i].video && w.video) list[t.i].video = w.video; }
        else list[t.i] = { source: "web", sourceName: w.sourceName, url: w.url, poster: w.poster, title: w.title, description: w.description, video: w.video || "", tags: [] };
      });
    }
    // 6. Toujours pas d'affiche : recherche d'images (titre vérifié, image testée)
    const stillNone = todo.filter(t => !list[t.i] || !list[t.i].poster);
    if (stillNone.length && timeLeft() > 15000) {
      const imgs = imageSearch(stillNone);
      stillNone.forEach((t, k) => {
        const w = imgs[k];
        if (!w) return;
        if (list[t.i]) { list[t.i].poster = w.poster; list[t.i].posterSource = w.sourceName; }
        else list[t.i] = { source: "web", sourceName: w.sourceName, url: "", poster: w.poster, title: "", tags: [] };
      });
    }
    // 7. Pas de vidéo sur les fiches : bande-annonce cherchée sur YouTube
    // Seulement si le spectacle est identifié sans ambiguïté : sa fiche a été trouvée, ou le fichier donne un titre
    // plus complet que le nom de l'onglet. Sinon un simple titre (« Le Livre de l'intranquillité ») ramène la vidéo d'un homonyme.
    const noVideo = todo.filter(t => (!list[t.i] || !list[t.i].video) && ((list[t.i] && list[t.i].id) || toks(t.h).some(x => toks(t.n).indexOf(x) < 0)));
    noVideo.forEach(t => { t.sure = !!(list[t.i] && list[t.i].id); });
    if (noVideo.length && timeLeft() > 10000) {
      log("Recherche de vidéos pour " + noVideo.length + " spectacle(s)…");
      const vids = videoSearch(noVideo);
      noVideo.forEach((t, k) => {
        if (!vids[k]) return;
        if (!list[t.i]) list[t.i] = { source: "web", sourceName: "YouTube", url: "", poster: "", title: "", tags: [] };
        list[t.i].video = vids[k]; list[t.i].videoSource = "YouTube";
      });
    }
    todo.forEach(t => {
      try { cache.put(t.key, JSON.stringify(list[t.i]), list[t.i] && list[t.i].poster && list[t.i].video ? 21600 : (timeLeft() > 0 ? 3600 : 300)); } catch (e) {}
    });
  }
  const results = {};
  names.forEach((n, i) => { if (n) results[n] = list[i]; });
  return { list: list, results: results };
}
/* ---------------- Recherche d'affiche hors BilletRéduc ---------------- */
const SOURCES = [
  { name: "Theatreonline",   re: /(^|\.)theatreonline\.com$/, prio: 3 },
  { name: "Offi",            re: /(^|\.)offi\.fr$/, prio: 3 },
  { name: "Agenda Culturel", re: /(^|\.)agendaculturel\.fr$/, prio: 2 },
  { name: "Sortir à Paris",  re: /(^|\.)sortiraparis\.com$/, prio: 1 },
  { name: "JDS",             re: /(^|\.)jds\.fr$/, prio: 1 }
];
const BLOCKED = /(bing|duckduckgo|mojeek|yahoo|brave|google|gstatic|microsoft|facebook|instagram|twitter|x|youtube|tiktok|wikipedia|wikimedia|linkedin|pinterest|songkick|bandsintown|passetonbillet|scalingo|viagogo|stubhub|eventworld|similarweb|amazon|apple)\./;
const GENERIC_VENUE = ["THEATRE", "SALLE", "ESPACE", "PARIS", "CENTRE", "CULTUREL", "SCENE", "GRAND", "PETIT", "PALAIS", "COMEDIE", "STUDIO", "MAISON", "ARTS", "CAFE", "COMEDY", "CLUB"];
// Vignettes de vidéos : ce ne sont pas des affiches
const NOT_POSTER = /(^|\.)(ytimg\.com|youtube\.com|dmcdn\.net|dailymotion\.com|vimeocdn\.com)$/;
function hostOf(u) { const m = String(u).match(/^https?:\/\/([^\/?#:]+)/i); return m ? m[1].toLowerCase().replace(/^www\./, "") : ""; }
function absUrl(img, base) {
  if (!img) return "";
  if (/^https?:\/\//i.test(img)) return img;
  if (img.indexOf("//") === 0) return "https:" + img;
  const m = base.match(/^(https?:\/\/[^\/]+)/i);
  return m ? m[1] + (img.charAt(0) === "/" ? "" : "/") + img : img;
}
function venueHost(host, venue) {
  const h = host.replace(/[^a-z0-9]/g, "");
  return toks(venue).filter(t => t.length >= 4 && GENERIC_VENUE.indexOf(t) < 0).some(t => h.indexOf(t.toLowerCase()) >= 0);
}
function resultUrls(html) {
  html = html.replace(/%2F/gi, "/").replace(/%3A/gi, ":").replace(/&amp;/g, "&");
  const out = [], seen = {}, re = /https?:\/\/[^\s"'<>\\]+/g;
  let m;
  while ((m = re.exec(html))) {
    const u = m[0].replace(/[).,;]+$/, ""), h = hostOf(u);
    if (!h || BLOCKED.test(h + ".") || seen[u]) continue;
    if (/\.(png|jpe?g|gif|webp|svg|css|js|ico|woff2?)(\?|$)/i.test(u)) continue;
    seen[u] = 1; out.push(u);
  }
  return out;
}
function validImages(urls) {
  if (!urls.length) return [];
  const rs = fetchAllT(urls.map(u => ({ url: u, muteHttpExceptions: true, followRedirects: true, headers: { "User-Agent": UA, "Range": "bytes=0-8191" } })));
  return rs.map(r => {
    const code = r.getResponseCode();
    if (code !== 200 && code !== 206) return false;
    const hd = r.getHeaders(), ct = String(hd["Content-Type"] || hd["content-type"] || "");
    const total = parseInt(String(hd["Content-Range"] || hd["content-range"] || "").split("/")[1], 10) || parseInt(hd["Content-Length"] || hd["content-length"], 10) || r.getBlob().getBytes().length;
    return /^image\//i.test(ct) && total > 4000;
  });
}
function posterSearch(items) {
  // 1. Moteurs de recherche + accès direct à la page Fnac Spectacles
  const reqs = [], own = [];
  items.forEach((t, k) => {
    const q = encodeURIComponent((t.n + " " + (t.v || "") + " spectacle").trim());
    ["https://www.bing.com/search?q=" + q + "&setlang=fr&cc=FR",
     "https://lite.duckduckgo.com/lite/?q=" + q,
     "https://www.mojeek.com/search?q=" + q].forEach(u => { reqs.push(fetchOpts(u)); own.push(k); });
  });
  const rs = fetchTiered(reqs);
  const cands = items.map(() => ({})), direct = items.map(() => null);
  rs.forEach((r, j) => {
    if (r.getResponseCode() !== 200) return;
    const k = own[j], u = reqs[j].url, html = r.getContentText();
    if (u.indexOf("fnacspectacles.com/artist/") > 0) { direct[k] = { url: u, html: html }; return; }
    resultUrls(html).slice(0, 50).forEach(x => {
      const h = hostOf(x), src = SOURCES.filter(s => s.re.test(h))[0];
      let prio = -1, name = "";
      if (items[k].v && venueHost(h, items[k].v)) { prio = 5; name = "Site de la salle"; }  // site officiel de la salle
      else if (src) { prio = src.prio; name = src.name; }
      if (prio >= 0 && !cands[k][x]) cands[k][x] = { prio: prio, name: name };
    });
  });
  // 2. Lecture des meilleures pages candidates (5 par spectacle)
  const preqs = [], pown = [];
  items.forEach((t, k) => {
    Object.keys(cands[k]).map(u => ({ u: u, prio: cands[k][u].prio, name: cands[k][u].name }))
      .sort((a, b) => b.prio - a.prio).slice(0, 5)
      .forEach(c => { preqs.push(fetchOpts(c.u)); pown.push([k, c]); });
  });
  const prs = preqs.length ? fetchAllT(preqs) : [];
  const found = items.map(() => []);
  function consider(k, url, html, prio, name) {
    const img = meta(html, "og:image") || meta(html, "twitter:image");
    if (!img || /logo|default|placeholder|favicon|avatar|blank|sprite/i.test(img) || NOT_POSTER.test(hostOf(absUrl(img, url)))) return;
    const rawTitle = meta(html, "og:title") || decode((html.match(/<title[^>]*>([^<]+)/i) || [])[1] || "");
    const sc = Math.max(matchScore(items[k].n, rawTitle), matchScore(items[k].n, meta(html, "og:description")) * 0.8);
    if (sc <= 0) return;                                   // la page ne parle pas de ce spectacle
    let bonus = 0;
    if (items[k].v) {
      // salle connue : hors du site de la salle, la page doit la citer (sinon c'est le spectacle dans une autre salle)
      const vt = venueToks(items[k].v), text = " " + norm(html.slice(0, 300000).replace(/<[^>]+>/g, " ")) + " ";
      if (vt.length && vt.every(x => text.indexOf(" " + x + " ") >= 0)) bonus = 0.5;
      else if (vt.length && name !== "Site de la salle") return;
    }
    found[k].push({ url: url, poster: absUrl(img, url), title: rawTitle.split(/\s+[|–-]\s+/)[0].trim(),
      description: meta(html, "og:description"), sourceName: name, score: prio + sc + bonus, video: extractVideo(html) });
  }
  direct.forEach((d, k) => { if (d) consider(k, d.url, d.html, 4, "Fnac Spectacles"); });
  prs.forEach((r, j) => { if (r.getResponseCode() === 200) { const p = pown[j]; consider(p[0], p[1].u, r.getContentText(), p[1].prio, p[1].name); } });
  // 3. Vérification des images, meilleure affiche valide retenue
  const flat = [];
  found.forEach((arr, k) => arr.sort((a, b) => b.score - a.score).slice(0, 3).forEach(c => flat.push([k, c])));
  const ok = validImages(flat.map(f => f[1].poster));
  const best = items.map(() => null);
  flat.forEach((f, j) => { if (ok[j] && !best[f[0]]) best[f[0]] = f[1]; });
  return best;
}

function rank(name, cands, hint) {
  const seen = {}, out = [], alts = {};
  cands.forEach(c => { if (c.alt) alts[c.id] = c.alt; });   // le titre exact n'est connu que de certaines sources
  cands.forEach(c => {
    if (seen[c.id]) return;
    const alt = c.alt || alts[c.id] || "", slug = c.slug.replace(/-/g, " ");
    let sc = Math.max(matchScore(name, slug), alt ? matchScore(name, alt) : 0), weak = false;
    if (sc <= 0) {
      // La fiche ne reprend pas tout le nom de l'onglet (« Voir le jour » pour « VICTOR PABLO », « A4 comme la feuille »
      // pour « A4 PHILIPPE LAFEUILLE ») : simple piste si elle partage un mot avec l'onglet ou le titre du fichier.
      // Elle ne sera retenue que si la fiche, une fois lue, cite tout le nom de l'onglet (titre ou artistes).
      const C = toks(alt || slug), W = toks(name).concat(toks(hint || ""));
      const shared = C.filter(x => x.length > 1 && (W.indexOf(x) >= 0 || W.some(y => near(x, y)))).length;
      if (shared) { sc = 0.3 + 0.3 * shared / C.length; weak = true; }
    }
    if (sc <= 0) return;
    seen[c.id] = 1;
    out.push(Object.assign({}, c, { alt: alt, score: sc, weak: weak }));
  });
  return out.sort((a, b) => (b.score - a.score) || (+b.id - +a.id));
}

/* Pour tester depuis l’éditeur : Exécuter > testBR, puis voir le journal. */
/* Inspection d'un onglet : liste chaque tableau de dates trouvé, avec sa cellule, ses places restantes,
   et s'il est masqué, barré ou écrit dans une couleur invisible. Modifiez le nom ci-dessous puis exécutez. */
function inspectTab(name) {
  name = name || "MICHAEL HIRSCH";
  if (typeof Sheets === "undefined") { log("Ajoutez d'abord le service Google Sheets API (Services › + › Google Sheets API)."); return; }
  const range = "'" + name.replace(/'/g, "''") + "'!A1:Z220";
  let r;
  try {
    r = Sheets.Spreadsheets.get(SHEET_ID, { ranges: [range], includeGridData: true,
      fields: "sheets(properties(title,hidden),data(rowMetadata(hiddenByUser,hiddenByFilter),columnMetadata(hiddenByUser,hiddenByFilter),rowData(values(formattedValue,effectiveFormat(textFormat(strikethrough,foregroundColor),backgroundColor)))))" });
  log("Légende : ✓ = date retenue par l'application ; ✗ = date ignorée (raison indiquée).");
  } catch (e) { log("✗ Onglet « " + name + " » introuvable (vérifiez l'orthographe exacte) : " + e.message); return; }
  const sh = r.sheets[0], d = sh.data[0], rd = d.rowData || [];
  const hr = (d.rowMetadata || []).map(m => !!(m.hiddenByUser || m.hiddenByFilter));
  const hc = (d.columnMetadata || []).map(m => !!(m.hiddenByUser || m.hiddenByFilter));
  const val = (row, col) => { const c = ((rd[row] || {}).values || [])[col]; return c && c.formattedValue ? String(c.formattedValue).trim() : ""; };
  const col = c => { let s = ""; c++; while (c > 0) { const m = (c - 1) % 26; s = String.fromCharCode(65 + m) + s; c = Math.floor((c - 1) / 26); } return s; };
  const isWhite = c => c && (c.red || 0) > .95 && (c.green || 0) > .95 && (c.blue || 0) > .95;
  log("Onglet « " + sh.properties.title + " »" + (sh.properties.hidden ? " (onglet MASQUÉ)" : "") + " — A1 : « " + val(0, 0) + " »");
  let n = 0;
  rd.forEach((row, ri) => ((row && row.values) || []).forEach((cell, ci) => {
    const v = cell && cell.formattedValue ? String(cell.formattedValue).trim() : "";
    if (!/^\s*(?:[a-zéèûô.]+\s+)?\d{1,2}\s*\/\s*\d{1,2}/i.test(v) || v.length > 40) return;
    if (!/^nom\b/i.test(val(ri + 1, ci)) && !/^nom\b/i.test(val(ri + 2, ci))) return;   // pas un tableau de réservation
    n++;
    let reste = "?", resteCell = "";
    for (let rr = ri + 2; rr < Math.min(rd.length, ri + 60); rr++) {
      for (let cc = ci; cc <= ci + 4; cc++) if (/^reste/i.test(val(rr, cc))) {
        for (let k = cc; k <= ci + 6; k++) { const m = val(rr, k).match(/-?\d+/); if (m) { reste = m[0]; resteCell = col(k) + (rr + 1); break; } }
        rr = 1e9; break;
      }
    }
    const ef = cell.effectiveFormat || {}, f = ef.textFormat || {};
    const marks = [];
    if (hr[ri]) marks.push("ligne masquée"); if (hc[ci]) marks.push("colonne masquée");
    if (f.strikethrough) marks.push("barrée"); if (invisibleText(f.foregroundColor, ef.backgroundColor)) marks.push("texte invisible (couleur du fond)");
    if (!resteCell) marks.push("pas de ligne « Reste »");
    log((marks.length ? "✗ " : "✓ ") + col(ci) + (ri + 1) + " « " + v + " » → " + (resteCell ? "reste " + reste + " (" + resteCell + ")" : "reste ?") + (marks.length ? "  — ignorée : " + marks.join(", ") : ""));
  }));
  if (!n) log("Aucun tableau de dates trouvé.");
}

/* Liste les comptes enregistrés (les mots de passe ne sont pas lisibles : seules leurs empreintes sont gardées) */
function testComptes() {
  listAccounts().forEach(a => log(a.login + " → " + a.role + (a.sessions ? " (" + a.sessions + " session(s) ouverte(s))" : "")));
  log("Anciens liens à clé : " + (ALLOW_URL_KEYS ? "autorisés" : "désactivés") + ".");
}
/* SECOURS CIBLÉ : nouveau mot de passe pour UN seul compte (ex. mot de passe administrateur oublié),
   sans toucher aux autres comptes.
     1. Renseignez LOGIN et MOT_DE_PASSE ci-dessous (au moins 8 caractères)
     2. Enregistrez (Ctrl+S), puis exécutez la fonction nouveauMotDePasse
     3. Effacez ensuite le mot de passe de ces lignes et enregistrez à nouveau
   Le compte est débloqué et ses sessions ouvertes sont fermées. S'il n'existe plus, il est recréé
   en administrateur. Inutile de redéployer. */
function nouveauMotDePasse() {
  const LOGIN = "admin";
  const MOT_DE_PASSE = "";
  const login = String(LOGIN || "").trim().toLowerCase();
  if (!LOGIN_RE.test(login)) { log("✗ Identifiant invalide : « " + LOGIN + " »."); return; }
  if (String(MOT_DE_PASSE).length < 8) { log("✗ Renseignez MOT_DE_PASSE (au moins 8 caractères) dans la fonction, enregistrez, puis relancez."); return; }
  const list = storedAccounts();
  let a = list.filter(x => x.login === login)[0];
  const created = !a;
  if (created) { a = { login: login, role: "admin" }; list.push(a); }
  a.salt = newSalt(); a.hash = pwHash(a.salt, MOT_DE_PASSE); a.modifie = Date.now();
  saveAccounts(list);
  CacheService.getScriptCache().remove("fail:" + login);
  const all = props().getProperties(); let closed = 0;
  Object.keys(all).filter(k => k.indexOf("s:") === 0).forEach(k => { try { if (JSON.parse(all[k]).l === login) { props().deleteProperty(k); closed++; } } catch (e) {} });
  log("✓ " + (created ? "Compte « " + login + " » recréé en administrateur" : "Nouveau mot de passe enregistré pour « " + login + " » (" + a.role + ")") +
      (closed ? " ; " + closed + " session(s) fermée(s)" : "") + ". Effacez maintenant le mot de passe de la fonction et enregistrez.");
}

/* SECOURS : remplace tous les comptes par la liste ACCOUNTS ci-dessus (ex. mot de passe admin perdu).
   Modifiez d'abord les mots de passe de ACCOUNTS, enregistrez, puis exécutez cette fonction. */
function reinitialiserComptes() {
  props().deleteProperty("comptes");
  const list = storedAccounts();
  deconnecterTout();
  log("Comptes réinitialisés : " + list.map(a => a.login + " (" + a.role + ")").join(", ") + ".");
}
/* Lève immédiatement le blocage de 15 minutes après 5 mots de passe erronés (tous les comptes) */
function debloquerComptes() {
  const logins = storedAccounts().map(a => a.login).concat(ACCOUNTS.map(a => String(a.login).trim().toLowerCase()));
  CacheService.getScriptCache().removeAll(logins.map(l => "fail:" + l));
  log("Comptes débloqués : " + logins.filter((l, i, t) => t.indexOf(l) === i).join(", ") + ".");
}
/* Déconnecte tout le monde (toutes les sessions) */
function deconnecterTout() {
  const all = props().getProperties(); let n = 0;
  Object.keys(all).filter(k => k.indexOf("s:") === 0).forEach(k => { props().deleteProperty(k); n++; });
  log(n + " session(s) fermée(s).");
}

/* Affiche l'adresse du site et celle du service de données */
function liensAcces() {
  if (APP_URL) log("Adresse du site (une seule, pour tout le monde) : " + APP_URL.replace(/[?#].*$/, ""));
  else log("Renseignez APP_URL (adresse du site) en haut de Code.gs.");
  log("Comptes : " + listAccounts().map(a => a.login + " (" + a.role + ")").join(", ") + ". Gestion : Réglages › Comptes, en administrateur.");
  let svc = ""; try { svc = ScriptApp.getService().getUrl(); } catch (e) {}
  if (svc) log("Adresse du service de données (config.js, champ scriptUrl) : " + svc.replace(/\/dev$/, "/exec"));
}

/* Remet à zéro les sites écartés (à lancer si besoin depuis l'éditeur) */
function resetSites() { props().deleteProperty("badHosts"); Object.keys(props().getProperties()).filter(k => k.indexOf("inflight:") === 0).forEach(k => props().deleteProperty(k)); log("Liste des sites écartés remise à zéro."); }

function testBR() {
  const t0 = Date.now(); VERBOSE = true;
  const bad = badHosts(); if (Object.keys(bad).length) log("Sites actuellement écartés : " + Object.keys(bad).join(", "));
  log("1/3 Test de lecture du fichier…");
  const sheet = readSheet(0);
  log("2/3 Recherche d'affiches et de vidéos (2 spectacles, 1 min au plus)…");
  const names = ["LE CID PETE UN CABLE", "LEMAN"];
  const r = brBatch(names, ["Théâtre Hébertot", "L'Olympia"], true, 50000).list;
  r.forEach((x, k) => log("   " + names[k] + " → affiche : " + (x && x.poster || "aucune") + " | vidéo : " + (x && x.video || "aucune") + " | source : " + (x && (x.posterSource || x.sourceName) || "-")));
  log("3/3 Terminé en " + Math.round((Date.now() - t0) / 1000) + " s (" + sheet.tabs.length + " onglets lus).");
}
