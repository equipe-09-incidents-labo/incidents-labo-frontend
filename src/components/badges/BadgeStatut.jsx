import { STATUTS, libelleDe } from "../../constantes";

export default function BadgeStatut({ statut }) {
  return (
    <span className={`badge badge--statut-${statut?.toLowerCase()}`}>
      {libelleDe(STATUTS, statut)}
    </span>
  );
}