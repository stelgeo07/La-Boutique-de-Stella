const SUPABASE_URL = "https://jzzdfbuxvdjhnuylnqwg.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_i5dcreoGPMs9N-hqH7IyHg_At8uX1WK";
const sb = window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

const CLE = "stella_boutique_v10";
const PAIEMENTS = ["Virement bancaire", "Carte, par lien de paiement", "PayPal"];
// Valeurs d'origine, remplacées par les réglages de l'atelier quand la base les fournit
let R = {
  delai: 1,
  joursFermes: [],
  fermetures: [],
  complets: [],
  creneaux: ["10h30 – 11h00", "11h00 – 11h30", "14h30 – 16h00", "16h30 – 18h00"],
  livraison: true,
  frais: 3.5,
  offerteDes: 35,
  message: "",
  pret: false,
};

const $ = (id) => document.getElementById(id);
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const euro = (n) => (Number(n) || 0).toFixed(2).replace(".", ",") + " €";
const cle = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const plus = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return cle(d);
};
const ouvert = (k) => {
  const [a, m, j] = k.split("-").map(Number);
  return (
    k >= plus(Math.max(0, Number(R.delai) || 0)) &&
    k <= plus(180) &&
    !R.joursFermes.includes(new Date(a, m - 1, j).getDay()) &&
    !R.fermetures.some((f) => k >= f.du && k <= f.au) &&
    !R.complets.includes(k)
  );
};
// Un gâteau qui se commence la veille, ou qui demande du temps le matin, repousse la date et l'heure possibles
const heureDe = (c) => {
  const m = String(c).match(/(\d{1,2})\s*[h:]\s*(\d{2})?/);
  return m ? m[1] * 60 + Number(m[2] || 0) : Infinity;
};
const auPanier = (t) => state.panier.map((i) => Number((R[t] || {})[i.productId]) || 0);
const jourPossible = (k) => ouvert(k) && k >= plus(Math.max(0, ...auPanier("delais")));
const creneauPossible = (c) => heureDe(c) >= Math.max(0, ...auPanier("pretA"));
function ajusterRemise() {
  if (!state.date || !jourPossible(state.date)) state.date = premiereDate();
  if (!R.creneaux.includes(state.creneau) || !creneauPossible(state.creneau)) state.creneau = R.creneaux.find(creneauPossible) || "";
}
const premiereDate = () => {
  for (let i = 0; i <= 180; i++) if (jourPossible(plus(i))) return plus(i);
  return "";
};
const joliJour = (k) => {
  const [a, m, j] = String(k).split("-").map(Number);
  return new Date(a, m - 1, j).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
};

// Dessin technique d'une pâtisserie vue en coupe, affiché tant qu'il n'y a pas de photo.
function coupe(name, category) {
  const s = `${name} ${category}`.toLowerCase();
  const T = "#7A4452",
    P = "#E9D3AE",
    G = "#D9B583",
    C = {
      choco: "#8A6552",
      citron: "#F3DD8C",
      fruit: "#D98A9C",
      vanille: "#F6EBCB",
      praline: "#D3AE7F",
      blanc: "#FFFFFF",
      pist: "#BFCB95",
    };
  const fill = /citron/.test(s)
    ? C.citron
    : /framboise|fraise|fruit|rouge/.test(s)
      ? C.fruit
      : /choco|brownie|royal/.test(s)
        ? C.choco
        : /pistache/.test(s)
          ? C.pist
          : /pralin|noisette|brest/.test(s)
            ? C.praline
            : C.vanille;
  const kind = /ourson|guimauve/.test(s)
    ? "ourson"
    : /b[uû]che/.test(s)
      ? "buche"
      : /galette/.test(s)
        ? "galette"
        : /pavlova|meringue f/.test(s)
          ? "pavlova"
          : /brest|chou|éclair|eclair|religieuse/.test(s)
            ? "brest"
            : /flan/.test(s)
              ? "flan"
              : /cookie|sabl/.test(s)
                ? "cookie"
                : /brownie|financier|cake|madeleine/.test(s)
                  ? "barre"
                  : /tart/.test(s)
                    ? "tarte"
                    : "entremets";
  const p = (d, f = "none") => `<path d="${d}" fill="${f}"/>`,
    c = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`,
    r = (x, y, w, h, f, q = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${f}"/>`;
  const seq = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
  let g = "";
  if (kind === "ourson")
    g =
      c(66, 36, 6, C.choco) +
      c(94, 36, 6, C.choco) +
      p("M58 88 Q50 64 64 60 H96 Q110 64 102 88 Z", C.choco) +
      p("M58 68 Q48 70 50 80 Q58 82 61 74 Z M102 68 Q112 70 110 80 Q102 82 99 74 Z", C.choco) +
      c(80, 46, 17, C.choco) +
      p("M72 80 Q80 66 88 80 Q80 87 72 80 Z", C.vanille) +
      p("M74 43 h.1 M86 43 h.1 M77 51 Q80 54 83 51");
  else if (kind === "tarte") {
    g =
      p("M34 66 H126 L119 88 H41 Z", P) +
      seq(11, (i) => p(`M${41 + i * 7.8} 67 L${46 + i * 6.8} 87.500`)) +
      p("M36 66 Q80 57 124 66 Z", fill);
    if (/mering/.test(s))
      g += seq(7, (i) =>
        p(
          `M${39 + i * 12} 64 C${36 + i * 12} 54 ${44 + i * 12} 52 ${45 + i * 12} 43 C${46 + i * 12} 52 ${54 + i * 12} 54 ${51 + i * 12} 64 Z`,
          C.blanc,
        ),
      );
    else if (/fruit|framboise|fraise/.test(s))
      g +=
        seq(8, (i) => c(43 + i * 10.6, 59 - Math.sin((i / 7) * 3.14) * 3, 6, C.fruit)) +
        seq(6, (i) => c(54 + i * 10.6, 50 - Math.sin((i / 5) * 3.14) * 2, 5.6, C.fruit));
    else g += p("M58 60 Q80 55 102 60");
  } else if (kind === "entremets") {
    const L = /trois/.test(s)
      ? ["#5E4034", "#A9856F", "#F3E7D6"]
      : [G, fill === C.vanille ? C.praline : fill, /royal|choco/.test(s) ? "#5E4034" : C.vanille];
    g =
      r(36, 46, 88, 42, L[2], 6) +
      r(36, 58, 88, 13, L[1]) +
      p("M36 71 H124 V83 Q124 88 118 88 H42 Q36 88 36 83 Z", L[0]) +
      p("M36 64.500 H124") +
      p("M42 46 H118") +
      c(94, 41, 5, fill) +
      c(104, 41, 5, fill) +
      p("M94 36 Q96 31 101 30");
  } else if (kind === "flan")
    g =
      p("M34 48 H126 L120 88 H40 Z", P) +
      p("M39 52 H121 L116.500 83 H43.500 Z", C.vanille) +
      p("M39 52 Q60 47 80 51 T121 52 L120.300 57 Q80 61 39.700 57 Z", "#B98149") +
      seq(6, (i) => c(54 + i * 11, 68 + (i % 2) * 7, 0.9, T));
  else if (kind === "brest")
    g =
      p("M34 88 Q30 72 46 72 H114 Q130 72 126 88 Z", G) +
      seq(7, (i) => c(44 + i * 12, 67, 7.5, C.praline)) +
      p("M34 60 Q36 40 80 40 Q124 40 126 60 Q80 66 34 60 Z", G) +
      seq(6, (i) => p(`M${50 + i * 12} ${49 - (i % 2) * 3} l7 -2`));
  else if (kind === "cookie")
    g = seq(
      3,
      (i) => r(44 + (i % 2) * 4, 76 - i * 13, 70, 12, P, 6) + seq(4, (k) => c(56 + k * 15 + (i % 2) * 5, 82 - i * 13, 2.4, "#5E4034")),
    );
  else if (kind === "barre")
    g =
      r(38, 58, 84, 30, fill, 4) +
      p("M38 66 H122") +
      seq(6, (i) => p(`M${48 + i * 13} 58 l5 -6 l5 6 Z`, G)) +
      seq(5, (i) => c(52 + i * 15, 77, 2, G));
  else if (kind === "galette")
    g =
      p("M28 86 Q32 62 80 60 Q128 62 132 86 Q80 92 28 86 Z", G) +
      p("M36 80 Q80 70 124 80 Q80 88 36 80 Z", C.vanille) +
      seq(5, (i) => p(`M${52 + i * 14} 63 q-4 6 -10 9`));
  else if (kind === "pavlova")
    g =
      p("M34 88 Q26 72 42 66 Q80 72 118 66 Q134 72 126 88 Z", C.blanc) +
      p("M44 67 Q48 54 62 57 Q74 48 86 56 Q104 50 116 67 Q80 73 44 67 Z", C.vanille) +
      seq(6, (i) => c(55 + i * 10, 53 - (i % 2) * 5, 5.5, C.fruit));
  else
    g =
      r(38, 52, 84, 36, "#8A6552", 16) +
      c(56, 70, 17, C.vanille) +
      p("M56 70 m0 0 a3 3 0 0 1 5 2 a7 7 0 0 1 -12 1 a10 10 0 0 1 17 -9 a13 13 0 0 1 1 13", "none") +
      p("M80 60 H112 M78 69 H116 M80 79 H112");
  return `<svg viewBox="18 22 124 84" aria-hidden="true"><g stroke="${T}" stroke-width="1.100" stroke-linejoin="round" stroke-linecap="round">${g}${p("M24 92 H136")}</g></svg>`;
}

const state = {
  produits: [],
  chargement: "attente", // attente | ok | vide | erreur
  vue: "shop",
  categorie: "Tout",
  recherche: "",
  panier: [],
  commandes: [], // passées sans compte, gardées sur cet appareil
  miennes: [], // celles du compte, lues en ligne
  compte: null,
  formulaire: "creer", // creer | entrer | oubli | nouveau
  erreurCompte: "",
  infoCompte: "",
  occupe: false,
  client: { name: "", phone: "", email: "" },
  mode: "pickup",
  date: "",
  mois: "",
  creneau: "",
  message: "",
  adresse: "",
  paiement: PAIEMENTS[0],
  erreur: "",
  fautes: [],
  envoi: false,
  merci: null,
  accord: false,
  attente: null, // attente : commande partie sans réponse
};

function charger() {
  try {
    const p = JSON.parse(localStorage.getItem(CLE) || "null");
    if (p) {
      for (const k of ["panier", "commandes", "client", "mode", "date", "creneau", "adresse", "paiement", "attente", "message"])
        if (p[k] != null) state[k] = p[k];
      // Mémoire du navigateur : on ne garde que des lignes bien formées
      state.panier = (Array.isArray(state.panier) ? state.panier : []).filter(
        (i) =>
          i &&
          typeof i.productId === "string" &&
          ["whole", "individual"].includes(i.mode) &&
          Number.isInteger(i.qty) &&
          i.qty > 0 &&
          i.qty <= 50,
      );
      if (!Array.isArray(state.commandes)) state.commandes = [];
    } else {
      // Reprise de l'ancienne version, sans les anciens mots de passe
      const v9 = JSON.parse(localStorage.getItem("stella_boutique_v9") || "null");
      if (v9) {
        if (Array.isArray(v9.orders)) state.commandes = v9.orders;
        if (v9.customer) state.client = { ...state.client, ...v9.customer };
        if (v9.deliveryAddress) state.adresse = v9.deliveryAddress;
      }
    }
    localStorage.removeItem("stella_boutique_v9");
  } catch (e) {}
  sauver();
}
function sauver() {
  try {
    localStorage.setItem(
      CLE,
      JSON.stringify({
        panier: state.panier,
        commandes: state.commandes,
        client: state.client,
        mode: state.mode,
        date: state.date,
        creneau: state.creneau,
        adresse: state.adresse,
        paiement: state.paiement,
        attente: state.attente,
        message: state.message,
      }),
    );
  } catch (e) {}
  const n = state.panier.reduce((s, i) => s + i.qty, 0);
  $("badge").hidden = !n;
  $("badge").textContent = n;
  const b = $("barre").firstElementChild;
  b.firstElementChild.textContent = `Voir le panier (${n})`;
  b.lastElementChild.textContent = euro(state.panier.reduce((s, i) => s + i.unitPrice * i.qty, 0));
  $("barre").hidden = !n || state.vue !== "shop";
}

async function chargerReglages() {
  let recu = false;
  if (sb)
    try {
      const { data, error } = await sb.from("boutique_reglages").select("*");
      const d = !error && (data || [])[0];
      if (d) {
        R = { ...R, ...d.donnees };
        recu = true;
      }
    } catch (e) {}
  R.pret = recu && R.ouverte !== false; // sans les réglages de l'atelier, aucune commande n'est acceptée
  if (!R.livraison) state.mode = "pickup";
  ajusterRemise();
  state.mois = (state.date || plus(0)).slice(0, 7);
  $("annonce").hidden = !R.message;
  $("annonce").firstElementChild.textContent = R.message;
  $("prochaine").textContent =
    R.pret && premiereDate()
      ? `Prochaine date disponible : ${joliJour(premiereDate())}.`
      : "Les commandes en ligne sont fermées pour le moment.";
  $("infosTexte").innerHTML = [
    ["Tout est fait sur commande", `Commandez au moins ${R.delai > 1 ? R.delai + " jours" : "la veille"} à l’avance.`],
    ["Retrait au labo", "Gratuit, sur le créneau choisi au panier."],
    R.livraison && [
      "Livraison locale en Ardèche",
      `${euro(R.frais)}${R.offerteDes ? `, offerte à partir de ${R.offerteDes}\u00a0€` : ""}.`,
    ],
    ["Règlement", "Virement, carte ou PayPal. Stella vous envoie les coordonnées de paiement après votre commande."],
    [
      "Allergènes",
      `Ils sont indiqués sur la fiche de chaque gâteau.${R.traces ? ` Tout est préparé dans le même labo : des traces sont possibles (${esc(R.traces)}).` : ""}`,
    ],
    [
      "Vos données",
      `Votre nom, téléphone, e-mail et adresse servent seulement à préparer et remettre votre commande. Ils ne sont ni vendus ni utilisés pour de la publicité. Vous pouvez demander à les consulter ou à les effacer${R.vendeur && (R.vendeur.email || R.vendeur.tel) ? ` : ${esc(R.vendeur.email || R.vendeur.tel)}` : " auprès de Stella"}. Aucun cookie publicitaire.`,
    ],
  ]
    .filter(Boolean)
    .map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`)
    .join("");
  $("cgvTexte").innerHTML = conditions()
    .map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`)
    .join("");
}
function conditions() {
  const v = R.vendeur || {},
    contact = [v.tel, v.email].filter(Boolean).join(", ") || "Stella";
  return [
    [
      "Vendeur",
      [v.nom, v.titulaire, v.adresse, v.siret && `SIRET ${v.siret}`, v.tel, v.email].filter(Boolean).join("\n") ||
        "Informations à venir. Aucune commande n’est acceptée tant qu’elles manquent.",
    ],
    [
      "Produits et prix",
      `Pâtisseries fabriquées sur commande. Les ingrédients allergènes sont indiqués sur chaque fiche. Les photos et dessins ne sont pas contractuels. Les prix sont en euros, ${R.franchiseTva ? "TVA non applicable, art. 293 B du CGI" : "toutes taxes comprises"}. La livraison est affichée avant l’envoi de la commande.`,
    ],
    [
      "Commande",
      "Vous choisissez vos gâteaux, la date et le créneau, vous vérifiez le récapitulatif, puis vous envoyez la commande, qui vous engage à payer. La vente est conclue quand l’atelier vous confirme la commande. Si elle ne peut pas être réalisée, rien n’est dû et toute somme versée est rendue.",
    ],
    [
      "Paiement",
      "Par virement, carte ou PayPal, avec les coordonnées envoyées par l’atelier. La fabrication commence après réception du paiement, sauf accord pour régler à la remise.",
    ],
    [
      "Retrait et livraison",
      `Au labo${R.livraison ? " ou en livraison locale" : ""}, à la date et sur le créneau choisis. Gardez les gâteaux au frais et respectez la date indiquée sur l’étiquette.`,
    ],
    [
      "Annulation",
      `${R.annulation || "Contactez l’atelier dès que possible."}\nLe droit de rétractation de 14 jours ne s’applique pas aux pâtisseries fraîches, qui se périment rapidement, ni aux gâteaux nettement personnalisés à votre demande (article L221-28 du Code de la consommation). Il s’applique aux produits qui se gardent, comme les chocolats et biscuits en boîte non ouverte : contactez l’atelier dans les 14 jours après la remise.`,
    ],
    [
      "Réclamation et garanties",
      `Un souci ? Contactez l’atelier au plus vite : ${contact}. Vous bénéficiez de la garantie légale de conformité (articles L217-3 et suivants du Code de la consommation) et de la garantie des vices cachés (articles 1641 et suivants du Code civil).`,
    ],
    v.mediateur && ["Médiateur", `Si aucune solution n’est trouvée avec l’atelier, vous pouvez saisir gratuitement : ${v.mediateur}`],
    [
      "Données personnelles",
      `Responsable : ${v.nom || "l’atelier"}. Votre nom, téléphone, e-mail, adresse et le contenu de la commande servent à la préparer, à la remettre et à tenir la comptabilité (exécution du contrat et obligation légale). Les factures sont gardées dix ans, les commandes et échanges nécessaires en cas de réclamation le sont le temps légal, et le reste est effacé sur demande. Les données sont hébergées par Supabase et Vercel et ne sont pas vendues. Vous pouvez demander à les consulter, les corriger ou les effacer : ${contact}, ou saisir la CNIL (cnil.fr). Aucun cookie publicitaire : le panier et vos coordonnées sont gardés sur votre appareil. Si vous créez un compte, vos coordonnées et vos commandes y sont liées ; vous pouvez le supprimer à tout moment dans Mon compte.`,
    ],
    ["Hébergement du site", "Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis. vercel.com"],
  ].filter(Boolean);
}
async function chargerCarte() {
  state.chargement = "attente";
  dessinerCarte();
  await chargerReglages();
  let data = null,
    error = true;
  if (sb) {
    try {
      ({ data, error } = await sb.from("recettes_catalogue").select("*"));
    } catch (e) {
      error = e;
    }
  }
  if (error || !Array.isArray(data)) {
    state.chargement = "erreur";
    dessinerCarte();
    return;
  }
  state.produits = data
    .filter((r) => r.actif !== false)
    .map((r) => {
      const grand = r.format === "grand";
      const parts = Math.max(1, Number(r.parts) || (grand ? 8 : 1));
      const unite = Math.round((Number(r.prix_ttc) || 0) * 100) / 100;
      const formats = [];
      if (!grand) formats.push({ mode: "individual", label: "Individuel", prix: unite });
      if (grand && r.vendre_part) formats.push({ mode: "individual", label: "Part individuelle", prix: unite });
      if (grand && Number(r.prix_entier_ttc) > 0)
        formats.push({
          mode: "whole",
          label: `Gâteau entier · ${parts} parts`,
          prix: Number(r.prix_entier_ttc),
        });
      return {
        id: r.id,
        nom: r.nom || r.id,
        categorie: r.categorie || "Classiques",
        grand,
        parts,
        formats: formats.filter((f) => f.prix > 0),
        jours: Number(r.dlc_jours) || 0,
        allergenes: r.allergenes || "",
        photo: r.photo_url || "",
      };
    })
    .filter((p) => p.formats.length)
    .sort((a, b) => a.nom.localeCompare(b.nom, "fr"));
  state.chargement = state.produits.length ? "ok" : "vide";
  if (state.produits.length) {
    // Le panier suit toujours les prix et la disponibilité du jour
    state.panier = state.panier.filter((i) => {
      const f = trouverFormat(i.productId, i.mode);
      if (f) i.unitPrice = f.prix;
      return !!f && !!produit(i.productId).allergenes;
    });
    sauver();
  }
  await lireCommandes();
  dessiner();
}
const produit = (id) => state.produits.find((p) => p.id === id);
const trouverFormat = (id, mode) => {
  const p = produit(id);
  return p && p.formats.find((f) => f.mode === mode);
};
const photoSure = (u) => /^(https:\/\/|data:image\/(jpeg|png|webp);base64,)/.test(String(u || ""));
const visuel = (p) =>
  p && photoSure(p.photo) ? `<img src="${esc(p.photo)}" alt="" loading="lazy" />` : coupe(p ? p.nom : "", p ? p.categorie : "");

function dessinerCarte() {
  dessinerRappel();
  const cats = ["Tout", ...new Set(state.produits.map((p) => p.categorie))];
  if (!cats.includes(state.categorie)) state.categorie = "Tout";
  $("chips").innerHTML =
    state.chargement === "ok"
      ? cats
          .map((c) => `<button type="button" class="chip" data-cat="${esc(c)}" aria-pressed="${c === state.categorie}">${esc(c)}</button>`)
          .join("")
      : "";
  $("recherche").hidden = state.chargement !== "ok";
  const el = $("carte");
  if (state.chargement === "attente") {
    el.innerHTML = `<div class="grille attente" aria-label="Chargement de la carte">${'<div><span class="visuel"></span></div>'.repeat(6)}</div>`;
    return;
  }
  // Tant que l'entreprise n'est pas créée : ni carte ni prix
  const bientot = !R.pret && !(R.vendeur && R.vendeur.siret);
  $("accueil").classList.toggle("bientot", bientot);
  if (bientot && state.chargement !== "erreur") {
    $("chips").innerHTML = "";
    $("recherche").hidden = true;
    el.innerHTML = `<div class="vide"><h2>Ouverture prochainement</h2><p>Stella met au point ses recettes. La carte et les commandes arriveront ici.</p></div>`;
    return;
  }
  if (state.chargement !== "ok") {
    el.innerHTML =
      state.chargement === "vide"
        ? `<div class="vide"><h2>La carte est en préparation</h2><p>Stella choisit ses prochaines créations. Revenez très vite.</p></div>`
        : `<div class="vide"><h2>La carte ne s’affiche pas</h2><p>Vérifiez votre connexion internet, puis réessayez.</p><button class="btn" type="button" data-recharger>Réessayer</button></div>`;
    return;
  }
  const q = state.recherche.trim().toLowerCase();
  const liste = state.produits.filter(
    (p) => (state.categorie === "Tout" || p.categorie === state.categorie) && (!q || `${p.nom} ${p.categorie}`.toLowerCase().includes(q)),
  );
  el.innerHTML = liste.length
    ? `<div class="grille">${liste
        .map((p) => {
          const n = state.panier.filter((i) => i.productId === p.id).reduce((s, i) => s + i.qty, 0);
          const f = p.formats[0];
          const detail = p.formats.length > 1 ? "la part" : f.mode === "whole" ? `${p.parts} parts` : "pièce";
          return `<button type="button" class="gateau" data-ouvrir="${esc(p.id)}"><span class="visuel">${visuel(p)}</span>${n ? `<span class="deja" aria-label="${n} au panier">${n}</span>` : ""}<h3>${esc(p.nom)}</h3><span class="prix">${euro(f.prix)} <small>${detail}</small></span></button>`;
        })
        .join("")}</div>`
    : `<div class="vide"><h2>Aucun gâteau trouvé</h2><p>Essayez un autre mot ou une autre catégorie.</p><button class="btn" type="button" data-tout>Voir toute la carte</button></div>`;
}

let choix = { id: "", mode: "", qty: 1 };
function ouvrirFiche(id) {
  const p = produit(id);
  if (!p) return;
  choix = { id, mode: p.formats[0].mode, qty: 1 };
  dessinerFiche();
  $("fiche").showModal();
  $("fiche").scrollTop = 0;
}
function dessinerFiche() {
  const p = produit(choix.id),
    f = trouverFormat(choix.id, choix.mode);
  $("fiche").innerHTML = `<button class="ferme" type="button" data-ferme aria-label="Fermer">×</button>
    <span class="visuel">${visuel(p)}</span>
    <div class="fiche-corps">
      <h2>${esc(p.nom)}</h2><p>${esc(f.label)} · <strong>${euro(f.prix)}</strong></p>
      ${p.formats.length > 1 ? `<div class="choix" style="margin-top:16px">${p.formats.map((x) => `<button type="button" data-format="${x.mode}" aria-pressed="${x.mode === choix.mode}">${esc(x.label)}<small>${euro(x.prix)}</small></button>`).join("")}</div>` : ""}
      <div class="ajout">
        <div class="qte"><button type="button" data-q="-1" aria-label="Moins">−</button><span aria-live="polite">${choix.qty}</span><button type="button" data-q="1" aria-label="Plus">+</button></div>
        <button class="btn" type="button" data-ajouter ${p.allergenes ? "" : "disabled"}>${p.allergenes ? `Ajouter · ${euro(f.prix * choix.qty)}` : "Bientôt disponible"}</button>
      </div>
      <dl style="margin-bottom:0">
        <div><dt>Allergènes</dt><dd>${p.allergenes ? esc(p.allergenes) : "En cours de vérification. Ce gâteau pourra être commandé ensuite."}</dd></div>
        ${p.jours ? `<div><dt>Conservation</dt><dd>À déguster dans les ${p.jours > 1 ? p.jours + " jours" : "24 heures"}, au frais.</dd></div>` : ""}
      </dl>
    </div>`;
}

function ajouter() {
  const p = produit(choix.id),
    f = trouverFormat(choix.id, choix.mode),
    key = `${choix.id}_${choix.mode}`;
  if (!p.allergenes) return;
  const deja = state.panier.find((i) => i.key === key);
  if (deja) deja.qty = Math.min(50, deja.qty + choix.qty);
  else
    state.panier.push({
      key,
      productId: p.id,
      name: p.nom,
      mode: choix.mode,
      formatLabel: f.label,
      partsPerWhole: p.parts,
      unitPrice: f.prix,
      qty: choix.qty,
    });
  sauver();
  $("fiche").close();
  dessinerCarte();
  toast(`${choix.qty} × ${p.nom}, ajouté au panier`);
}

const totaux = () => {
  const sous = state.panier.reduce((s, i) => s + i.unitPrice * i.qty, 0);
  const liv = state.mode === "delivery" && !(R.offerteDes && sous >= R.offerteDes) ? Number(R.frais) || 0 : 0;
  return { sous, liv, total: Math.round((sous + liv) * 100) / 100 };
};

function dessinerPanier() {
  ajusterRemise();
  const v = $("view-cart");
  if (!state.panier.length) {
    v.innerHTML = `<div class="vide"><h2>Votre panier est vide</h2><p>Choisissez vos gâteaux, puis la date qui vous arrange.</p><button class="btn" type="button" data-aller="shop">Voir la carte</button></div>`;
    return;
  }
  const t = totaux(),
    faute = (k) => (state.fautes.includes(k) ? " faute" : "");
  const bouton = (attr, val, actif, html) => `<button type="button" data-${attr}="${esc(val)}" aria-pressed="${actif}">${html}</button>`;
  v.innerHTML = `<h2 class="titre-vue">Votre panier</h2><div class="commande"><div>
    ${state.panier.map((i) => `<div class="ligne"><span class="visuel">${visuel(produit(i.productId) || { nom: i.name, categorie: "" })}</span><div><h3>${esc(i.name)}</h3><p>${esc(i.formatLabel)} · ${euro(i.unitPrice * i.qty)}</p></div><div class="qte"><button type="button" data-moins="${esc(i.key)}" aria-label="Retirer un ${esc(i.name)}">−</button><span>${i.qty}</span><button type="button" data-plus="${esc(i.key)}" aria-label="Ajouter un ${esc(i.name)}">+</button></div></div>`).join("")}
    <fieldset><legend>Retrait ou livraison</legend><div class="choix">
      ${bouton("mode", "pickup", state.mode === "pickup", "Retrait au labo<small>Gratuit</small>")}
      ${R.livraison ? bouton("mode", "delivery", state.mode === "delivery", `Livraison en Ardèche<small>${euro(R.frais)}${R.offerteDes ? `, offerte dès ${R.offerteDes}\u00a0€` : ""}</small>`) : ""}</div>
      ${state.mode === "delivery" ? `<label class="f">Adresse de livraison<input class="champ${faute("adresse")}" data-champ="adresse" autocomplete="street-address" placeholder="Rue, code postal, commune" value="${esc(state.adresse)}" /></label>` : ""}
    </fieldset>
    <fieldset><legend>Pour quel jour ?</legend>
      ${calendrier(faute("date"))}
      <div class="choix" style="margin-top:16px">${R.creneaux
        .filter(creneauPossible)
        .map((c) => bouton("creneau", c, c === state.creneau, esc(c)))
        .join(
          "",
        )}</div>${R.creneaux.every(creneauPossible) ? "" : `<p class="note">Les créneaux trop tôt pour vos gâteaux ne sont pas proposés.</p>`}
    </fieldset>
    <fieldset><legend>Une demande particulière ?</legend><textarea class="champ" data-champ="message" maxlength="300" aria-label="Demande particulière" placeholder="Prénom à inscrire, nombre de bougies, allergie…">${esc(state.message)}</textarea></fieldset>
    <fieldset><legend>Vos coordonnées</legend>
      ${state.compte ? "" : `<p class="note" style="margin:-6px 0 12px"><button type="button" class="lien" style="min-height:0" data-connexion>Me connecter ou créer un compte</button> pour les remplir automatiquement.</p>`}
      <label class="f" style="margin-top:0">Nom et prénom<input class="champ${faute("name")}" data-champ="name" autocomplete="name" value="${esc(state.client.name)}" /></label>
      <div class="deux"><label class="f">Téléphone<input class="champ${faute("phone")}" type="tel" data-champ="phone" autocomplete="tel" value="${esc(state.client.phone)}" /></label>
      <label class="f">E-mail<input class="champ${faute("email")}" type="email" data-champ="email" autocomplete="email" ${state.compte ? "readonly" : ""} value="${esc(state.client.email)}" /></label></div>
      <p class="note">Utilisées seulement pour votre commande, et gardées ${state.compte ? "dans votre compte" : "sur cet appareil"} pour la prochaine. <button type="button" class="lien" style="min-height:0;font-weight:500" data-infos>Vos données</button></p>
    </fieldset>
    <fieldset><legend>Règlement souhaité</legend><div class="choix">${PAIEMENTS.map((m) => bouton("paiement", m, m === state.paiement, esc(m))).join("")}</div>
      <p class="note">Rien n’est débité maintenant. Stella vous envoie de quoi régler après votre commande, puis lance la préparation dès réception du paiement.</p></fieldset>
  </div>
  <aside class="recap">
    <div><span>Gâteaux</span><span>${euro(t.sous)}</span></div>
    <div><span>${state.mode === "pickup" ? "Retrait au labo" : "Livraison"}</span><span>${t.liv ? euro(t.liv) : "Offert"}</span></div>
    <div class="total"><span>Total</span><span>${euro(t.total)}</span></div>
    <label class="accord${faute("accord")}"><input type="checkbox" id="accord" ${state.accord ? "checked" : ""} /><span>J’accepte les <button type="button" class="lien" data-cgv>conditions de vente</button>.</span></label>
    ${state.erreur ? `<p class="erreur" role="alert">${esc(state.erreur)}</p>` : ""}
    <button class="btn large" type="button" data-commander ${state.envoi || !R.pret ? "disabled" : ""}>${!R.pret ? "Commandes en ligne fermées" : state.envoi ? "Envoi en cours…" : "Commander avec obligation de paiement"}</button>
  </aside></div>`;
}

function calendrier(faute) {
  const [a, m] = state.mois.split("-").map(Number),
    dec = (new Date(a, m - 1, 1).getDay() + 6) % 7,
    n = new Date(a, m, 0).getDate();
  return `<div class="cal${faute}"><header><button type="button" data-mois="-1" aria-label="Mois précédent" ${state.mois <= plus(0).slice(0, 7) ? "disabled" : ""}><svg class="i" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>${new Date(a, m - 1, 1).toLocaleDateString("fr-FR", { month: "long", year: "numeric" })}<button type="button" data-mois="1" aria-label="Mois suivant" ${state.mois >= plus(180).slice(0, 7) ? "disabled" : ""}><svg class="i" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></header><div>${["lun", "mar", "mer", "jeu", "ven", "sam", "dim"].map((j) => `<span>${j}</span>`).join("")}${dec ? `<span style="grid-column:span ${dec}"></span>` : ""}${Array.from(
    { length: n },
    (_, i) => {
      const k = `${state.mois}-${String(i + 1).padStart(2, "0")}`;
      return `<button type="button" data-jour="${k}" aria-label="${joliJour(k)}" aria-pressed="${k === state.date}" ${jourPossible(k) ? "" : "disabled"}>${i + 1}</button>`;
    },
  ).join("")}</div></div>${state.date ? `<p class="note">Pour le <strong>${joliJour(state.date)}</strong></p>` : ""}`;
}

async function commander() {
  if (state.envoi) return;
  const c = { name: state.client.name.trim(), phone: state.client.phone.trim(), email: state.client.email.trim() };
  state.fautes = [];
  if (!c.name) state.fautes.push("name");
  if (c.phone.replace(/\D/g, "").length < 9) state.fautes.push("phone");
  if (!/^\S+@\S+\.\S+$/.test(c.email)) state.fautes.push("email");
  if (!state.date || !jourPossible(state.date) || !state.creneau) state.fautes.push("date");
  if (state.mode === "delivery" && state.adresse.trim().length < 8) state.fautes.push("adresse");
  if (!state.accord) state.fautes.push("accord");
  const noms = {
    name: "votre nom",
    phone: "un numéro de téléphone",
    email: "une adresse e-mail valide",
    date: "une date disponible",
    adresse: "l’adresse de livraison",
    accord: "votre accord sur les conditions de vente",
  };
  if (state.fautes.length) {
    state.erreur = "Il manque " + state.fautes.map((k) => noms[k]).join(", ") + ".";
    dessinerPanier();
    document.querySelector(".faute")?.focus();
    return;
  }
  if (R.compteObligatoire && !state.compte) {
    state.versPanier = true;
    state.erreurCompte = "";
    state.infoCompte = "Créez votre compte ou connectez-vous pour envoyer la commande. Votre panier est conservé.";
    return aller("orders");
  }
  state.erreur = "";
  state.envoi = true;
  dessinerPanier();
  // La référence est créée une seule fois et réutilisée tant que la base n'a pas répondu : jamais de commande en double
  const t = totaux(),
    resume = {
      date: state.date,
      slot: state.creneau,
      fulfillment: state.mode,
      totalTtc: t.total,
      items: state.panier.map((i) => ({ ...i })),
    };
  if (!state.attente) {
    state.attente = { id: nouvelleReference(), ...resume };
    sauver();
  }
  const partie = state.attente;
  let r = null;
  if (sb)
    try {
      const { data, error } = await sb.rpc("passer_commande", {
        c: {
          id: partie.id,
          date: state.date,
          creneau: state.creneau,
          nom: c.name,
          tel: c.phone,
          mail: c.email,
          livraison: state.mode === "delivery",
          adresse: state.mode === "delivery" ? state.adresse.trim() : "",
          paiement: state.paiement,
          message: state.message.trim(),
          total: t.total,
          articles: state.panier.map((i) => ({ recipeId: i.productId, mode: i.mode === "whole" ? "whole" : "indiv", qty: i.qty })),
        },
      });
      if (error) throw error;
      r = data;
    } catch (e) {
      console.error(e);
    }
  state.envoi = false;
  if (!r) {
    state.erreur =
      "Pas de réponse. Vérifiez votre connexion et renvoyez : même si la commande était déjà partie, elle ne sera pas comptée deux fois.";
    dessinerPanier();
    return;
  }
  if (r.erreur) {
    state.attente = null;
    sauver();
    if (["prix", "produit", "date", "creneau", "complet", "fermee", "livraison"].includes(r.erreur)) await chargerCarte();
    state.erreur = REFUS[r.erreur] || REFUS.autre;
    dessinerPanier();
    return;
  }
  // La première tentative était bien arrivée : c'est elle qui compte, même si le panier a changé depuis
  const garde = r.deja ? partie : { id: partie.id, ...resume },
    change =
      r.deja &&
      JSON.stringify([partie.date, partie.slot, partie.fulfillment, partie.items]) !==
        JSON.stringify([resume.date, resume.slot, resume.fulfillment, resume.items]);
  state.merci = { id: garde.id, date: garde.date, creneau: garde.slot, mode: garde.fulfillment, change };
  state.commandes.unshift({ ...garde, totalTtc: r.total });
  state.attente = null;
  state.accord = false;
  if (!change) {
    state.panier = [];
    state.message = "";
  }
  sauver();
  await garderCoordonnees();
  await lireCommandes();
  aller("orders");
}
const REFUS = {
  prix: "Un prix vient de changer. Vérifiez le nouveau total, puis renvoyez.",
  produit: "Un gâteau n’est plus disponible. Vérifiez votre panier.",
  date: "Cette date n’est plus disponible. Choisissez-en une autre.",
  creneau: "Ce créneau n’est pas possible pour ces gâteaux. Choisissez-en un autre.",
  complet: "Il ne reste plus assez de place ce jour-là. Choisissez une autre date.",
  livraison: "La livraison n’est pas possible à cette adresse. Vérifiez-la ou choisissez le retrait.",
  coordonnees: "Vérifiez votre nom, votre téléphone et votre e-mail.",
  fermee: "Les commandes en ligne sont fermées pour le moment.",
  trop: "Trop de commandes envoyées en peu de temps. Réessayez dans une heure ou contactez Stella.",
  autre: "Votre commande n’a pas pu être acceptée. Contactez Stella.",
};
function nouvelleReference() {
  return "CMD-" + [...crypto.getRandomValues(new Uint8Array(10))].map((x) => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[x % 32]).join("");
}
// Le client garde une trace écrite de sa commande
function recapMail(o) {
  const v = R.vendeur || {},
    l = [
      `Commande ${o.id}`,
      `Pour le ${joliJour(o.date)}, ${o.slot}`,
      o.fulfillment === "pickup" ? "Retrait au labo" : "Livraison",
      "",
      ...o.items.map((i) => `${i.qty} x ${i.name} (${i.formatLabel}) : ${euro(i.unitPrice * i.qty)}`),
      "",
      `Total : ${euro(o.totalTtc)}`,
      "",
      ...conditions().map(([a, b]) => `${a}\n${b}\n`),
    ];
  return `mailto:${encodeURIComponent(state.client.email)}?subject=${encodeURIComponent(`Votre commande ${o.id}${v.nom ? ", " + v.nom : ""}`)}&body=${encodeURIComponent(l.join("\n").slice(0, 6000))}`;
}

// ===== Compte client =====
const toutesMesCommandes = () => {
  const vues = new Set(state.miennes.map((o) => o.id));
  return [...state.miennes, ...state.commandes.filter((o) => !vues.has(o.id))].sort((a, b) => String(b.date).localeCompare(String(a.date)));
};
// Commande lue en ligne, remise au format de la boutique
function depuisBase(o) {
  return {
    id: o.id,
    date: String(o.date || "").slice(0, 10),
    slot: o.creneau || "",
    fulfillment: o.livraison ? "delivery" : "pickup",
    totalTtc: Number(o.total) || 0,
    payee: !!o.payee,
    items: (Array.isArray(o.articles) ? o.articles : []).map((a) => {
      const mode = a.mode === "whole" ? "whole" : "individual",
        f = trouverFormat(a.recipeId, mode);
      return {
        productId: a.recipeId,
        name: a.name,
        mode,
        qty: Number(a.qty) || 1,
        unitPrice: Number(a.unitTtc) || 0,
        partsPerWhole: a.partsPerWhole,
        formatLabel: f ? f.label : mode === "whole" ? "Gâteau entier" : "Individuel",
      };
    }),
  };
}
async function lireCommandes() {
  if (!state.compte) return;
  try {
    const refs = state.commandes.map((o) => o.id).filter((id) => /^CMD-[A-Z0-9]{10,}$/.test(id));
    if (refs.length) await sb.rpc("rattacher_commandes", { refs });
    const { data, error } = await sb.rpc("mes_commandes");
    if (error) throw error;
    state.miennes = data.map(depuisBase);
    state.infoCompte = "";
    // Ce qui est dans le compte n'a plus besoin d'être gardé sur l'appareil
    const vues = new Set(state.miennes.map((o) => o.id));
    state.commandes = state.commandes.filter((o) => !vues.has(o.id));
  } catch (e) {
    console.error(e);
    state.infoCompte = "Vos commandes ne se chargent pas. Vérifiez votre connexion, puis rouvrez cette page.";
  }
  sauver();
}
function prendreCompte(utilisateur) {
  state.compte = utilisateur;
  if (!utilisateur) return;
  const d = utilisateur.user_metadata || {};
  state.client = { name: d.nom || state.client.name, phone: d.tel || state.client.phone, email: utilisateur.email };
  if (d.adresse) state.adresse = d.adresse;
}
async function garderCoordonnees() {
  if (!state.compte) return true;
  const data = { nom: state.client.name.trim(), tel: state.client.phone.trim(), adresse: state.adresse.trim() };
  try {
    const r = await sb.auth.updateUser({ data });
    if (r.error) return false;
    if (r.data && r.data.user) state.compte = r.data.user;
    return true;
  } catch (e) {
    return false;
  }
}
function toutOublier() {
  state.commandes = [];
  state.miennes = [];
  state.client = { name: "", phone: "", email: "" };
  state.adresse = "";
  state.merci = null;
  state.compte = null;
  state.attente = null;
  state.formulaire = "entrer";
  sauver();
}
async function initCompte() {
  if (!sb) return;
  sb.auth.onAuthStateChange((evenement, s) => {
    if (evenement === "PASSWORD_RECOVERY") {
      prendreCompte(s.user);
      state.formulaire = "nouveau";
      aller("orders");
    } else if (evenement === "SIGNED_OUT" && state.compte) {
      toutOublier();
      dessiner();
    }
  });
  try {
    const s = (await sb.auth.getSession()).data.session;
    if (s) prendreCompte(s.user);
  } catch (e) {}
}
const ERREURS_COMPTE = [
  [/invalid login/i, "E-mail ou mot de passe incorrect."],
  [/already registered|already exists/i, "Un compte existe déjà avec cet e-mail. Connectez-vous."],
  [/password/i, "Choisissez un mot de passe plus long, avec au moins 8 caractères."],
  [/rate limit|too many|seconds/i, "Trop d’essais. Patientez quelques minutes."],
  [/not confirmed/i, "Confirmez d’abord votre adresse avec le lien reçu par e-mail."],
  [
    /not authorized|sending|signups? not allowed/i,
    "Ce n’est pas possible pour le moment. Vous pouvez commander sans compte, ou contacter Stella.",
  ],
];
async function envoyerCompte(form) {
  if (state.occupe) return;
  const v = Object.fromEntries(new FormData(form)),
    mode = state.formulaire;
  for (const k of ["name", "phone", "email"]) if (v[k] !== undefined) state.client[k] = v[k].trim();
  state.erreurCompte = "";
  state.infoCompte = "";
  if ((mode === "creer" || mode === "nouveau") && v.pass.length < 8) {
    state.erreurCompte = "Le mot de passe doit faire au moins 8 caractères.";
    return dessinerCommandes();
  }
  state.occupe = true;
  form.querySelector("button[type=submit]").disabled = true;
  try {
    if (!sb) throw new Error("connexion");
    const email = state.client.email;
    let r;
    if (mode === "creer")
      r = await sb.auth.signUp({
        email,
        password: v.pass,
        options: { data: { nom: state.client.name, tel: state.client.phone, adresse: state.adresse.trim() } },
      });
    else if (mode === "entrer") r = await sb.auth.signInWithPassword({ email, password: v.pass });
    else if (mode === "oubli") r = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin });
    else r = await sb.auth.updateUser({ password: v.pass });
    if (r.error) throw r.error;
    if (mode === "oubli") {
      state.infoCompte = "Si un compte existe avec cet e-mail, un lien vient de partir. Pensez à regarder les indésirables.";
      state.formulaire = "entrer";
    } else if (mode === "nouveau") {
      state.formulaire = "entrer";
      toast("Mot de passe changé");
      await lireCommandes();
    } else if (r.data.session) {
      prendreCompte(r.data.session.user);
      await lireCommandes();
      toast(mode === "creer" ? "Votre compte est créé" : "Vous êtes connecté");
      if (state.versPanier && state.panier.length) {
        state.versPanier = false;
        state.occupe = false;
        return aller("cart");
      }
    } else {
      state.infoCompte = "Un e-mail vient de partir : ouvrez son lien pour activer votre compte, puis connectez-vous.";
      state.formulaire = "entrer";
    }
  } catch (e) {
    const t = String((e && e.message) || "");
    state.erreurCompte = (ERREURS_COMPTE.find(([r]) => r.test(t)) || [0, "Pas de réponse. Vérifiez votre connexion et réessayez."])[1];
  }
  state.occupe = false;
  dessiner();
}
function formulaireCompte() {
  const m = state.formulaire,
    c = state.client,
    ch = (l, nom, type, auto, val = "") =>
      `<label class="f">${l}<input class="champ" name="${nom}" type="${type}" autocomplete="${auto}" value="${esc(val)}" required ${nom === "pass" && m !== "entrer" ? 'minlength="8"' : ""} /></label>`;
  const T = {
    creer: ["Créer mon compte", "Retrouvez vos commandes sur tous vos appareils et recommandez en un geste."],
    entrer: ["Me connecter", "Retrouvez vos commandes et vos coordonnées."],
    oubli: ["Mot de passe oublié", "Indiquez votre e-mail pour recevoir un lien."],
    nouveau: ["Nouveau mot de passe", "Choisissez votre nouveau mot de passe."],
  }[m];
  const lien = (f, t) => `<button type="button" class="lien" data-form="${f}">${t}</button>`;
  return `<form class="compte-carte" id="formCompte"><h2>${T[0]}</h2><p>${T[1]}</p>
    ${m === "creer" ? ch("Nom et prénom", "name", "text", "name", c.name) + ch("Téléphone", "phone", "tel", "tel", c.phone) : ""}
    ${m === "nouveau" ? "" : ch("E-mail", "email", "email", "username", c.email)}
    ${m === "oubli" ? "" : ch(m === "entrer" ? "Mot de passe" : "Mot de passe (8 caractères minimum)", "pass", "password", m === "entrer" ? "current-password" : "new-password")}
    ${state.infoCompte ? `<p class="note" role="status">${esc(state.infoCompte)}</p>` : ""}${state.erreurCompte ? `<p class="erreur" role="alert">${esc(state.erreurCompte)}</p>` : ""}
    <button class="btn" type="submit">${{ creer: "Créer mon compte", entrer: "Me connecter", oubli: "Recevoir le lien", nouveau: "Enregistrer" }[m]}</button>
    <div class="compte-pied">${m === "creer" ? lien("entrer", "J’ai déjà un compte") : m === "nouveau" ? "" : lien("creer", "Créer un compte")}${m === "entrer" ? lien("oubli", "Mot de passe oublié") : m === "oubli" ? lien("entrer", "Me connecter") : ""}</div>
    ${m === "creer" ? `<p class="note">Facultatif : vous pouvez aussi commander sans compte.</p>` : ""}</form>`;
}
const resumeArticles = (o) => (o.items || []).map((i) => `${i.qty} × ${esc(i.name)}${i.mode === "whole" ? " (entier)" : ""}`).join(", ");

function dessinerCommandes() {
  const m = state.merci,
    c = state.compte,
    l = toutesMesCommandes(),
    recu = m && l.find((o) => o.id === m.id);
  const historique = l.length
    ? `<h2 class="titre-vue">Mes commandes</h2>${l.map((o) => `<article class="passee"><header><h3>${esc(joliJour(o.date))}</h3><strong>${euro(o.totalTtc)}</strong></header><p>${resumeArticles(o)}<br>${esc(o.id)}</p><button class="btn creux" type="button" data-refaire="${esc(o.id)}">Commander à nouveau</button></article>`).join("")}`
    : c
      ? `<div class="vide"><h2>Pas encore de commande</h2><p>Vos commandes apparaîtront ici, sur tous vos appareils.</p><button class="btn" type="button" data-aller="shop">Voir la carte</button></div>`
      : "";
  $("view-orders").innerHTML =
    (m
      ? `<div class="merci" role="status"><h2>Merci, c’est bien reçu !</h2><p>Commande <strong>${esc(m.id)}</strong>, ${m.mode === "pickup" ? "à retirer" : "livrée"} ${esc(joliJour(m.date))}, ${esc(m.creneau)}. Stella vous recontacte pour confirmer et pour le règlement.</p>${m.change ? "<p><strong>Votre premier envoi était bien arrivé.</strong> C’est lui qui est enregistré. Contactez Stella pour le modifier : votre nouveau panier est conservé.</p>" : ""}${recu ? `<p><a href="${esc(recapMail(recu))}" style="color:inherit">M’envoyer le récapitulatif par e-mail</a></p>` : ""}</div>`
      : "") +
    (c && state.formulaire !== "nouveau"
      ? `<div class="compte-carte"><h2>Bonjour ${esc(String(state.client.name || "").split(" ")[0])}</h2><p>${esc(c.email)}</p>${state.infoCompte ? `<p class="note" role="status">${esc(state.infoCompte)}</p>` : ""}<div class="compte-pied"><button type="button" class="lien" data-coordonnees>Mes coordonnées</button><button type="button" class="lien" data-deconnexion>Me déconnecter</button></div>${
          state.coordonnees
            ? `<form id="formCoord"><label class="f">Nom et prénom<input class="champ" name="name" autocomplete="name" required value="${esc(state.client.name)}" /></label><label class="f">Téléphone<input class="champ" name="phone" type="tel" autocomplete="tel" value="${esc(state.client.phone)}" /></label><label class="f">Adresse de livraison<input class="champ" name="adresse" autocomplete="street-address" value="${esc(state.adresse)}" /></label><button class="btn" type="submit">Enregistrer</button></form><button type="button" class="lien" style="color:var(--rouge);margin-top:12px" data-fermer-compte>Supprimer mon compte</button>`
            : ""
        }</div>`
      : formulaireCompte()) +
    historique +
    (!c && state.commandes.length
      ? `<button class="lien" type="button" style="margin-top:20px" data-oublier>Effacer mes informations de cet appareil</button>`
      : "");
}
// En haut de la carte : reprendre la dernière commande
function dessinerRappel() {
  const o = toutesMesCommandes().find((x) => (x.items || []).some((i) => trouverFormat(i.productId, i.mode)));
  $("rappel").innerHTML =
    o && state.chargement === "ok" && !state.panier.length
      ? `<div class="rappel"><div><h2>Comme la dernière fois ?</h2><p>${resumeArticles(o)}</p></div><button class="btn" type="button" data-refaire="${esc(o.id)}">Commander à nouveau</button></div>`
      : "";
}

function refaire(id) {
  const o = toutesMesCommandes().find((x) => x.id === id);
  if (!o) return;
  let manquants = 0;
  o.items.forEach((i) => {
    const f = trouverFormat(i.productId, i.mode);
    if (!f || !produit(i.productId).allergenes) {
      manquants++;
      return;
    }
    const key = `${i.productId}_${i.mode}`,
      deja = state.panier.find((x) => x.key === key);
    if (deja) deja.qty = Math.min(50, deja.qty + i.qty);
    else state.panier.push({ ...i, key, unitPrice: f.prix, formatLabel: f.label });
  });
  sauver();
  aller("cart");
  if (manquants) toast(manquants > 1 ? "Certains gâteaux ne sont plus à la carte" : "Un gâteau n’est plus à la carte");
}

function aller(vue) {
  if (state.vue === "orders" && vue !== "orders") state.merci = null;
  state.vue = vue;
  $("toast").hidden = true;
  dessiner();
  window.scrollTo(0, 0);
}
function dessiner() {
  for (const v of ["shop", "cart", "orders"]) $("view-" + v).hidden = v !== state.vue;
  document
    .querySelectorAll("[data-nav]")
    .forEach((b) => (b.dataset.nav === state.vue ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current")));
  $("accueil").hidden = state.vue !== "shop";
  sauver();
  ({ shop: dessinerCarte, cart: dessinerPanier, orders: dessinerCommandes })[state.vue]();
}
let minuteur;
function toast(msg) {
  const t = $("toast");
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(minuteur);
  minuteur = setTimeout(() => {
    t.hidden = true;
  }, 3500);
}

document.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) {
    if (e.target.tagName === "DIALOG") e.target.close();
    return;
  }
  const d = b.dataset;
  if (d.nav || d.aller) aller(d.nav || d.aller);
  else if ("cgv" in d) $("cgv").showModal();
  else if (b.id === "infosBtn" || "infos" in d) $("infos").showModal();
  else if (d.jour) {
    state.date = d.jour;
    state.fautes = state.fautes.filter((x) => x !== "date");
    sauver();
    dessinerPanier();
  } else if (d.mois) {
    const [a, m] = state.mois.split("-").map(Number);
    state.mois = cle(new Date(a, m - 1 + Number(d.mois), 1)).slice(0, 7);
    dessinerPanier();
  } else if ("ferme" in d) b.closest("dialog").close();
  else if (d.cat) {
    state.categorie = d.cat;
    dessinerCarte();
  } else if ("recharger" in d) chargerCarte();
  else if ("tout" in d) {
    state.categorie = "Tout";
    state.recherche = $("recherche").value = "";
    dessinerCarte();
  } else if (d.ouvrir) ouvrirFiche(d.ouvrir);
  else if (d.format) {
    choix.mode = d.format;
    dessinerFiche();
  } else if (d.q) {
    choix.qty = Math.min(50, Math.max(1, choix.qty + Number(d.q)));
    dessinerFiche();
  } else if ("ajouter" in d) ajouter();
  else if (d.plus || d.moins) {
    const i = state.panier.find((x) => x.key === (d.plus || d.moins));
    if (i) {
      i.qty = Math.min(50, i.qty + (d.plus ? 1 : -1));
      if (i.qty < 1) state.panier = state.panier.filter((x) => x !== i);
      sauver();
      dessinerPanier();
    }
  } else if (d.mode) {
    state.mode = d.mode;
    sauver();
    dessinerPanier();
  } else if (d.creneau) {
    state.creneau = d.creneau;
    sauver();
    dessinerPanier();
  } else if (d.paiement) {
    state.paiement = d.paiement;
    sauver();
    dessinerPanier();
  } else if ("commander" in d) commander();
  else if ("oublier" in d) {
    if (confirm("Effacer vos coordonnées et votre historique de cet appareil ? Vos commandes en cours ne sont pas annulées.")) {
      state.commandes = [];
      state.client = { name: "", phone: "", email: "" };
      state.adresse = "";
      state.merci = null;
      state.attente = null;
      state.message = "";
      sauver();
      dessiner();
    }
  } else if (d.refaire) refaire(d.refaire);
  else if ("connexion" in d) {
    state.versPanier = true;
    aller("orders");
  } else if (d.form) {
    state.client.email = document.querySelector("#formCompte [name=email]")?.value.trim() || state.client.email;
    state.formulaire = d.form;
    state.erreurCompte = state.infoCompte = "";
    dessinerCommandes();
  } else if ("coordonnees" in d) {
    state.coordonnees = !state.coordonnees;
    dessinerCommandes();
  } else if ("deconnexion" in d) quitterCompte();
  else if ("fermerCompte" in d) fermerCompte();
});
async function quitterCompte() {
  try {
    await sb.auth.signOut();
  } catch (e) {}
  toutOublier();
  dessiner();
  toast("Vous êtes déconnecté");
}
async function fermerCompte() {
  if (!confirm("Supprimer votre compte ? Vous ne retrouverez plus votre historique. Vos commandes en cours ne sont pas annulées.")) return;
  try {
    const { error } = await sb.rpc("supprimer_mon_compte");
    if (error) throw error;
  } catch (e) {
    return toast("Le compte n’a pas pu être supprimé. Réessayez ou contactez Stella.");
  }
  await quitterCompte();
  toast("Votre compte est supprimé");
}
document.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (e.target.id === "formCompte") envoyerCompte(e.target);
  if (e.target.id === "formCoord") {
    const v = Object.fromEntries(new FormData(e.target));
    state.client.name = v.name.trim();
    state.client.phone = v.phone.trim();
    state.adresse = v.adresse.trim();
    state.coordonnees = false;
    sauver();
    const garde = await garderCoordonnees();
    dessiner();
    toast(garde ? "Coordonnées enregistrées" : "Gardées sur cet appareil seulement. Réessayez avec une meilleure connexion.");
  }
});
document.addEventListener("input", (e) => {
  if (e.target.id === "accord") {
    state.accord = e.target.checked;
    state.fautes = state.fautes.filter((x) => x !== "accord");
    e.target.closest("label").classList.remove("faute");
    return;
  }
  if (e.target.id === "recherche") {
    state.recherche = e.target.value;
    dessinerCarte();
    return;
  }
  const k = e.target.dataset.champ;
  if (!k) return;
  if (k === "date") state.date = e.target.value;
  else if (k === "adresse" || k === "message") state[k] = e.target.value;
  else state.client[k] = e.target.value;
  e.target.classList.remove("faute");
  state.fautes = state.fautes.filter((x) => x !== k);
  sauver();
});

state.mois = plus(0).slice(0, 7);
charger();
dessiner();
initCompte().then(chargerCarte);
