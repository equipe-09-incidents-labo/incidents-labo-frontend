export const PRIORITES = [
  { valeur: "HAUTE", libelle: "Haute" },
  { valeur: "MOYENNE", libelle: "Moyenne" },
  { valeur: "BASSE", libelle: "Basse" },
];

export const STATUTS = [
  { valeur: "OUVERT", libelle: "Ouvert" },
  { valeur: "ASSIGNE", libelle: "Assigné" },
  { valeur: "EN_COURS", libelle: "En cours" },
  { valeur: "RESOLU", libelle: "Résolu" },
  { valeur: "FERME", libelle: "Fermé" },
];

export const ETATS_POSTE = [
  { valeur: "FONCTIONNEL", libelle: "Fonctionnel" },
  { valeur: "HORS_SERVICE", libelle: "Hors service" },
];

export function libelleDe(liste, valeur) {
  return liste.find((element) => element.valeur === valeur)?.libelle ?? valeur;
}
