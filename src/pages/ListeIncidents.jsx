import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import Chargement, { MessageErreur } from "../components/EtatsAffichage";
import CarteIncident from "../components/cartes/CarteIncident";
import FiltresIncidents from "../components/FiltresIncidents";
import useDebounce from "../hooks/useDebounce";
import telechargerFichier from "../utils/telechargerFichier";

const DELAI_RECHERCHE_MS = 300;

const FILTRES_VIDES = {
  recherche: "",
  localId: "",
  priorite: "",
  statut: "",
  dateDebut: "",
  dateFin: "",
};

export default function ListeIncidents() {
  // Dernier résultat reçu : { cle, incidents, erreur }, où cle identifie les filtres de la requête.
  const [resultat, setResultat] = useState(null);
  const [locaux, setLocaux] = useState([]);
  const [filtres, setFiltres] = useState(FILTRES_VIDES);
  const [erreurLocaux, setErreurLocaux] = useState(null);
  const [exportEnCours, setExportEnCours] = useState(false);
  const [erreurExport, setErreurExport] = useState(null);

  // La recherche texte est temporisée pour ne pas appeler l'API à chaque frappe ;
  // un champ vidé (ou réinitialisé) s'applique immédiatement.
  const rechercheTemporisee = useDebounce(filtres.recherche, DELAI_RECHERCHE_MS);
  const recherche = filtres.recherche === "" ? "" : rechercheTemporisee;
  const { localId, priorite, statut, dateDebut, dateFin } = filtres;

  useEffect(() => {
    api
      .listerLocaux()
      .then(setLocaux)
      .catch((e) => setErreurLocaux(e.message));
  }, []);

  const parametres = useMemo(
    () => ({ recherche, localId, priorite, statut, dateDebut, dateFin }),
    [recherche, localId, priorite, statut, dateDebut, dateFin],
  );
  const cle = JSON.stringify(parametres);

  useEffect(() => {
    // Ignore la réponse d'une requête devenue obsolète (un filtre a changé entre-temps).
    let obsolete = false;
    api
      .listerIncidents(parametres)
      .then((incidents) => {
        if (!obsolete) setResultat({ cle, incidents, erreur: null });
      })
      .catch((e) => {
        if (!obsolete) setResultat({ cle, incidents: null, erreur: e.message });
      });
    return () => {
      obsolete = true;
    };
  }, [parametres, cle]);

  // Une requête est en cours tant que le dernier résultat ne correspond pas aux filtres affichés.
  const enCours = resultat?.cle !== cle;

  function modifierFiltre(champ, valeur) {
    setErreurExport(null);
    setFiltres((precedents) => ({ ...precedents, [champ]: valeur }));
  }

  function reinitialiserFiltres() {
    setErreurExport(null);
    setFiltres(FILTRES_VIDES);
  }

  // Exporte selon les filtres à l'écran, sans attendre la temporisation de la recherche.
  async function exporterCsv() {
    setErreurExport(null);
    setExportEnCours(true);
    try {
      const fichier = await api.exporterIncidents(filtres);
      telechargerFichier(fichier, "incidents.csv");
    } catch (e) {
      setErreurExport(e.message);
    } finally {
      setExportEnCours(false);
    }
  }

  const aDesFiltres = Object.values(filtres).some((valeur) => valeur !== "");

  return (
    <section>
      <div className="entete-page">
        <h1>Incidents</h1>
        <div className="entete-page__actions">
          <button type="button" className="bouton" disabled={exportEnCours} onClick={exporterCsv}>
            {exportEnCours ? "Exportation…" : "Exporter en CSV"}
          </button>
          <Link className="bouton bouton--principal" to="/incidents/nouveau">
            + Signaler un incident
          </Link>
        </div>
      </div>

      <FiltresIncidents
        filtres={filtres}
        locaux={locaux}
        onChange={modifierFiltre}
        onReinitialiser={reinitialiserFiltres}
      />

      {erreurLocaux && <MessageErreur message={erreurLocaux} />}
      {erreurExport && <MessageErreur message={erreurExport} />}

      {!resultat && <Chargement />}
      {resultat?.erreur && <MessageErreur message={resultat.erreur} />}
      {resultat?.incidents && (
        <>
          {resultat.incidents.length === 0 && (
            <p className="etat-info">
              {aDesFiltres
                ? "Aucun incident ne correspond aux filtres sélectionnés."
                : "Aucun incident signalé."}
            </p>
          )}
          <ul className="liste-cartes" aria-busy={enCours}>
            {resultat.incidents.map((incident) => (
              <CarteIncident key={incident.id} incident={incident} />
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
