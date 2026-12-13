import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "../api/client";
import DetailIncident from "./DetailIncident";

// On remplace le client d'API par un faux : aucun appel réseau n'est effectué.
vi.mock("../api/client", () => ({
  api: {
    trouverIncident: vi.fn(),
    trouverPoste: vi.fn(),
    changerStatutIncident: vi.fn(),
    listerHistoriqueIncident: vi.fn(),
  },
}));

const INCIDENT = {
  id: 7,
  description: "Projecteur en panne",
  priorite: "HAUTE",
  statut: "OUVERT",
  posteId: 3,
  dateSignalement: "2026-12-01T10:30:00",
  technicienAssigne: null,
};
const POSTE = { id: 3, numero: "PC-03", etat: "HORS_SERVICE" };

// Monte la page sur sa vraie route pour que useParams fournisse l'id.
function afficher() {
  return render(
    <MemoryRouter initialEntries={["/incidents/7"]}>
      <Routes>
        <Route path="/incidents/:id" element={<DetailIncident />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("DetailIncident", () => {
  // Réinitialise les faux entre les tests pour éviter toute contamination.
  beforeEach(() => {
    vi.resetAllMocks();
    api.listerHistoriqueIncident.mockResolvedValue([]);
  });

  // Tant que l'incident n'est pas chargé, on affiche le chargement.
  it("affiche le chargement pendant la requête", () => {
    api.trouverIncident.mockReturnValue(new Promise(() => {}));
    afficher();
    expect(screen.getByText("Chargement…")).toBeInTheDocument();
  });

  // Vérifie la fiche complète : titre, description, poste, date formatée, technicien absent et lien de retour.
  it("affiche la fiche de l'incident avec son poste", async () => {
    api.trouverIncident.mockResolvedValue(INCIDENT);
    api.trouverPoste.mockResolvedValue(POSTE);
    afficher();
    expect(await screen.findByRole("heading", { name: "Incident #7" })).toBeInTheDocument();
    expect(screen.getByText("Projecteur en panne")).toBeInTheDocument();
    expect(await screen.findByText("Poste PC-03 (Hors service)")).toBeInTheDocument();
    expect(screen.getByText(new Date(INCIDENT.dateSignalement).toLocaleString("fr-CA"))).toBeInTheDocument();
    expect(screen.getByText("Aucun")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "← Retour aux incidents" })).toHaveAttribute("href", "/incidents");
    expect(api.trouverIncident).toHaveBeenCalledWith("7");
    expect(api.trouverPoste).toHaveBeenCalledWith(3);
  });

  // Quand un technicien est assigné, son nom remplace la mention « Aucun ».
  it("affiche le technicien assigné", async () => {
    api.trouverIncident.mockResolvedValue({ ...INCIDENT, technicienAssigne: "Marie" });
    api.trouverPoste.mockResolvedValue(POSTE);
    afficher();
    expect(await screen.findByText("Marie")).toBeInTheDocument();
    expect(screen.queryByText("Aucun")).not.toBeInTheDocument();
  });

  // Tant que le poste n'est pas chargé, la fiche affiche un tiret à sa place.
  it("affiche un tiret tant que le poste n'est pas chargé", async () => {
    api.trouverIncident.mockResolvedValue(INCIDENT);
    api.trouverPoste.mockReturnValue(new Promise(() => {}));
    afficher();
    await screen.findByRole("heading", { name: "Incident #7" });
    expect(screen.getByText("—")).toBeInTheDocument();
  });

  // Si l'incident est introuvable, le message d'erreur remplace la page.
  it("affiche le message d'erreur si l'incident est introuvable", async () => {
    api.trouverIncident.mockRejectedValue(new Error("Incident introuvable"));
    afficher();
    expect(await screen.findByRole("alert")).toHaveTextContent("Incident introuvable");
  });

  // Si le chargement du poste échoue après celui de l'incident, l'erreur est aussi affichée.
  it("affiche le message d'erreur si le poste est introuvable", async () => {
    api.trouverIncident.mockResolvedValue(INCIDENT);
    api.trouverPoste.mockRejectedValue(new Error("Poste introuvable"));
    afficher();
    expect(await screen.findByRole("alert")).toHaveTextContent("Poste introuvable");
  });

  // Le bouton du statut courant est désactivé, les autres statuts restent cliquables.
  it("désactive le bouton du statut courant", async () => {
    api.trouverIncident.mockResolvedValue(INCIDENT);
    api.trouverPoste.mockResolvedValue(POSTE);
    afficher();
    await screen.findByRole("heading", { name: "Incident #7" });
    expect(screen.getByRole("button", { name: "Ouvert" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Résolu" })).toBeEnabled();
  });

  // Cliquer sur un statut appelle l'API puis met à jour l'incident affiché (nouveau bouton désactivé).
  it("change le statut de l'incident", async () => {
    api.trouverIncident.mockResolvedValue(INCIDENT);
    api.trouverPoste.mockResolvedValue(POSTE);
    api.changerStatutIncident.mockResolvedValue({ ...INCIDENT, statut: "RESOLU" });
    afficher();
    await screen.findByRole("heading", { name: "Incident #7" });
    await userEvent.click(screen.getByRole("button", { name: "Résolu" }));
    expect(api.changerStatutIncident).toHaveBeenCalledWith("7", "RESOLU");
    expect(await screen.findByRole("button", { name: "Ouvert" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Résolu" })).toBeDisabled();
  });

  // Si le changement de statut échoue, le message d'erreur est affiché.
  it("affiche l'erreur si le changement de statut échoue", async () => {
    api.trouverIncident.mockResolvedValue(INCIDENT);
    api.trouverPoste.mockResolvedValue(POSTE);
    api.changerStatutIncident.mockRejectedValue(new Error("Transition interdite"));
    afficher();
    await screen.findByRole("heading", { name: "Incident #7" });
    await userEvent.click(screen.getByRole("button", { name: "Fermé" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Transition interdite");
  });

  // Vérifie que la timeline d'historique affiche la création et les transitions.
  it("affiche l'historique des statuts de l'incident", async () => {
    api.trouverIncident.mockResolvedValue(INCIDENT);
    api.trouverPoste.mockResolvedValue(POSTE);
    api.listerHistoriqueIncident.mockResolvedValue([
      { ancienStatut: null, nouveauStatut: "OUVERT", dateChangement: "2026-12-01T10:30:00" },
      { ancienStatut: "OUVERT", nouveauStatut: "EN_COURS", dateChangement: "2026-12-01T11:00:00" },
    ]);
    afficher();
    expect(await screen.findByText(/Création/)).toBeInTheDocument();
    expect(screen.getByText("Historique des statuts")).toBeInTheDocument();
  });

  // Vérifie qu'un incident fermé désactive tous les boutons de statut.
  it("desactive les actions quand l'incident est ferme", async () => {
    api.trouverIncident.mockResolvedValue({ ...INCIDENT, statut: "FERME" });
    api.trouverPoste.mockResolvedValue(POSTE);
    afficher();
    expect(
      await screen.findByText("Cet incident est fermé et ne peut plus être modifié."),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ouvert" })).toBeDisabled();
  });
});
