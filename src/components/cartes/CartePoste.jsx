import BadgePoste from "../badges/BadgePoste";

export default function CartePoste({ poste }) {
  return (
    <li className="carte">
      <h2>Poste {poste.numero}</h2>
      <p>
        <BadgePoste etat={poste.etat} />
      </p>
    </li>
  );
}
