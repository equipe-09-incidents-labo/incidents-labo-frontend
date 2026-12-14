import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "../api/client";
import ListeIncidents from "./ListeIncidents";
import telechargerFichier from "../utils/telechargerFichier";

// On remplace le client d'API par un faux : aucun appel réseau n'est effectué.
vi.mock("../api/client", () => ({
  api: { listerIncidents: vi.fn(), listerLocaux: vi.fn(), exporterIncidents: vi.fn() },
}));
vi.mock("../utils/telechargerFichier", () => ({ default: vi.fn() }));

const INCIDENTS = [
  { id: 1, description: "Écran noir", priorite: "HAUTE", statut: "OUVERT" },
  { id: 2, description: "Clavier cassé", priorite: "BASSE", statut: "RESOLU" },
  { id: 3, description: "Souris morte", priorite: "HAUTE", statut: "RESOLU" },
];

const LOCAUX = [
  { id: 1, nom: "S-021", batiment: "S" },
  { id: 2, nom: "S-028", batiment: "S" },
];

// Filtres envoyés à l'API quand rien n'est sélectionné.
const FILTRES_VIDES = {
  recherche: "",
  localId: "",
  priorite: "",
  statut: "",
  dateDebut: "",
  dateFin: "",
};

function afficher() {
  return render(
    <MemoryRouter>
      <ListeIncidents />
    </MemoryRouter>,
  );
}

// Attend la fin du chargement en cours (la liste n'est plus marquée « occupée »).
async function attendreFinDuChargement() {
  await waitFor(() => expect(screen.getByRole("list")).toHaveAttribute("aria-busy", "false"));
}

// Filtres transmis lors du dernier appel à l'API.
function derniersFiltres() {
  return api.listerIncidents.mock.lastCall[0];
}

describe("ListeIncidents", () => {
  // Réinitialise les faux entre les tests pour éviter toute contamination.
  beforeEach(() => {
    vi.resetAllMocks();
    api.listerLocaux.mockResolvedValue(LOCAUX);
  });

  // Tant que les incidents ne sont pas chargés, on affiche le chargement, mais les filtres restent visibles.
  it("affiche le chargement pendant la requête", async () => {
    api.listerIncidents.mockReturnValue(new Promise(() => {}));
    afficher();
    expect(screen.getByText("Chargement…")).toBeInTheDocument();
    expect(screen.getByLabelText("Statut")).toBeInTheDocument();
    await screen.findByRole("option", { name: "S-021" });
  });

  // Si l'API échoue, le message d'erreur s'affiche et les filtres restent disponibles pour réessayer.
  it("affiche le message d'erreur si la requête échoue", async () => {
    api.listerIncidents.mockRejectedValue(new Error("Erreur 500"));
    afficher();
    expect(await screen.findByRole("alert")).toHaveTextContent("Erreur 500");
    expect(screen.getByLabelText("Statut")).toBeInTheDocument();
  });

  // Sans filtre, tous les incidents sont listés et le bouton de création pointe vers le formulaire.
  it("affiche tous les incidents et le lien de création", async () => {
    api.listerIncidents.mockResolvedValue(INCIDENTS);
    afficher();
    expect(await screen.findByText("Écran noir")).toBeInTheDocument();
    expect(screen.getByText("Clavier cassé")).toBeInTheDocument();
    expect(screen.getByText("Souris morte")).toBeInTheDocument();
    expect(api.listerIncidents).toHaveBeenCalledWith(FILTRES_VIDES);
    expect(screen.getByRole("link", { name: "+ Signaler un incident" })).toHaveAttribute(
      "href",
      "/incidents/nouveau",
    );
  });

  // Les locaux chargés depuis l'API alimentent le filtre par local.
  it("propose les locaux dans le filtre par local", async () => {
    api.listerIncidents.mockResolvedValue(INCIDENTS);
    afficher();
    expect(await screen.findByRole("option", { name: "S-021" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "S-028" })).toBeInTheDocument();
  });

  // Si les locaux ne se chargent pas, une erreur est affichée mais la liste reste utilisable.
  it("affiche une erreur si les locaux ne se chargent pas", async () => {
    api.listerLocaux.mockRejectedValue(new Error("Locaux indisponibles"));
    api.listerIncidents.mockResolvedValue(INCIDENTS);
    afficher();
    expect(await screen.findByRole("alert")).toHaveTextContent("Locaux indisponibles");
    expect(await screen.findByText("Écran noir")).toBeInTheDocument();
  });

  // Choisir un statut relance la requête avec ce statut et affiche la nouvelle liste.
  it("filtre les incidents par statut", async () => {
    api.listerIncidents.mockResolvedValueOnce(INCIDENTS).mockResolvedValueOnce(INCIDENTS.slice(1));
    afficher();
    await screen.findByText("Écran noir");
    await userEvent.selectOptions(screen.getByLabelText("Statut"), "RESOLU");
    await waitFor(() => expect(screen.queryByText("Écran noir")).not.toBeInTheDocument());
    expect(derniersFiltres()).toEqual({ ...FILTRES_VIDES, statut: "RESOLU" });
    expect(screen.getByText("Clavier cassé")).toBeInTheDocument();
    expect(screen.getByText("Souris morte")).toBeInTheDocument();
  });

  // Choisir une priorité relance la requête avec cette priorité.
  it("filtre les incidents par priorité", async () => {
    api.listerIncidents.mockResolvedValue(INCIDENTS);
    afficher();
    await screen.findByText("Écran noir");
    await userEvent.selectOptions(screen.getByLabelText("Priorité"), "BASSE");
    await waitFor(() => expect(derniersFiltres().priorite).toBe("BASSE"));
    await attendreFinDuChargement();
  });

  // Choisir un local relance la requête avec l'identifiant de ce local.
  it("filtre les incidents par local", async () => {
    api.listerIncidents.mockResolvedValue(INCIDENTS);
    afficher();
    await screen.findByRole("option", { name: "S-028" });
    await userEvent.selectOptions(screen.getByLabelText("Local"), "2");
    await waitFor(() => expect(derniersFiltres().localId).toBe("2"));
    await attendreFinDuChargement();
  });

  // Les deux bornes de dates sont transmises à l'API.
  it("filtre les incidents par plage de dates", async () => {
    api.listerIncidents.mockResolvedValue(INCIDENTS);
    afficher();
    await screen.findByText("Écran noir");
    fireEvent.change(screen.getByLabelText("Date de début"), { target: { value: "2026-06-01" } });
    fireEvent.change(screen.getByLabelText("Date de fin"), { target: { value: "2026-06-30" } });
    await waitFor(() =>
      expect(derniersFiltres()).toEqual({
        ...FILTRES_VIDES,
        dateDebut: "2026-06-01",
        dateFin: "2026-06-30",
      }),
    );
    await attendreFinDuChargement();
  });

  // Chaque date limite l'autre pour empêcher une plage inversée.
  it("limite chaque date par l'autre borne", async () => {
    api.listerIncidents.mockResolvedValue(INCIDENTS);
    afficher();
    await screen.findByText("Écran noir");
    fireEvent.change(screen.getByLabelText("Date de début"), { target: { value: "2026-06-10" } });
    fireEvent.change(screen.getByLabelText("Date de fin"), { target: { value: "2026-06-20" } });
    expect(screen.getByLabelText("Date de fin")).toHaveAttribute("min", "2026-06-10");
    expect(screen.getByLabelText("Date de début")).toHaveAttribute("max", "2026-06-20");
    await attendreFinDuChargement();
  });

  // La recherche est temporisée : une saisie rapide ne produit qu'une seule requête avec le texte complet.
  it("recherche par texte sans appeler l'API à chaque frappe", async () => {
    api.listerIncidents.mockResolvedValue(INCIDENTS);
    afficher();
    await screen.findByText("Écran noir");
    await userEvent.type(screen.getByLabelText("Recherche"), "clavier");
    await waitFor(() => expect(derniersFiltres().recherche).toBe("clavier"));
    expect(api.listerIncidents).not.toHaveBeenCalledWith(
      expect.objectContaining({ recherche: "cla" }),
    );
    await attendreFinDuChargement();
  });

  // Vider la recherche s'applique tout de suite, sans attendre la temporisation.
  it("applique immédiatement une recherche vidée", async () => {
    api.listerIncidents.mockResolvedValue(INCIDENTS);
    afficher();
    await screen.findByText("Écran noir");
    const champ = screen.getByLabelText("Recherche");
    await userEvent.type(champ, "a");
    await waitFor(() => expect(derniersFiltres().recherche).toBe("a"));
    await userEvent.clear(champ);
    await waitFor(() => expect(derniersFiltres().recherche).toBe(""));
    await attendreFinDuChargement();
  });

  // Les filtres se combinent dans une seule requête.
  it("combine tous les filtres dans la même requête", async () => {
    api.listerIncidents.mockResolvedValue(INCIDENTS);
    afficher();
    await screen.findByRole("option", { name: "S-021" });
    await userEvent.selectOptions(screen.getByLabelText("Statut"), "RESOLU");
    await userEvent.selectOptions(screen.getByLabelText("Priorité"), "HAUTE");
    await userEvent.selectOptions(screen.getByLabelText("Local"), "1");
    await waitFor(() =>
      expect(derniersFiltres()).toEqual({
        ...FILTRES_VIDES,
        statut: "RESOLU",
        priorite: "HAUTE",
        localId: "1",
      }),
    );
    await attendreFinDuChargement();
  });

  // Quand aucun incident ne correspond aux filtres, un message l'indique.
  it("affiche un message si aucun incident ne correspond aux filtres", async () => {
    api.listerIncidents.mockResolvedValueOnce(INCIDENTS).mockResolvedValueOnce([]);
    afficher();
    await screen.findByText("Écran noir");
    await userEvent.selectOptions(screen.getByLabelText("Statut"), "OUVERT");
    expect(
      await screen.findByText("Aucun incident ne correspond aux filtres sélectionnés."),
    ).toBeInTheDocument();
  });

  // Sans filtre actif, une liste vide n'accuse pas les filtres.
  it("affiche un message simple s'il n'y a aucun incident et aucun filtre", async () => {
    api.listerIncidents.mockResolvedValue([]);
    afficher();
    expect(await screen.findByText("Aucun incident signalé.")).toBeInTheDocument();
  });

  // Une erreur du backend (ex. plage de dates invalide) est affichée et les filtres restent modifiables.
  it("affiche l'erreur renvoyée par l'API après un changement de filtre", async () => {
    api.listerIncidents
      .mockResolvedValueOnce(INCIDENTS)
      .mockRejectedValueOnce(new Error("La date de début doit précéder la date de fin"));
    afficher();
    await screen.findByText("Écran noir");
    await userEvent.selectOptions(screen.getByLabelText("Statut"), "OUVERT");
    expect(await screen.findByRole("alert")).toHaveTextContent("La date de début doit précéder");
    expect(screen.getByLabelText("Statut")).toBeInTheDocument();
  });

  // Le bouton est désactivé sans filtre, puis remet tous les filtres à zéro.
  it("réinitialise tous les filtres", async () => {
    api.listerIncidents.mockResolvedValue(INCIDENTS);
    afficher();
    await screen.findByText("Écran noir");
    const bouton = screen.getByRole("button", { name: "Réinitialiser" });
    expect(bouton).toBeDisabled();

    await userEvent.selectOptions(screen.getByLabelText("Statut"), "RESOLU");
    await userEvent.type(screen.getByLabelText("Recherche"), "clavier");
    await waitFor(() => expect(derniersFiltres().recherche).toBe("clavier"));
    expect(bouton).toBeEnabled();

    await userEvent.click(bouton);
    await waitFor(() => expect(derniersFiltres()).toEqual(FILTRES_VIDES));
    expect(screen.getByLabelText("Statut")).toHaveValue("");
    expect(screen.getByLabelText("Recherche")).toHaveValue("");
    expect(bouton).toBeDisabled();
    await attendreFinDuChargement();
  });

  // L'export reprend les filtres affichés, même si la recherche temporisée n'est pas encore appliquée.
  it("exporte en CSV selon les filtres affichés", async () => {
    const fichier = new Blob(["csv"]);
    api.listerIncidents.mockResolvedValue(INCIDENTS);
    api.exporterIncidents.mockResolvedValue(fichier);
    afficher();
    await screen.findByText("Écran noir");
    await userEvent.selectOptions(screen.getByLabelText("Statut"), "RESOLU");
    fireEvent.change(screen.getByLabelText("Recherche"), { target: { value: "clavier" } });
    await userEvent.click(screen.getByRole("button", { name: "Exporter en CSV" }));

    expect(api.exporterIncidents).toHaveBeenCalledWith({
      ...FILTRES_VIDES,
      statut: "RESOLU",
      recherche: "clavier",
    });
    expect(telechargerFichier).toHaveBeenCalledWith(fichier, "incidents.csv");
    await waitFor(() => expect(derniersFiltres().recherche).toBe("clavier"));
    await attendreFinDuChargement();
  });

  // Une erreur d'export s'affiche, puis disparaît dès qu'un filtre change.
  it("affiche l'erreur d'export et l'efface au changement de filtre", async () => {
    api.listerIncidents.mockResolvedValue(INCIDENTS);
    api.exporterIncidents.mockRejectedValue(new Error("Erreur 500"));
    afficher();
    await screen.findByText("Écran noir");
    await userEvent.click(screen.getByRole("button", { name: "Exporter en CSV" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Erreur 500");
    expect(telechargerFichier).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Exporter en CSV" })).toBeEnabled();

    await userEvent.selectOptions(screen.getByLabelText("Statut"), "OUVERT");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    await attendreFinDuChargement();
  });
});
