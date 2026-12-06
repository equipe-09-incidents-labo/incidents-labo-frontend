import { PRIORITES, libelleDe } from "../../constantes";

export default function BadgePriorite({ priorite }) {
  return (
    <span className={`badge badge--priorite-${priorite?.toLowerCase()}`}>
      {libelleDe(PRIORITES, priorite)}
    </span>
  );
}
