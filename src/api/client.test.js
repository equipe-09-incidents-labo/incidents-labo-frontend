import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "./client";

function reponseJson(corps, statut = 200) {
  return { ok: statut >= 200 && statut < 300, status: statut, json: () => Promise.resolve(corps) };
}

describe("api client", () => {
  let fetchMock;

  beforeEach(() => {
    fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
  });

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

  it("creerIncident envoie un POST avec le corps JSON", async () => {
    fetchMock.mockResolvedValue(reponseJson({ id: 1 }, 201));
    const donnees = { description: "Panne", priorite: "HAUTE", posteId: 4 };
    await api.creerIncident(donnees);
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/incidents",
      expect.objectContaining({ method: "POST", body: JSON.stringify(donnees) }),
    );
  });

  it("changerStatutIncident envoie un PATCH avec le statut", async () => {
    fetchMock.mockResolvedValue(reponseJson({ id: 1 }));
    await api.changerStatutIncident(1, "RESOLU");
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/incidents/1/statut",
      expect.objectContaining({ method: "PATCH", body: JSON.stringify({ statut: "RESOLU" }) }),
    );
  });

  it("assignerTechnicien envoie un PATCH avec le technicien", async () => {
    fetchMock.mockResolvedValue(reponseJson({ id: 1 }));
    await api.assignerTechnicien(1, "Marie");
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/incidents/1/assigner",
      expect.objectContaining({ method: "PATCH", body: JSON.stringify({ technicien: "Marie" }) }),
    );
  });

  it("retourne null pour une réponse 204", async () => {
    fetchMock.mockResolvedValue({ ok: true, status: 204, json: vi.fn() });
    await expect(api.listerLocaux()).resolves.toBeNull();
  });

  it("lève une erreur avec le message du serveur", async () => {
    fetchMock.mockResolvedValue(reponseJson({ message: "Local introuvable" }, 404));
    await expect(api.trouverLocal(99)).rejects.toThrow("Local introuvable");
  });

  it("utilise un message par défaut si le corps n'a pas de message", async () => {
    fetchMock.mockResolvedValue(reponseJson({}, 400));
    await expect(api.listerLocaux()).rejects.toThrow("Erreur 400");
  });

  it("utilise un message par défaut si le corps n'est pas du JSON", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 500,
      json: () => Promise.reject(new SyntaxError("pas du JSON")),
    });
    await expect(api.listerLocaux()).rejects.toThrow("Erreur 500");
  });
});
