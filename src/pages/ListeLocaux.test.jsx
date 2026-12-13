import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "../api/client";
import ListeLocaux from "./ListeLocaux";

// On remplace le client d'API par un faux : aucun appel réseau n'est effectué.
vi.mock("../api/client", () => ({ api: { listerLocaux: vi.fn() } }));

function afficher() {
  return render(
    <MemoryRouter>
      <ListeLocaux />
    </MemoryRouter>,
  );
}

describe("ListeLocaux", () => {
  // Réinitialise les faux entre les tests pour éviter toute contamination.
  beforeEach(() => {
    vi.resetAllMocks();
  });

  // Tant que la promesse n'est pas résolue, la page affiche l'indicateur de chargement.
  it("affiche le chargement pendant la requête", () => {
    api.listerLocaux.mockReturnValue(new Promise(() => {}));
    afficher();
    expect(screen.getByText("Chargement…")).toBeInTheDocument();
  });

  // Une fois les locaux reçus, chacun devient une carte qui mène à la liste de ses postes.
  it("affiche une carte par local avec un lien vers ses postes", async () => {
    api.listerLocaux.mockResolvedValue([
      { id: 1, nom: "A-101", batiment: "Pavillon A" },
      { id: 2, nom: "B-202", batiment: "Pavillon B" },
    ]);
    afficher();
    expect(await screen.findByRole("heading", { name: "A-101" })).toBeInTheDocument();
    expect(screen.getByText("Pavillon B")).toBeInTheDocument();
    expect(screen.getAllByRole("link")[0]).toHaveAttribute("href", "/locaux/1/postes");
    expect(screen.getAllByRole("link")[1]).toHaveAttribute("href", "/locaux/2/postes");
  });

  // Si l'API échoue, le message d'erreur remplace le contenu de la page.
  it("affiche le message d'erreur si la requête échoue", async () => {
    api.listerLocaux.mockRejectedValue(new Error("Serveur indisponible"));
    afficher();
    expect(await screen.findByRole("alert")).toHaveTextContent("Serveur indisponible");
  });
});
