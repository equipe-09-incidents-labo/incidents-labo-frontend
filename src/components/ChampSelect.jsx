export default function ChampSelect({ libelle, valeur, onChange, options, optionVide }) {
  return (
    <label>
      {libelle}
      <select value={valeur} onChange={(evenement) => onChange(evenement.target.value)}>
        {optionVide && <option value={optionVide.valeur}>{optionVide.libelle}</option>}
        {options.map((option) => (
          <option key={option.valeur} value={option.valeur}>
            {option.libelle}
          </option>
        ))}
      </select>
    </label>
  );
}
