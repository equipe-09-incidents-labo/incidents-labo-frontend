import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "../api/client";
import ListePostes from "./ListePostes";

// On remplace le client d'API par un faux : aucun appel réseau n'est effectué.
vi.mock("../api/client", () => ({ api: { trouverLocal: vi.fn(), listerPostes: vi.fn() } }));

// Monte la page sur sa vraie route pour que useParams fournisse localId.
function afficher() {
  return render(
    <MemoryRouter initialEntries={["/locaux/4/postes"]}>
      <Routes>
        <Route path="/locaux/:localId/postes" element={<ListePostes />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("ListePostes", () => {
  // Réinitialise les faux entre les tests pour éviter toute contamination.
  beforeEach(() => {
    vi.resetAllMocks();
  });

  // Tant que le local et les postes ne sont pas chargés, on affiche le chargement.
  it("affiche le chargement pendant la requête", () => {
    api.trouverLocal.mockReturnValue(new Promise(() => {}));
    api.listerPostes.mockReturnValue(new Promise(() => {}));
    afficher();
    expect(screen.getByText("Chargement…")).toBeInTheDocument();
  });

  // Vérifie le titre avec le nom du local, la liste des postes, le lien de retour et les paramètres passés à l'API.
  it("affiche le local, ses postes et un lien de retour", async () => {
    api.trouverLocal.mockResolvedValue({ id: 4, nom: "A-101" });
    api.listerPostes.mockResolvedValue([
      { id: 1, numero: "PC-01", etat: "FONCTIONNEL" },
      { id: 2, numero: "PC-02", etat: "HORS_SERVICE" },
    ]);
    afficher();
    expect(await screen.findByRole("heading", { name: "Postes — A-101" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "PC-01" })).toBeInTheDocument();
    expect(screen.getByText("Hors service")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "← Retour aux locaux" })).toHaveAttribute("href", "/");
    expect(api.trouverLocal).toHaveBeenCalledWith("4");
    expect(api.listerPostes).toHaveBeenCalledWith("4");
  });

  // Un local sans poste affiche un message explicite plutôt qu'une liste vide.
  it("affiche un message si le local n'a aucun poste", async () => {
    api.trouverLocal.mockResolvedValue({ id: 4, nom: "A-101" });
    api.listerPostes.mockResolvedValue([]);
    afficher();
    expect(await screen.findByText("Aucun poste enregistré pour ce local.")).toBeInTheDocument();
  });

  // Si l'une des deux requêtes échoue, le message d'erreur est affiché.
  it("affiche le message d'erreur si la requête échoue", async () => {
    api.trouverLocal.mockRejectedValue(new Error("Local introuvable"));
    api.listerPostes.mockResolvedValue([]);
    afficher();
    expect(await screen.findByRole("alert")).toHaveTextContent("Local introuvable");
  });
});
