// ADM-01 (plan, § 8.1) : la portée du responsable pédagogique.
import { couplesDansPortee, normaliserPortee } from "../../services/habilitations/portee.js";

const objet = (id_filiere, niveau, cycle = "licence") => ({ id_filiere, niveau, cycle });

test("école, filière, filière et niveau, cycle", () => {
    expect(couplesDansPortee([{ type: "ecole" }], [objet(9, "L3")])).toBe(true);
    expect(couplesDansPortee([{ type: "filiere", id_filiere: 2 }], [objet(2, "L3")])).toBe(true);
    expect(couplesDansPortee([{ type: "filiere", id_filiere: 2 }], [objet(3, "L3")])).toBe(false);
    expect(couplesDansPortee([{ type: "filiere_niveau", id_filiere: 2, niveau: "L3" }], [objet(2, "L3")])).toBe(true);
    expect(couplesDansPortee([{ type: "filiere_niveau", id_filiere: 2, niveau: "L3" }], [objet(2, "L2")])).toBe(false);
    expect(couplesDansPortee([{ type: "cycle", cycle: "master" }], [objet(5, "M1", "master")])).toBe(true);
    expect(couplesDansPortee([{ type: "cycle", cycle: "master" }], [objet(5, "L1", "licence")])).toBe(false);
});

test("plusieurs portées : leur réunion", () => {
    const portees = [{ type: "filiere", id_filiere: 2 }, { type: "filiere_niveau", id_filiere: 4, niveau: "L1" }];
    expect(couplesDansPortee(portees, [objet(4, "L1")])).toBe(true);
    expect(couplesDansPortee(portees, [objet(2, "L1"), objet(4, "L1")])).toBe(true);
});

test("un objet à deux filières dont une hors portée est refusé", () => {
    expect(couplesDansPortee([{ type: "filiere", id_filiere: 2 }], [objet(2, "L3"), objet(3, "L3")])).toBe(false);
});

test("refus par défaut : sans portée, ou objet sans couple hors portée école", () => {
    expect(couplesDansPortee([], [objet(2, "L3")])).toBe(false);
    expect(couplesDansPortee([{ type: "filiere", id_filiere: 2 }], [])).toBe(false);
    expect(couplesDansPortee([{ type: "ecole" }], [])).toBe(true);
    expect(couplesDansPortee([{ type: "filiere", id_filiere: 2 }], [objet(null, "L3")])).toBe(false);
});

test("une portée saisie est vérifiée et réduite à ses champs", () => {
    expect(normaliserPortee({ type: "filiere", id_filiere: "7", niveau: "ignoré" })).toEqual({ role: "resp_pedagogique", type: "filiere", id_filiere: 7, niveau: null, cycle: null });
    expect(() => normaliserPortee({ type: "filiere" })).toThrow(expect.objectContaining({ code: "portee_invalide" }));
    expect(() => normaliserPortee({ type: "filiere_niveau", id_filiere: 2 })).toThrow(expect.objectContaining({ code: "portee_invalide" }));
    expect(() => normaliserPortee({ type: "cycle", cycle: "doctorat" })).toThrow(expect.objectContaining({ code: "portee_invalide" }));
    expect(() => normaliserPortee({ type: "galaxie" })).toThrow(expect.objectContaining({ code: "portee_invalide" }));
});
