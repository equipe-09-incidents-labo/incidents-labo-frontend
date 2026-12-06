import { ETATS_POSTE, libelleDe } from "../../constantes";

export default function BadgePoste({ etat }) {
  const variante = etat === "HORS_SERVICE" ? "danger" : "succes";
  return <span className={`badge badge--${variante}`}>{libelleDe(ETATS_POSTE, etat)}</span>;
}
