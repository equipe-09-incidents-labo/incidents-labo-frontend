import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api/client";
import { ETATS_POSTE, STATUTS, libelleDe } from "../constantes";
import Chargement, { MessageErreur } from "../components/EtatsAffichage";
import BadgePriorite from "../components/badges/BadgePriorite";
import BadgeStatut from "../components/badges/BadgeStatut";

export default function DetailIncident() {
  const { id } = useParams();
  const [incident, setIncident] = useState(null);
  const [poste, setPoste] = useState(null);
  const [historique, setHistorique] = useState([]);
  const [erreur, setErreur] = useState(null);

  const charger = useCallback(() => {
    api
      .trouverIncident(id)
      .then((incidentCharge) => {
        setIncident(incidentCharge);
        api
          .listerHistoriqueIncident(id)
          .then(setHistorique)
          .catch(() => setHistorique([]));
        return api.trouverPoste(incidentCharge.posteId);
      })
      .then(setPoste)
      .catch((e) => setErreur(e.message));
  }, [id]);

  useEffect(() => {
    charger();
  }, [charger]);

  async function changerStatut(nouveauStatut) {
    try {
      const miseAJour = await api.changerStatutIncident(id, nouveauStatut);
      setIncident(miseAJour);
      const historiqueMisAJour = await api.listerHistoriqueIncident(id);
      setHistorique(historiqueMisAJour || []);
    } catch (e) {
      setErreur(e.message);
    }
  }

  if (erreur) return <MessageErreur message={erreur} />;
  if (!incident) return <Chargement />;

  const estFerme = incident.statut === "FERME";

  return (
    <section>
      <Link to="/incidents" className="lien-retour">
        ← Retour aux incidents
      </Link>
      <h1>Incident #{incident.id}</h1>
      <p className="description-incident">{incident.description}</p>

      <dl className="fiche-details">
        <dt>Priorité</dt>
        <dd>
          <BadgePriorite priorite={incident.priorite} />
        </dd>
        <dt>Statut</dt>
        <dd>
          <BadgeStatut statut={incident.statut} />
        </dd>
        <dt>Poste</dt>
        <dd>{poste ? `Poste ${poste.numero} (${libelleDe(ETATS_POSTE, poste.etat)})` : "—"}</dd>
        <dt>Signalé le</dt>
        <dd>{new Date(incident.dateSignalement).toLocaleString("fr-CA")}</dd>
        <dt>Technicien assigné</dt>
        <dd>{incident.technicienAssigne || "Aucun"}</dd>
      </dl>

      <div className="actions-statut">
        <p>{estFerme ? "Cet incident est fermé et ne peut plus être modifié." : "Changer le statut :"}</p>
        {STATUTS.map(({ valeur, libelle }) => (
          <button
            key={valeur}
            type="button"
            className="bouton"
            disabled={estFerme || valeur === incident.statut}
            onClick={() => changerStatut(valeur)}
          >
            {libelle}
          </button>
        ))}
      </div>

      <div className="historique-statuts">
        <h2>Historique des statuts</h2>
        {historique.length === 0 ? (
          <p>Aucun changement enregistré.</p>
        ) : (
          <ul className="liste-historique">
            {historique.map((entree) => (
              <li
                key={`${entree.dateChangement}-${entree.ancienStatut || "INIT"}-${entree.nouveauStatut}`}
                className="entree-historique"
              >
                <span className="transition-historique">
                  {entree.ancienStatut ? (
                    <>
                      <BadgeStatut statut={entree.ancienStatut} /> →{" "}
                      <BadgeStatut statut={entree.nouveauStatut} />
                    </>
                  ) : (
                    <>
                      Création : <BadgeStatut statut={entree.nouveauStatut} />
                    </>
                  )}
                </span>
                <span className="date-historique">
                  {new Date(entree.dateChangement).toLocaleString("fr-CA")}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
