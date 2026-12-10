import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import BarreNavigation from "./BarreNavigation";
import ChampSelect from "./ChampSelect";
import Chargement, { MessageErreur } from "./EtatsAffichage";
import BadgePoste from "./badges/BadgePoste";
import BadgePriorite from "./badges/BadgePriorite";
import BadgeStatut from "./badges/BadgeStatut";
import CarteIncident from "./cartes/CarteIncident";
import CarteLien from "./cartes/CarteLien";
import CartePoste from "./cartes/CartePoste";

describe("badges", () => {
  // Un poste hors service doit recevoir la classe de variante « danger ».
  it("BadgePoste affiche la variante danger pour un poste hors service", () => {
    render(<BadgePoste etat="HORS_SERVICE" />);
    expect(screen.getByText("Hors service")).toHaveClass("badge--danger");
  });

  // Tout autre état (ici fonctionnel) doit recevoir la classe de variante « succès ».
  it("BadgePoste affiche la variante succès pour un poste fonctionnel", () => {
    render(<BadgePoste etat="FONCTIONNEL" />);
    expect(screen.getByText("Fonctionnel")).toHaveClass("badge--succes");
  });

  // Le badge affiche le libellé français et une classe CSS dérivée de la priorité.
  it("BadgePriorite affiche le libellé et la classe de la priorité", () => {
    render(<BadgePriorite priorite="HAUTE" />);
    expect(screen.getByText("Haute")).toHaveClass("badge--priorite-haute");
  });

  // Le badge affiche le libellé français et une classe CSS dérivée du statut.
  it("BadgeStatut affiche le libellé et la classe du statut", () => {
    render(<BadgeStatut statut="EN_COURS" />);
    expect(screen.getByText("En cours")).toHaveClass("badge--statut-en_cours");
  });
});

describe("EtatsAffichage", () => {
  // Le composant de chargement affiche son texte d'attente.
  it("Chargement affiche un message de chargement", () => {
    render(<Chargement />);
    expect(screen.getByText("Chargement…")).toBeInTheDocument();
  });

  // Le message d'erreur est exposé avec le rôle « alert » pour les lecteurs d'écran.
  it("MessageErreur affiche le message dans une alerte", () => {
    render(<MessageErreur message="Boum" />);
    expect(screen.getByRole("alert")).toHaveTextContent("Boum");
  });
});

describe("ChampSelect", () => {
  const options = [
    { valeur: "A", libelle: "Option A" },
    { valeur: "B", libelle: "Option B" },
  ];

  // Avec optionVide, le select contient l'option vide en plus des deux options fournies (3 au total).
  it("affiche les options et l'option vide", () => {
    render(
      <ChampSelect
        libelle="Choix"
        valeur=""
        onChange={() => {}}
        options={options}
        optionVide={{ valeur: "", libelle: "— Aucun —" }}
      />,
    );
    expect(screen.getAllByRole("option")).toHaveLength(3);
    expect(screen.getByRole("option", { name: "— Aucun —" })).toBeInTheDocument();
  });

  // Sans optionVide, seules les options fournies sont affichées (2 au total).
  it("n'affiche pas d'option vide si elle n'est pas fournie", () => {
    render(<ChampSelect libelle="Choix" valeur="A" onChange={() => {}} options={options} />);
    expect(screen.getAllByRole("option")).toHaveLength(2);
  });

  // Choisir une option déclenche onChange avec la valeur (et non le libellé) de l'option.
  it("appelle onChange avec la valeur sélectionnée", async () => {
    const onChange = vi.fn();
    render(<ChampSelect libelle="Choix" valeur="A" onChange={onChange} options={options} />);
    await userEvent.selectOptions(screen.getByLabelText("Choix"), "B");
    expect(onChange).toHaveBeenCalledWith("B");
  });
});

describe("BarreNavigation", () => {
  // La barre de navigation expose les liens Locaux (/) et Incidents (/incidents).
  it("affiche les liens de navigation", () => {
    render(
      <MemoryRouter>
        <BarreNavigation />
      </MemoryRouter>,
    );
    expect(screen.getByRole("link", { name: "Locaux" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "Incidents" })).toHaveAttribute("href", "/incidents");
  });
});

describe("cartes", () => {
  // La carte est un lien vers la cible, avec son titre en h2 et ses enfants affichés.
  it("CarteLien affiche un lien avec titre et contenu", () => {
    render(
      <MemoryRouter>
        <ul>
          <CarteLien to="/cible" titre="Titre">
            <p>Contenu</p>
          </CarteLien>
        </ul>
      </MemoryRouter>,
    );
    expect(screen.getByRole("link")).toHaveAttribute("href", "/cible");
    expect(screen.getByRole("heading", { name: "Titre" })).toBeInTheDocument();
    expect(screen.getByText("Contenu")).toBeInTheDocument();
  });

  // La carte d'incident lie vers /incidents/<id> et affiche description, priorité et statut.
  it("CarteIncident affiche la description, la priorité et le statut", () => {
    const incident = { id: 12, description: "Écran noir", priorite: "BASSE", statut: "OUVERT" };
    render(
      <MemoryRouter>
        <ul>
          <CarteIncident incident={incident} />
        </ul>
      </MemoryRouter>,
    );
    expect(screen.getByRole("link")).toHaveAttribute("href", "/incidents/12");
    expect(screen.getByText("Écran noir")).toBeInTheDocument();
    expect(screen.getByText("Basse")).toBeInTheDocument();
    expect(screen.getByText("Ouvert")).toBeInTheDocument();
  });

  // La carte de poste affiche le numéro en titre et le badge d'état (sans lien).
  it("CartePoste affiche le numéro et l'état du poste", () => {
    render(
      <ul>
        <CartePoste poste={{ id: 1, numero: "PC-01", etat: "FONCTIONNEL" }} />
      </ul>,
    );
    expect(screen.getByRole("heading", { name: "PC-01" })).toBeInTheDocument();
    expect(screen.getByText("Fonctionnel")).toBeInTheDocument();
  });
});
