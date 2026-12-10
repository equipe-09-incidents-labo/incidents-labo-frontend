import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "../api/client";
import ListeIncidents from "./ListeIncidents";

// On remplace le client d'API par un faux : aucun appel réseau n'est effectué.
vi.mock("../api/client", () => ({ api: { listerIncidents: vi.fn() } }));

// Jeu de données couvrant plusieurs combinaisons de statut et de priorité.
const INCIDENTS = [
  { id: 1, description: "Écran noir", priorite: "HAUTE", statut: "OUVERT" },
  { id: 2, description: "Clavier cassé", priorite: "BASSE", statut: "RESOLU" },
  { id: 3, description: "Souris morte", priorite: "HAUTE", statut: "RESOLU" },
];

function afficher() {
  return render(
    <MemoryRouter>
      <ListeIncidents />
    </MemoryRouter>,
  );
}

describe("ListeIncidents", () => {
  // Réinitialise les faux entre les tests pour éviter toute contamination.
  beforeEach(() => {
    vi.resetAllMocks();
  });

  // Tant que les incidents ne sont pas chargés, on affiche le chargement.
  it("affiche le chargement pendant la requête", () => {
    api.listerIncidents.mockReturnValue(new Promise(() => {}));
    afficher();
    expect(screen.getByText("Chargement…")).toBeInTheDocument();
  });

  // Si l'API échoue, le message d'erreur remplace le contenu de la page.
  it("affiche le message d'erreur si la requête échoue", async () => {
    api.listerIncidents.mockRejectedValue(new Error("Erreur 500"));
    afficher();
    expect(await screen.findByRole("alert")).toHaveTextContent("Erreur 500");
  });

  // Sans filtre, tous les incidents sont listés et le bouton de création pointe vers le formulaire.
  it("affiche tous les incidents et le lien de création", async () => {
    api.listerIncidents.mockResolvedValue(INCIDENTS);
    afficher();
    expect(await screen.findByText("Écran noir")).toBeInTheDocument();
    expect(screen.getByText("Clavier cassé")).toBeInTheDocument();
    expect(screen.getByText("Souris morte")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "+ Signaler un incident" })).toHaveAttribute(
      "href",
      "/incidents/nouveau",
    );
  });

  // Le filtre par statut ne garde que les incidents ayant ce statut.
  it("filtre les incidents par statut", async () => {
    api.listerIncidents.mockResolvedValue(INCIDENTS);
    afficher();
    await screen.findByText("Écran noir");
    await userEvent.selectOptions(screen.getByLabelText("Statut"), "RESOLU");
    expect(screen.queryByText("Écran noir")).not.toBeInTheDocument();
    expect(screen.getByText("Clavier cassé")).toBeInTheDocument();
    expect(screen.getByText("Souris morte")).toBeInTheDocument();
  });

  // Le filtre par priorité ne garde que les incidents ayant cette priorité.
  it("filtre les incidents par priorité", async () => {
    api.listerIncidents.mockResolvedValue(INCIDENTS);
    afficher();
    await screen.findByText("Écran noir");
    await userEvent.selectOptions(screen.getByLabelText("Priorité"), "BASSE");
    expect(screen.getByText("Clavier cassé")).toBeInTheDocument();
    expect(screen.queryByText("Écran noir")).not.toBeInTheDocument();
    expect(screen.queryByText("Souris morte")).not.toBeInTheDocument();
  });

  // Les deux filtres se combinent : seul l'incident qui respecte statut ET priorité reste.
  it("combine les filtres de statut et de priorité", async () => {
    api.listerIncidents.mockResolvedValue(INCIDENTS);
    afficher();
    await screen.findByText("Écran noir");
    await userEvent.selectOptions(screen.getByLabelText("Statut"), "RESOLU");
    await userEvent.selectOptions(screen.getByLabelText("Priorité"), "HAUTE");
    expect(screen.getByText("Souris morte")).toBeInTheDocument();
    expect(screen.queryByText("Clavier cassé")).not.toBeInTheDocument();
    expect(screen.queryByText("Écran noir")).not.toBeInTheDocument();
  });

  // Quand aucun incident ne correspond aux filtres, un message l'indique.
  it("affiche un message si aucun incident ne correspond aux filtres", async () => {
    api.listerIncidents.mockResolvedValue(INCIDENTS);
    afficher();
    await screen.findByText("Écran noir");
    await userEvent.selectOptions(screen.getByLabelText("Statut"), "OUVERT");
    await userEvent.selectOptions(screen.getByLabelText("Priorité"), "BASSE");
    expect(
      screen.getByText("Aucun incident ne correspond aux filtres sélectionnés."),
    ).toBeInTheDocument();
  });
});
