const BASE_URL = "/api";

async function verifierReponse(reponse) {
  if (!reponse.ok) {
    let message = `Erreur ${reponse.status}`;
    try {
      const corps = await reponse.json();
      message = corps.erreur || corps.message || message;
    } catch {
      // Response body is not JSON, keep default message
    }
    throw new Error(message);
  }
}

async function traiterReponse(reponse) {
  await verifierReponse(reponse);
  if (reponse.status === 204) {
    return null;
  }
  return reponse.json();
}

async function appel(chemin, options = {}) {
  const reponse = await fetch(`${BASE_URL}${chemin}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  return traiterReponse(reponse);
}

// Pour les réponses qui sont des fichiers (ex. CSV) et non du JSON.
async function telecharger(chemin) {
  const reponse = await fetch(`${BASE_URL}${chemin}`);
  await verifierReponse(reponse);
  return reponse.blob();
}

// Construit la chaîne de requête (?a=1&b=2) en ignorant les valeurs vides.
function construireQuery(parametres = {}) {
  const query = new URLSearchParams();
  Object.entries(parametres).forEach(([cle, valeur]) => {
    if (valeur !== undefined && valeur !== null && valeur !== "") {
      query.set(cle, valeur);
    }
  });
  const texte = query.toString();
  return texte ? `?${texte}` : "";
}

export const api = {
  // Locaux
  listerLocaux: () => appel('/locaux'),
  trouverLocal: (id) => appel(`/locaux/${id}`),

  // Postes
  listerPostes: (localId) => appel(localId ? `/postes?localId=${localId}` : '/postes'),
  trouverPoste: (id) => appel(`/postes/${id}`),

  // Incidents
  // filtres : { recherche, localId, priorite, statut, dateDebut, dateFin } (tous optionnels)
  listerIncidents: (filtres) => appel(`/incidents${construireQuery(filtres)}`),
  exporterIncidents: (filtres) => telecharger(`/incidents/export${construireQuery(filtres)}`),
  trouverIncident: (id) => appel(`/incidents/${id}`),
  listerHistoriqueIncident: (id) => appel(`/incidents/${id}/historique`),
  creerIncident: (donnees) =>
    appel('/incidents', { method: 'POST', body: JSON.stringify(donnees) }),
  changerStatutIncident: (id, statut) =>
    appel(`/incidents/${id}/statut`, { method: 'PATCH', body: JSON.stringify({ statut }) }),
  assignerTechnicien: (id, technicien) =>
    appel(`/incidents/${id}/assigner`, { method: 'PATCH', body: JSON.stringify({ technicien }) }),
  // Statistiques
  listerStatistiquesLocaux: () => appel('/statistiques/locaux'),
  trouverStatistiquesLocal: (localId) => appel(`/statistiques/locaux/${localId}`),
};
