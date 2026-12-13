// Déclenche l'enregistrement d'un Blob par le navigateur, sous le nom donné.
export default function telechargerFichier(blob, nom) {
  const url = URL.createObjectURL(blob);
  const lien = document.createElement("a");
  lien.href = url;
  lien.download = nom;
  document.body.appendChild(lien);
  lien.click();
  lien.remove();
  URL.revokeObjectURL(url);
}
