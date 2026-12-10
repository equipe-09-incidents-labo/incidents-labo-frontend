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
  ])("%s appelle la bonne URL en GET", async (methode, args, url) => {
    fetchMock.mockResolvedValue(reponseJson({ ok: true }));
    const resultat = await api[methode](...args);
    expect(resultat).toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledWith(
      url,
      expect.objectContaining({ headers: { "Content-Type": "application/json" } }),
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

  // Vérifie le même message par défaut quand le corps d'erreur n'est pas du JSON valide.
  it("utilise un message par défaut si le corps n'est pas du JSON", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 500,
      json: () => Promise.reject(new SyntaxError("pas du JSON")),
    });
    await expect(api.listerLocaux()).rejects.toThrow("Erreur 500");
  });
});
