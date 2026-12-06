import CarteLien from "./CarteLien";
import BadgePriorite from "../badges/BadgePriorite";
import BadgeStatut from "../badges/BadgeStatut";

export default function CarteIncident({ incident }) {
  return (
    <CarteLien to={`/incidents/${incident.id}`} titre={incident.description}>
      <p>
        <BadgePriorite priorite={incident.priorite} />
        <BadgeStatut statut={incident.statut} />
      </p>
    </CarteLien>
  );
}
