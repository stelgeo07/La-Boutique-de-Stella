window.STELLA_CFG = {
  url: "https://jzzdfbuxvdjhnuylnqwg.supabase.co",
  anonKey: "sb_publishable_i5dcreoGPMs9N-hqH7IyHg_At8uX1WK",
  tables: {
    recettes: "recettes_catalogue",
    commandes: "commandes_atelier"
  }
};

function stellaHeaders() {
  return {
    apikey: window.STELLA_CFG.anonKey,
    Authorization: `Bearer ${window.STELLA_CFG.anonKey}`,
    "Content-Type": "application/json"
  };
}

// Normalise une recette venant de l'application Atelier ou de Supabase
window.stellaNormaliserRecette = function (r) {
  const prixEntier = r.prix_entier ?? r.prixEntier ?? r.prixParticulierEntier ?? null;
  const prixPart = r.prix_part ?? r.prixPart ?? r.prixParticulierPart ?? null;
  const prixIndividuel = r.prix_individuel ?? r.prixIndividuel ?? r.prixParticulierIndividuel ?? null;

  return {
    id: String(r.id || r.nom || "").trim().toLowerCase().replace(/\s+/g, "-"),
    nom: r.nom || r.titre || "Création sans nom",
    categorie: r.categorie || "Pâtisserie",
    description: r.description || "",
    allergenes: Array.isArray(r.allergenes)
      ? r.allergenes
      : String(r.allergenes || "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
    image_url: r.image_url || r.imageUrl || "",
    disponible_entier: r.disponible_entier ?? r.disponibleEntier ?? (prixEntier != null && Number(prixEntier) > 0),
    disponible_part: r.disponible_part ?? r.disponiblePart ?? (prixPart != null && Number(prixPart) > 0),
    disponible_individuel:
      r.disponible_individuel ?? r.disponibleIndividuel ?? (prixIndividuel != null && Number(prixIndividuel) > 0),
    prix_entier: prixEntier != null && prixEntier !== "" ? Number(prixEntier) : null,
    prix_part: prixPart != null && prixPart !== "" ? Number(prixPart) : null,
    prix_individuel: prixIndividuel != null && prixIndividuel !== "" ? Number(prixIndividuel) : null,
    parts_par_gateau:
      (r.parts_par_gateau ?? r.partsParGateau) != null && (r.parts_par_gateau ?? r.partsParGateau) !== ""
        ? Number(r.parts_par_gateau ?? r.partsParGateau)
        : null,
    prix_revient_atelier:
      (r.prix_revient_atelier ?? r.prixRevientAtelier) != null &&
      (r.prix_revient_atelier ?? r.prixRevientAtelier) !== ""
        ? Number(r.prix_revient_atelier ?? r.prixRevientAtelier)
        : null,
    marge_ttc:
      (r.marge_ttc ?? r.margeTTC) != null && (r.marge_ttc ?? r.margeTTC) !== ""
        ? Number(r.marge_ttc ?? r.margeTTC)
        : null,
    updated_at: new Date().toISOString()
  };
};

// Publie ou met à jour une recette dans recettes_catalogue (visible dans la boutique)
window.stellaPublierRecette = async function (recetteBrute) {
  const row = window.stellaNormaliserRecette(recetteBrute);
  const endpoint = `${window.STELLA_CFG.url}/rest/v1/${window.STELLA_CFG.tables.recettes}`;
  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      ...stellaHeaders(),
      Prefer: "resolution=merge-duplicates,return=representation"
    },
    body: JSON.stringify(row)
  });
  if (!res.ok) throw new Error(`Erreur publication recette (${res.status})`);
  return res.json();
};

// Supprime une recette de recettes_catalogue
window.stellaSupprimerRecette = async function (id) {
  const endpoint = `${window.STELLA_CFG.url}/rest/v1/${window.STELLA_CFG.tables.recettes}?id=eq.${encodeURIComponent(id)}`;
  const res = await fetch(endpoint, {
    method: "DELETE",
    headers: stellaHeaders()
  });
  if (!res.ok) throw new Error(`Erreur suppression recette (${res.status})`);
};

// Lit toutes les recettes du catalogue
window.stellaLireRecettes = async function () {
  const endpoint = `${window.STELLA_CFG.url}/rest/v1/${window.STELLA_CFG.tables.recettes}?select=*&order=nom.asc`;
  const res = await fetch(endpoint, { headers: stellaHeaders() });
  if (!res.ok) throw new Error(`Erreur lecture catalogue (${res.status})`);
  return res.json();
};

// Enregistre une commande passée dans la boutique
window.stellaCreerCommande = async function (commande) {
  const endpoint = `${window.STELLA_CFG.url}/rest/v1/${window.STELLA_CFG.tables.commandes}`;
  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      ...stellaHeaders(),
      Prefer: "resolution=merge-duplicates,return=representation"
    },
    body: JSON.stringify(commande)
  });
  if (!res.ok) throw new Error(`Erreur création commande (${res.status})`);
  return res.json();
};

// Lit les commandes pour le planning atelier (optionnellement filtrées par date souhaitée)
window.stellaLireCommandes = async function (dateISO) {
  const filtre = dateISO ? `&date_souhaitee=eq.${encodeURIComponent(dateISO)}` : "";
  const endpoint = `${window.STELLA_CFG.url}/rest/v1/${window.STELLA_CFG.tables.commandes}?select=*${filtre}&order=date_souhaitee.asc,created_at.desc`;
  const res = await fetch(endpoint, { headers: stellaHeaders() });
  if (!res.ok) throw new Error(`Erreur lecture commandes (${res.status})`);
  return res.json();
};

// Met à jour le statut de règlement ou de fabrication d'une commande côté atelier
window.stellaMajCommande = async function (id, patch) {
  const endpoint = `${window.STELLA_CFG.url}/rest/v1/${window.STELLA_CFG.tables.commandes}?id=eq.${encodeURIComponent(id)}`;
  const res = await fetch(endpoint, {
    method: "PATCH",
    headers: {
      ...stellaHeaders(),
      Prefer: "return=representation"
    },
    body: JSON.stringify(patch)
  });
  if (!res.ok) throw new Error(`Erreur mise à jour commande (${res.status})`);
  return res.json();
};
