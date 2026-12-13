import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "../api/client";
import CreerIncident from "./CreerIncident";

// On remplace le client d'API par un faux : aucun appel réseau n'est effectué.
vi.mock("../api/client", () => ({
  api: { listerPostes: vi.fn(), listerLocaux: vi.fn(), creerIncident: vi.fn() },
}));

const POSTES = [
  { id: 1, numero: "PC-01", etat: "FONCTIONNEL", localId: 10 },
  { id: 2, numero: "PC-02", etat: "HORS_SERVICE", localId: 99 },
];
const LOCAUX = [{ id: 10, nom: "A-101" }];

// Monte le formulaire avec des routes factices pour vérifier la navigation après envoi.
function afficher() {
  return render(
    <MemoryRouter initialEntries={["/incidents/nouveau"]}>
      <Routes>
        <Route path="/incidents/nouveau" element={<CreerIncident />} />
        <Route path="/incidents/:id" element={<p>Page de détail</p>} />
        <Route path="/incidents" element={<p>Page de liste</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

// Attend la fin du chargement initial et retourne les champs principaux du formulaire.
async function formulairePret() {
  const description = await screen.findByLabelText("Description du problème");
  return {
    description,
    poste: screen.getByLabelText("Poste concerné"),
    priorite: screen.getByLabelText("Priorité"),
    technicien: screen.getByLabelText("Technicien assigné (optionnel)"),
    envoyer: screen.getByRole("button", { name: /Signaler l.incident/ }),
  };
}

describe("CreerIncident", () => {
  // Réinitialise les faux et fournit des postes et locaux par défaut à chaque test.
  beforeEach(() => {
    vi.resetAllMocks();
    api.listerPostes.mockResolvedValue(POSTES);
    api.listerLocaux.mockResolvedValue(LOCAUX);
  });

  // Tant que postes et locaux ne sont pas chargés, on affiche le chargement.
  it("affiche le chargement pendant la requête", () => {
    api.listerPostes.mockReturnValue(new Promise(() => {}));
    afficher();
    expect(screen.getByText("Chargement…")).toBeInTheDocument();
  });

  // Vérifie les libellés des options : nom du local trouvé, ou id du local en repli, et priorité MOYENNE par défaut.
  it("affiche le formulaire avec les postes et la priorité par défaut", async () => {
    afficher();
    const champs = await formulairePret();
    expect(screen.getByRole("option", { name: "[A-101] PC-01 (Fonctionnel)" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "[99] PC-02 (Hors service)" })).toBeInTheDocument();
    expect(champs.priorite).toHaveValue("MOYENNE");
    expect(screen.getByRole("link", { name: "Retourner aux incidents" })).toHaveAttribute("href", "/incidents");
  });

  // Si le chargement initial échoue, l'erreur est affichée au-dessus du formulaire.
  it("affiche l'erreur si le chargement des postes échoue", async () => {
    api.listerPostes.mockRejectedValue(new Error("Postes indisponibles"));
    afficher();
    expect(await screen.findByRole("alert")).toHaveTextContent("Postes indisponibles");
  });

  // Sans poste sélectionné, l'envoi est refusé avec un message et l'API n'est jamais appelée.
  it("refuse l'envoi si aucun poste n'est sélectionné", async () => {
    afficher();
    const champs = await formulairePret();
    await userEvent.type(champs.description, "Écran noir");
    await userEvent.click(champs.envoyer);
    expect(await screen.findByRole("alert")).toHaveTextContent("Veuillez sélectionner un poste.");
    expect(api.creerIncident).not.toHaveBeenCalled();
  });

  // Envoi complet : les données sont transmises à l'API puis on est redirigé vers la page de détail.
  it("crée l'incident et redirige vers son détail", async () => {
    api.creerIncident.mockResolvedValue({ id: 42 });
    afficher();
    const champs = await formulairePret();
    await userEvent.type(champs.description, "Écran noir");
    await userEvent.selectOptions(champs.poste, "1");
    await userEvent.selectOptions(champs.priorite, "HAUTE");
    await userEvent.type(champs.technicien, "Marie");
    await userEvent.click(champs.envoyer);
    expect(await screen.findByText("Page de détail")).toBeInTheDocument();
    expect(api.creerIncident).toHaveBeenCalledWith({
      description: "Écran noir",
      priorite: "HAUTE",
      posteId: 1,
      technicienAssigne: "Marie",
    });
  });

  // Sans technicien saisi, la valeur envoyée à l'API est null plutôt qu'une chaîne vide.
  it("envoie null comme technicien s'il est vide", async () => {
    api.creerIncident.mockResolvedValue({ id: 43 });
    afficher();
    const champs = await formulairePret();
    await userEvent.type(champs.description, "Clavier cassé");
    await userEvent.selectOptions(champs.poste, "2");
    await userEvent.click(champs.envoyer);
    expect(await screen.findByText("Page de détail")).toBeInTheDocument();
    expect(api.creerIncident).toHaveBeenCalledWith(
      expect.objectContaining({ posteId: 2, technicienAssigne: null }),
    );
  });

  // Si l'API refuse la création, l'erreur est affichée, on reste sur le formulaire et le bouton se réactive.
  it("affiche l'erreur si la création échoue", async () => {
    api.creerIncident.mockRejectedValue(new Error("Poste invalide"));
    afficher();
    const champs = await formulairePret();
    await userEvent.type(champs.description, "Écran noir");
    await userEvent.selectOptions(champs.poste, "1");
    await userEvent.click(champs.envoyer);
    expect(await screen.findByRole("alert")).toHaveTextContent("Poste invalide");
    expect(champs.envoyer).toBeEnabled();
  });

  // Pendant l'envoi, le bouton affiche « Envoi… » et est désactivé pour éviter les doubles soumissions.
  it("désactive le bouton pendant l'envoi", async () => {
    let terminer;
    api.creerIncident.mockReturnValue(new Promise((resolve) => (terminer = resolve)));
    afficher();
    const champs = await formulairePret();
    await userEvent.type(champs.description, "Écran noir");
    await userEvent.selectOptions(champs.poste, "1");
    await userEvent.click(champs.envoyer);
    expect(await screen.findByRole("button", { name: "Envoi…" })).toBeDisabled();
    terminer({ id: 44 });
    expect(await screen.findByText("Page de détail")).toBeInTheDocument();
  });
});
