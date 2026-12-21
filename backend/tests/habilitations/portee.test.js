// ADM-01 (plan, § 8.1 ; avenant des douze rôles) : la portée des rôles 4, 9 et 11.
import { conditionPortee, couplesDansPortee, normaliserPortee, objetDansPortee } from "../../services/habilitations/portee.js";
import { compte } from "./compte.js";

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

test("une portée saisie garde son rôle : responsable de planification, observateur (§ 4.3)", () => {
    expect(normaliserPortee({ role: "observateur", type: "ecole" })).toEqual({ role: "observateur", type: "ecole", id_filiere: null, niveau: null, cycle: null });
    expect(normaliserPortee({ role: "resp_planification", type: "filiere", id_filiere: 2 })).toEqual({ role: "resp_planification", type: "filiere", id_filiere: 2, niveau: null, cycle: null });
    // Le rôle par défaut reste le responsable pédagogique (ancien chemin d'écriture)
    expect(normaliserPortee({ type: "cycle", cycle: "master" }).role).toBe("resp_pedagogique");
});

test("chaque rôle a ses propres portées : PED d'une filière et PLN d'une autre (§ 4.3, § 8.1)", () => {
    const user = compte(
        ["resp_pedagogique", "resp_planification"],
        [
            { role: "resp_pedagogique", type: "filiere", id_filiere: 2 },
            { role: "resp_planification", type: "filiere", id_filiere: 4 },
        ]
    );
    // La lecture réunit les portées des deux rôles qui la donnent
    expect(objetDansPortee(user, [objet(2, "L2")], "planning.lire")).toBe(true);
    expect(objetDansPortee(user, [objet(4, "L1")], "planning.lire")).toBe(true);
    expect(objetDansPortee(user, [objet(5, "L1")], "planning.lire")).toBe(false);
    // L'écriture des séances est celle du rôle 9 seul : il n'écrit que dans la seconde
    expect(objetDansPortee(user, [objet(4, "L1")], "planning.ecrire")).toBe(true);
    expect(objetDansPortee(user, [objet(2, "L2")], "planning.ecrire")).toBe(false);
});

test("objetDansPortee : refus par défaut, et le droit est obligatoire", () => {
    expect(objetDansPortee(compte(["resp_pedagogique"]), [objet(2, "L3")], "referentiel.ecrire")).toBe(false);
    expect(objetDansPortee(compte(["scolarite"]), [objet(2, "L3")], "referentiel.ecrire")).toBe(false);
    expect(() => objetDansPortee(compte(["resp_pedagogique"], [{ type: "ecole" }]), [objet(2, "L3")])).toThrow(/droit/);
});

test("conditionPortee : le droit est obligatoire, comme objetDansPortee", async () => {
    const user = compte(["resp_pedagogique"], [{ type: "ecole" }]);
    await expect(conditionPortee(user)).rejects.toThrow(/droit/);
    await expect(conditionPortee(user, {})).rejects.toThrow(/droit/);
    // Portée école : aucun filtre, et aucune requête sur les filières
    await expect(conditionPortee(user, { droit: "referentiel.ecrire" })).resolves.toBeNull();
});

test("une portée saisie est vérifiée et réduite à ses champs", () => {
    expect(normaliserPortee({ type: "filiere", id_filiere: "7", niveau: "ignoré" })).toEqual({ role: "resp_pedagogique", type: "filiere", id_filiere: 7, niveau: null, cycle: null });
    expect(() => normaliserPortee({ type: "filiere" })).toThrow(expect.objectContaining({ code: "portee_invalide" }));
    expect(() => normaliserPortee({ type: "filiere_niveau", id_filiere: 2 })).toThrow(expect.objectContaining({ code: "portee_invalide" }));
    expect(() => normaliserPortee({ type: "cycle", cycle: "doctorat" })).toThrow(expect.objectContaining({ code: "portee_invalide" }));
    expect(() => normaliserPortee({ type: "galaxie" })).toThrow(expect.objectContaining({ code: "portee_invalide" }));
});
