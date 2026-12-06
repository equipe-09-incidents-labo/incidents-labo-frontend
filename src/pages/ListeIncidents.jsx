import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import { PRIORITES, STATUTS } from "../constantes";
import Chargement, { MessageErreur } from "../components/EtatsAffichage";
import CarteIncident from "../components/cartes/CarteIncident";
import ChampSelect from "../components/ChampSelect";

export default function ListeIncidents() {
  const [incidents, setIncidents] = useState(null);
  const [erreur, setErreur] = useState(null);
  const [filtreStatut, setFiltreStatut] = useState("TOUS");
  const [filtrePriorite, setFiltrePriorite] = useState("TOUTES");

  useEffect(() => {
    api
      .listerIncidents()
      .then(setIncidents)
      .catch((e) => setErreur(e.message));
  }, []);

  const incidentsFiltres = useMemo(() => {
    if (!incidents) return [];
    return incidents.filter((incident) => {
      const okStatut = filtreStatut === "TOUS" || incident.statut === filtreStatut;
      const okPriorite = filtrePriorite === "TOUTES" || incident.priorite === filtrePriorite;
      return okStatut && okPriorite;
    });
  }, [incidents, filtreStatut, filtrePriorite]);

  if (erreur) return <MessageErreur message={erreur} />;
  if (!incidents) return <Chargement />;

  return (
    <section>
      <div className="entete-page">
        <h1>Incidents</h1>
        <Link className="bouton bouton--principal" to="/incidents/nouveau">
          + Signaler un incident
        </Link>
      </div>

      <div className="barre-filtres">
        <ChampSelect
          libelle="Statut"
          valeur={filtreStatut}
          onChange={setFiltreStatut}
          optionVide={{ valeur: "TOUS", libelle: "Tous" }}
          options={STATUTS}
        />
        <ChampSelect
          libelle="Priorité"
          valeur={filtrePriorite}
          onChange={setFiltrePriorite}
          optionVide={{ valeur: "TOUTES", libelle: "Toutes" }}
          options={PRIORITES}
        />
      </div>

      {incidentsFiltres.length === 0 && (
        <p className="etat-info">Aucun incident ne correspond aux filtres sélectionnés.</p>
      )}

      <ul className="liste-cartes">
        {incidentsFiltres.map((incident) => (
          <CarteIncident key={incident.id} incident={incident} />
        ))}
      </ul>
    </section>
  );
}
