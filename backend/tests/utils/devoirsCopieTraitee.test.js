// Copie traitée ou non (COU-18) : la note ou sa date suffit, et le refus dit ce qui s'est passé. Sans base.
import { estTraitee, refuserSiTraitee } from "../../services/devoirs/validerCopies.js";

const LE = new Date("2026-12-29T10:00:00Z");

test.each([
    ["pas de rendu", null, false],
    ["rendu absent d'une liste", undefined, false],
    ["copie déposée", { note: null, note_le: null }, false],
    ["validée sans note", { note: null, note_le: LE }, true],
    ["notée", { note: "12.00", note_le: LE }, true],
    ["notée zéro", { note: 0, note_le: LE }, true],
    ["ancienne ligne notée sans date", { note: "12.00", note_le: null }, true],
])("%s", (_, rendu, attendu) => expect(estTraitee(rendu)).toBe(attendu));

test("409 : « validée » sans note, « notée » avec une note, zéro compris", () => {
    expect(() => refuserSiTraitee({ note: null, note_le: null })).not.toThrow();
    expect(() => refuserSiTraitee({ note: null, note_le: LE })).toThrow(expect.objectContaining({ status: 409, message: "La copie est déjà validée" }));
    expect(() => refuserSiTraitee({ note: 0, note_le: LE })).toThrow(expect.objectContaining({ status: 409, message: "La copie est déjà notée" }));
});
