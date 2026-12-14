import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "./api/client";
import App from "./App";

// On remplace tout le client d'API par des faux : seul le routage est testé ici.
vi.mock("./api/client", () => ({
  api: {
    listerLocaux: vi.fn(),
    trouverLocal: vi.fn(),
    listerPostes: vi.fn(),
    listerIncidents: vi.fn(),
    trouverIncident: vi.fn(),
    trouverPoste: vi.fn(),
    listerStatistiquesLocaux: vi.fn(),
    listerHistoriqueIncident: vi.fn(),
  },
}));

// Monte l'application complète sur l'URL demandée.
function afficherA(chemin) {
  return render(
    <MemoryRouter initialEntries={[chemin]}>
      <App />
    </MemoryRouter>,
  );
}

describe("App", () => {
  // Réinitialise les faux et leur donne des réponses minimales valides.
  beforeEach(() => {
    vi.resetAllMocks();
    api.listerLocaux.mockResolvedValue([]);
    api.trouverLocal.mockResolvedValue({ id: 1, nom: "A-101" });
    api.listerPostes.mockResolvedValue([]);
    api.listerIncidents.mockResolvedValue([]);
    api.trouverIncident.mockResolvedValue({
      id: 5,
      description: "Panne",
      priorite: "BASSE",
      statut: "OUVERT",
      posteId: 1,
      dateSignalement: "2026-12-01T10:30:00",
    });
    api.trouverPoste.mockResolvedValue({ id: 1, numero: "PC-01", etat: "FONCTIONNEL" });
    api.listerStatistiquesLocaux.mockResolvedValue([]);
    api.listerHistoriqueIncident.mockResolvedValue([]);
  });

  // La barre de navigation est présente quelle que soit la page affichée.
  it("affiche la barre de navigation", async () => {
    afficherA("/");
    expect(screen.getByRole("link", { name: "Incidents" })).toBeInTheDocument();
    await screen.findByRole("heading", { name: "Locaux" });
  });

  // L'URL racine affiche la liste des locaux.
  it("route / vers la liste des locaux", async () => {
    afficherA("/");
    expect(await screen.findByRole("heading", { name: "Locaux" })).toBeInTheDocument();
  });

  // L'URL /locaux/:localId/postes affiche les postes du local.
  it("route /locaux/1/postes vers la liste des postes", async () => {
    afficherA("/locaux/1/postes");
    expect(await screen.findByRole("heading", { name: "Postes — A-101" })).toBeInTheDocument();
  });

  // L'URL /incidents affiche la liste des incidents.
  it("route /incidents vers la liste des incidents", async () => {
    afficherA("/incidents");
    expect(await screen.findByRole("heading", { name: "Incidents" })).toBeInTheDocument();
  });

  // L'URL /incidents/nouveau affiche le formulaire de signalement.
  it("route /incidents/nouveau vers le formulaire", async () => {
    afficherA("/incidents/nouveau");
    expect(await screen.findByRole("heading", { name: "Signaler un incident" })).toBeInTheDocument();
  });

  // L'URL /incidents/:id affiche le détail de l'incident.
  it("route /incidents/5 vers le détail d'un incident", async () => {
    afficherA("/incidents/5");
    expect(await screen.findByRole("heading", { name: "Incident #5" })).toBeInTheDocument();
  });

  // L'URL /statistiques affiche la page de statistiques par local.
  it("route /statistiques vers les statistiques par local", async () => {
    afficherA("/statistiques");
    expect(await screen.findByRole("heading", { name: "Statistiques par local" })).toBeInTheDocument();
  });
});
