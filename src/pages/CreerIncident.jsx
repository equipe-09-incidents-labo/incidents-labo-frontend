import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { api } from "../api/client";
import { ETATS_POSTE, PRIORITES, libelleDe } from "../constantes";
import Chargement, { MessageErreur } from "../components/EtatsAffichage";
import ChampSelect from "../components/ChampSelect";

export default function CreerIncident() {
  const navigate = useNavigate();
  const [postes, setPostes] = useState([]);
  const [locaux, setLocaux] = useState([])
  const [description, setDescription] = useState("");
  const [priorite, setPriorite] = useState("MOYENNE");
  const [posteId, setPosteId] = useState("");
  const [technicienAssigne, setTechnicienAssigne] = useState("");
  const [erreur, setErreur] = useState(null);
  const [enCours, setEnCours] = useState(false);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    Promise.all([api.listerPostes(), api.listerLocaux()])
      .then(([postesCharges, locauxCharges]) => {
        setPostes(postesCharges);
        setLocaux(locauxCharges);
      })
      .catch((e) => setErreur(e.message))
      .finally(() => setChargement(false));
  }, []);

  async function soumettre(evenement) {
    evenement.preventDefault();
    setErreur(null);
    if (!posteId) {
      setErreur("Veuillez sélectionner un poste.");
      return;
    }
    setEnCours(true);
    try {
      const incident = await api.creerIncident({
        description,
        priorite,
        posteId: Number(posteId),
        technicienAssigne: technicienAssigne || null,
      });
      await navigate(`/incidents/${incident.id}`);
    } catch (e) {
      setErreur(e.message);
    } finally {
      setEnCours(false);
    }
  }

  function findLocalById(localId) {
    return locaux.find((local) => local.id == localId)?.nom ?? localId;
  }

  if (chargement) return <Chargement />;

  return (
    <section>
      {erreur && <MessageErreur message={erreur} />}
      <div className="entete-page">
        <h1>Signaler un incident</h1>
        <Link className="bouton bouton--principal" to="/incidents">
          Retourner aux incidents
        </Link>
      </div>
      <form className="formulaire" onSubmit={soumettre}>
        <label>
          Description du problème
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
            rows={4}
          />
        </label>

        <ChampSelect
          libelle="Poste concerné"
          valeur={posteId}
          onChange={setPosteId}
          optionVide={{ valeur: "", libelle: "— Sélectionner un poste —" }}
          options={postes.map((poste) => ({
            valeur: poste.id,
            libelle: `[${findLocalById(poste.localId)}] ${poste.numero} (${libelleDe(ETATS_POSTE, poste.etat)})`,
          }))}
          required
        />

        <ChampSelect
          libelle="Priorité"
          valeur={priorite}
          onChange={setPriorite}
          options={PRIORITES}
        />

        <label>
          Technicien assigné (optionnel)
          <input
            type="text"
            value={technicienAssigne}
            onChange={(e) => setTechnicienAssigne(e.target.value)}
          />
        </label>

        <button type="submit" className="bouton bouton--principal" disabled={enCours}>
          {enCours ? "Envoi…" : "Signaler l’incident"}
        </button>
      </form>
    </section>
  );
}
