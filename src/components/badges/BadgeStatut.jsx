import { STATUTS, libelleDe } from "../../constantes";

export default function BadgeStatut({ statut }) {
  return <span className="badge">{libelleDe(STATUTS, statut)}</span>;
}
