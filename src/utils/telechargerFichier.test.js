import { afterEach, describe, expect, it, vi } from "vitest";
import telechargerFichier from "./telechargerFichier";

describe("telechargerFichier", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  // jsdom n'implémente pas les URL de Blob : on les remplace et on observe le clic sur le lien.
  it("clique sur un lien de téléchargement puis libère l'URL", () => {
    const createObjectURL = vi.fn(() => "blob:test");
    const revokeObjectURL = vi.fn();
    vi.stubGlobal("URL", { createObjectURL, revokeObjectURL });
    const clic = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function () {
      expect(this.getAttribute("href")).toBe("blob:test");
      expect(this.download).toBe("incidents.csv");
    });
    const blob = new Blob(["a,b"]);

    telechargerFichier(blob, "incidents.csv");

    expect(createObjectURL).toHaveBeenCalledWith(blob);
    expect(clic).toHaveBeenCalledOnce();
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:test");
    expect(document.querySelector("a")).toBeNull();
  });
});
