import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "../api/client";
import StatistiquesLocaux from "./StatistiquesLocaux";

vi.mock("../api/client", () => ({
  api: { listerStatistiquesLocaux: vi.fn() },
}));

// Helper to mount the page (MemoryRouter is needed only because cards contain links)
function afficher() {
  return render(
    <MemoryRouter>
      <StatistiquesLocaux />
    </MemoryRouter>,
  );
}

describe("StatistiquesLocaux", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("affiche les statistiques par local", async () => {
    api.listerStatistiquesLocaux.mockResolvedValue([
      {
        localId: 1,
        nomLocal: "S-021",
        batiment: "S",
        totalIncidents: 3,
        incidentsOuverts: 2,
        tempsMoyenResolutionHeures: 4.5,
        posteLePlusSignale: "Poste 2",
      },
    ]);
    afficher();
    expect(await screen.findByText("S-021 (S)")).toBeInTheDocument();
    expect(screen.getByText("Incidents ouverts : 2 / 3")).toBeInTheDocument();
  });

  it("affiche un message si la liste est vide", async () => {
    api.listerStatistiquesLocaux.mockResolvedValue([]);
    afficher();
    expect(await screen.findByText("Aucune statistique disponible.")).toBeInTheDocument();
  });

  it("affiche une erreur si l'API echoue", async () => {
    api.listerStatistiquesLocaux.mockRejectedValue(new Error("API hors ligne"));
    afficher();
    expect(await screen.findByText(/API hors ligne/)).toBeInTheDocument();
  });
});
