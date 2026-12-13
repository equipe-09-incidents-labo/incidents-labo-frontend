import { PRIORITES, STATUTS } from "../constantes";
import ChampSelect from "./ChampSelect";

// Barre de recherche et de filtres des incidents. Le parent possède l'état : ce composant est contrôlé.
export default function FiltresIncidents({ filtres, locaux, onChange, onReinitialiser }) {
  const filtresActifs = Object.values(filtres).some((valeur) => valeur !== "");

  return (
    <div className="barre-filtres" role="search">
      <label className="champ-recherche">
        Recherche
        <input
          type="search"
          value={filtres.recherche}
          placeholder="Description de l'incident…"
          onChange={(evenement) => onChange("recherche", evenement.target.value)}
        />
      </label>

      <ChampSelect
        libelle="Local"
        valeur={filtres.localId}
        onChange={(valeur) => onChange("localId", valeur)}
        optionVide={{ valeur: "", libelle: "Tous" }}
        options={locaux.map((local) => ({ valeur: local.id, libelle: local.nom }))}
      />
      <ChampSelect
        libelle="Statut"
        valeur={filtres.statut}
        onChange={(valeur) => onChange("statut", valeur)}
        optionVide={{ valeur: "", libelle: "Tous" }}
        options={STATUTS}
      />
      <ChampSelect
        libelle="Priorité"
        valeur={filtres.priorite}
        onChange={(valeur) => onChange("priorite", valeur)}
        optionVide={{ valeur: "", libelle: "Toutes" }}
        options={PRIORITES}
      />

      <label>
        Date de début
        <input
          type="date"
          value={filtres.dateDebut}
          max={filtres.dateFin || undefined}
          onChange={(evenement) => onChange("dateDebut", evenement.target.value)}
        />
      </label>
      <label>
        Date de fin
        <input
          type="date"
          value={filtres.dateFin}
          min={filtres.dateDebut || undefined}
          onChange={(evenement) => onChange("dateFin", evenement.target.value)}
        />
      </label>

      <button type="button" className="bouton" disabled={!filtresActifs} onClick={onReinitialiser}>
        Réinitialiser
      </button>
    </div>
  );
}
