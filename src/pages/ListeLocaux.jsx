import { useEffect, useState } from "react";
import { api } from "../api/client";
import Chargement, { MessageErreur } from "../components/EtatsAffichage";
import CarteLien from "../components/cartes/CarteLien";

export default function ListeLocaux() {
  const [locaux, setLocaux] = useState(null);
  const [erreur, setErreur] = useState(null);

  useEffect(() => {
    api
      .listerLocaux()
      .then(setLocaux)
      .catch((e) => setErreur(e.message));
  }, []);

  if (erreur) return <MessageErreur message={erreur} />;
  if (!locaux) return <Chargement />;

  return (
    <section>
      <h1>Locaux</h1>
      <p className="sous-titre">Sélectionnez un local pour consulter ses postes informatiques.</p>
      <ul className="liste-cartes">
        {locaux.map((local) => (
          <CarteLien key={local.id} to={`/locaux/${local.id}/postes`} titre={local.nom}>
            <p>{local.batiment}</p>
          </CarteLien>
        ))}
      </ul>
    </section>
  );
}
