import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/client";
import { ETATS_POSTE, PRIORITES, libelleDe } from "../constantes";
import { MessageErreur } from "../components/EtatsAffichage";
import ChampSelect from "../components/ChampSelect";

export default function CreerIncident() {
  const navigate = useNavigate();
  const [postes, setPostes] = useState([]);
  const [description, setDescription] = useState("");
  const [priorite, setPriorite] = useState("MOYENNE");
  const [posteId, setPosteId] = useState("");
  const [technicienAssigne, setTechnicienAssigne] = useState("");
  const [erreur, setErreur] = useState(null);
  const [enCours, setEnCours] = useState(false);

  useEffect(() => {
    api
      .listerPostes()
      .then(setPostes)
      .catch((e) => setErreur(e.message));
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
      navigate(`/incidents/${incident.id}`);
    } catch (e) {
      setErreur(e.message);
    } finally {
      setEnCours(false);
    }
  }

  return (
    <section>
      <h1>Signaler un incident</h1>
      {erreur && <MessageErreur message={erreur} />}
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
            libelle: `Poste ${poste.numero} (${libelleDe(ETATS_POSTE, poste.etat)})`,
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
