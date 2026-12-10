import { describe, expect, it } from "vitest";
import { ETATS_POSTE, PRIORITES, STATUTS, libelleDe } from "./constantes";

describe("libelleDe", () => {
  it("retourne le libellé correspondant à la valeur", () => {
    expect(libelleDe(PRIORITES, "HAUTE")).toBe("Haute");
    expect(libelleDe(STATUTS, "EN_COURS")).toBe("En cours");
    expect(libelleDe(ETATS_POSTE, "HORS_SERVICE")).toBe("Hors service");
  });

  it("retourne la valeur brute si elle est inconnue", () => {
    expect(libelleDe(STATUTS, "INCONNU")).toBe("INCONNU");
  });
});
