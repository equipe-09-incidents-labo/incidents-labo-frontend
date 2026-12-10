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
  const [erreur, setErreur] = useState(null);

  const charger = useCallback(() => {
    api
      .trouverIncident(id)
      .then((incidentCharge) => {
        setIncident(incidentCharge);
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
    } catch (e) {
      setErreur(e.message);
    }
  }

  if (erreur) return <MessageErreur message={erreur} />;
  if (!incident) return <Chargement />;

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
        <p>Changer le statut :</p>
        {STATUTS.map(({ valeur, libelle }) => (
          <button
            key={valeur}
            className="bouton"
            disabled={valeur === incident.statut}
            onClick={() => changerStatut(valeur)}
          >
            {libelle}
          </button>
        ))}
      </div>
    </section>
  );
}
