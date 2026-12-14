import { useEffect, useState } from "react";
import { api } from "../api/client";
import Chargement, { MessageErreur } from "../components/EtatsAffichage";
import CarteLien from "../components/cartes/CarteLien";

export default function StatistiquesLocaux() {
  const [statistiques, setStatistiques] = useState(null);
  const [erreur, setErreur] = useState(null);

  useEffect(() => {
    api
      .listerStatistiquesLocaux()
      .then(setStatistiques)
      .catch((e) => setErreur(e.message));
  }, []);

  if (erreur) return <MessageErreur message={erreur} />;
  if (!statistiques) return <Chargement />;

  return (
    <section>
      <h1>Statistiques par local</h1>
      <p className="sous-titre">
        Vue d&apos;ensemble des incidents ouverts, temps moyen de résolution et poste le plus signalé.
      </p>
      {statistiques.length === 0 ? (
        <p>Aucune statistique disponible.</p>
      ) : (
        <ul className="liste-cartes">
          {statistiques.map((stat) => (
            <CarteLien
              key={stat.localId}
              to={`/locaux/${stat.localId}/postes`}
              titre={`${stat.nomLocal} (${stat.batiment})`}
            >
              <p>Incidents ouverts : {stat.incidentsOuverts} / {stat.totalIncidents}</p>
              <p>Temps moyen de résolution : {stat.tempsMoyenResolutionHeures} h</p>
              <p>Poste le plus signalé : {stat.posteLePlusSignale}</p>
            </CarteLien>
          ))}
        </ul>
      )}
    </section>
  );
}
