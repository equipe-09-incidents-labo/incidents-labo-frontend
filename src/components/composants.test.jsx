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
  it("BadgePoste affiche la variante danger pour un poste hors service", () => {
    render(<BadgePoste etat="HORS_SERVICE" />);
    expect(screen.getByText("Hors service")).toHaveClass("badge--danger");
  });

  it("BadgePoste affiche la variante succès pour un poste fonctionnel", () => {
    render(<BadgePoste etat="FONCTIONNEL" />);
    expect(screen.getByText("Fonctionnel")).toHaveClass("badge--succes");
  });

  it("BadgePriorite affiche le libellé et la classe de la priorité", () => {
    render(<BadgePriorite priorite="HAUTE" />);
    expect(screen.getByText("Haute")).toHaveClass("badge--priorite-haute");
  });

  it("BadgeStatut affiche le libellé et la classe du statut", () => {
    render(<BadgeStatut statut="EN_COURS" />);
    expect(screen.getByText("En cours")).toHaveClass("badge--statut-en_cours");
  });
});

describe("EtatsAffichage", () => {
  it("Chargement affiche un message de chargement", () => {
    render(<Chargement />);
    expect(screen.getByText("Chargement…")).toBeInTheDocument();
  });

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

  it("n'affiche pas d'option vide si elle n'est pas fournie", () => {
    render(<ChampSelect libelle="Choix" valeur="A" onChange={() => {}} options={options} />);
    expect(screen.getAllByRole("option")).toHaveLength(2);
  });

  it("appelle onChange avec la valeur sélectionnée", async () => {
    const onChange = vi.fn();
    render(<ChampSelect libelle="Choix" valeur="A" onChange={onChange} options={options} />);
    await userEvent.selectOptions(screen.getByLabelText("Choix"), "B");
    expect(onChange).toHaveBeenCalledWith("B");
  });
});

describe("BarreNavigation", () => {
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
