import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "./client";

// Fabrique une fausse réponse fetch avec un corps JSON et un code HTTP.
function reponseJson(corps, statut = 200) {
  return { ok: statut >= 200 && statut < 300, status: statut, json: () => Promise.resolve(corps) };
}

describe("api client", () => {
  let fetchMock;

  // Avant chaque test, on remplace fetch par un faux pour ne faire aucun vrai appel réseau.
  beforeEach(() => {
    fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
  });

  // Vérifie, pour chaque méthode de lecture, l'URL appelée (avec et sans filtre localId) et les en-têtes JSON.
  it.each([
    ["listerLocaux", [], "/api/locaux"],
    ["trouverLocal", [3], "/api/locaux/3"],
    ["listerPostes", [], "/api/postes"],
    ["listerPostes", [2], "/api/postes?localId=2"],
    ["trouverPoste", [5], "/api/postes/5"],
    ["listerIncidents", [], "/api/incidents"],
    ["trouverIncident", [7], "/api/incidents/7"],
    ["listerHistoriqueIncident", [7], "/api/incidents/7/historique"],
    ["listerStatistiquesLocaux", [], "/api/statistiques/locaux"],
    ["trouverStatistiquesLocal", [1], "/api/statistiques/locaux/1"],
  ])("%s appelle la bonne URL en GET", async (methode, args, url) => {
    fetchMock.mockResolvedValue(reponseJson({ ok: true }));
    const resultat = await api[methode](...args);
    expect(resultat).toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledWith(
      url,
      expect.objectContaining({ headers: { "Content-Type": "application/json" } }),
    );
  });

  // Tous les filtres sont transmis en paramètres de requête, dans l'ordre fourni.
  it("listerIncidents transmet les filtres en paramètres de requête", async () => {
    fetchMock.mockResolvedValue(reponseJson([]));
    await api.listerIncidents({
      recherche: "ecran",
      localId: "2",
      priorite: "HAUTE",
      statut: "EN_COURS",
      dateDebut: "2026-06-01",
      dateFin: "2026-06-30",
    });
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/incidents?recherche=ecran&localId=2&priorite=HAUTE&statut=EN_COURS&dateDebut=2026-06-01&dateFin=2026-06-30",
      expect.anything(),
    );
  });

  // Les filtres vides, null ou indéfinis ne doivent pas apparaître dans l'URL.
  it("listerIncidents ignore les filtres vides", async () => {
    fetchMock.mockResolvedValue(reponseJson([]));
    await api.listerIncidents({
      recherche: "",
      localId: null,
      priorite: undefined,
      statut: "OUVERT",
    });
    expect(fetchMock).toHaveBeenCalledWith("/api/incidents?statut=OUVERT", expect.anything());
  });

  // Aucun filtre réellement renseigné : l'URL reste celle de la liste complète.
  it("listerIncidents sans filtre renseigné n'ajoute pas de point d'interrogation", async () => {
    fetchMock.mockResolvedValue(reponseJson([]));
    await api.listerIncidents({ recherche: "", statut: "" });
    expect(fetchMock).toHaveBeenCalledWith("/api/incidents", expect.anything());
  });

  // Les caractères spéciaux de la recherche (accents, espaces) sont encodés.
  it("listerIncidents encode les caractères spéciaux de la recherche", async () => {
    fetchMock.mockResolvedValue(reponseJson([]));
    await api.listerIncidents({ recherche: "écran noir & clavier" });
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/incidents?recherche=%C3%A9cran+noir+%26+clavier",
      expect.anything(),
    );
  });

  // Vérifie que la création d'un incident envoie un POST avec les données sérialisées en JSON.
  it("creerIncident envoie un POST avec le corps JSON", async () => {
    fetchMock.mockResolvedValue(reponseJson({ id: 1 }, 201));
    const donnees = { description: "Panne", priorite: "HAUTE", posteId: 4 };
    await api.creerIncident(donnees);
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/incidents",
      expect.objectContaining({ method: "POST", body: JSON.stringify(donnees) }),
    );
  });

  // Vérifie que le changement de statut envoie un PATCH sur /statut avec le nouveau statut.
  it("changerStatutIncident envoie un PATCH avec le statut", async () => {
    fetchMock.mockResolvedValue(reponseJson({ id: 1 }));
    await api.changerStatutIncident(1, "RESOLU");
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/incidents/1/statut",
      expect.objectContaining({ method: "PATCH", body: JSON.stringify({ statut: "RESOLU" }) }),
    );
  });

  // Vérifie que l'assignation envoie un PATCH sur /assigner avec le nom du technicien.
  it("assignerTechnicien envoie un PATCH avec le technicien", async () => {
    fetchMock.mockResolvedValue(reponseJson({ id: 1 }));
    await api.assignerTechnicien(1, "Marie");
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/incidents/1/assigner",
      expect.objectContaining({ method: "PATCH", body: JSON.stringify({ technicien: "Marie" }) }),
    );
  });

  // Vérifie qu'une réponse 204 (sans contenu) retourne null sans essayer de lire le corps.
  it("retourne null pour une réponse 204", async () => {
    fetchMock.mockResolvedValue({ ok: true, status: 204, json: vi.fn() });
    await expect(api.listerLocaux()).resolves.toBeNull();
  });

  // Vérifie qu'une erreur HTTP reprend le message renvoyé par le serveur.
  it("lève une erreur avec le message du serveur", async () => {
    fetchMock.mockResolvedValue(reponseJson({ message: "Local introuvable" }, 404));
    await expect(api.trouverLocal(99)).rejects.toThrow("Local introuvable");
  });

  // Vérifie le message par défaut « Erreur <code> » quand le JSON d'erreur n'a pas de champ message.
  it("utilise un message par défaut si le corps n'a pas de message", async () => {
    fetchMock.mockResolvedValue(reponseJson({}, 400));
    await expect(api.listerLocaux()).rejects.toThrow("Erreur 400");
  });

  // Le backend renvoie son message d'erreur dans le champ « erreur » (voir GestionnaireErreurs).
  it("lève une erreur avec le champ erreur renvoyé par le backend", async () => {
    fetchMock.mockResolvedValue(
      reponseJson({ erreur: "La date de début doit précéder la date de fin" }, 400),
    );
    await expect(api.listerIncidents({ dateDebut: "2026-06-20" })).rejects.toThrow(
      "La date de début doit précéder la date de fin",
    );
  });

  // Vérifie le même message par défaut quand le corps d'erreur n'est pas du JSON valide.
  it("utilise un message par défaut si le corps n'est pas du JSON", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 500,
      json: () => Promise.reject(new SyntaxError("pas du JSON")),
    });
    await expect(api.listerLocaux()).rejects.toThrow("Erreur 500");
  });

  // L'export CSV retourne le fichier brut et transmet les filtres renseignés.
  it("exporterIncidents retourne un Blob avec les filtres dans l'URL", async () => {
    const fichier = new Blob(["csv"]);
    fetchMock.mockResolvedValue({ ok: true, status: 200, blob: () => Promise.resolve(fichier) });
    await expect(api.exporterIncidents({ statut: "OUVERT", recherche: "" })).resolves.toBe(fichier);
    expect(fetchMock).toHaveBeenCalledWith("/api/incidents/export?statut=OUVERT");
  });

  // En cas d'erreur, le message du backend est repris plutôt que de télécharger un fichier.
  it("exporterIncidents lève l'erreur renvoyée par le backend", async () => {
    fetchMock.mockResolvedValue(reponseJson({ erreur: "Plage invalide" }, 400));
    await expect(api.exporterIncidents({})).rejects.toThrow("Plage invalide");
  });
});
