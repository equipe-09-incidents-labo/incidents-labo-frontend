import { describe, expect, it } from "vitest";
import { ETATS_POSTE, PRIORITES, STATUTS, libelleDe } from "./constantes";

describe("libelleDe", () => {
  // Vérifie que chaque liste de constantes traduit bien une valeur technique en libellé affichable.
  it("retourne le libellé correspondant à la valeur", () => {
    expect(libelleDe(PRIORITES, "HAUTE")).toBe("Haute");
    expect(libelleDe(STATUTS, "EN_COURS")).toBe("En cours");
    expect(libelleDe(ETATS_POSTE, "HORS_SERVICE")).toBe("Hors service");
  });

  // Vérifie le repli (opérateur ??) : une valeur absente de la liste est retournée telle quelle.
  it("retourne la valeur brute si elle est inconnue", () => {
    expect(libelleDe(STATUTS, "INCONNU")).toBe("INCONNU");
  });
});
