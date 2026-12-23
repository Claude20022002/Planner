import { sansNotificationsDeDevoirs } from "../../services/quiz/devoirsActifs.js";

/**
 * Les titres « Nouveau devoir » et « Devoir corrigé » sont masqués seulement
 * quand le quiz et le fichier sont tous les deux éteints (COU-02, lot c).
 */

const avant = {
    quiz: process.env.DEVOIRS_ACTIFS,
    fichier: process.env.DEVOIRS_FICHIER_ACTIFS,
};

const poser = (quiz, fichier) => {
    if (quiz === undefined) delete process.env.DEVOIRS_ACTIFS;
    else process.env.DEVOIRS_ACTIFS = quiz;
    if (fichier === undefined) delete process.env.DEVOIRS_FICHIER_ACTIFS;
    else process.env.DEVOIRS_FICHIER_ACTIFS = fichier;
};

afterEach(() => poser(avant.quiz, avant.fichier));

describe("filtre des notifications de devoirs", () => {
    test("masquées quand les deux drapeaux sont éteints", () => {
        poser(undefined, undefined);
        expect(sansNotificationsDeDevoirs({ id_user: 1 }).titre).toBeDefined();
        poser("false", "false");
        expect(sansNotificationsDeDevoirs({ id_user: 1 }).titre).toBeDefined();
    });

    test("visibles si le fichier est ouvert, même quiz fermé", () => {
        poser("false", "true");
        expect(sansNotificationsDeDevoirs({ id_user: 1 })).toEqual({ id_user: 1 });
        poser("true", "false");
        expect(sansNotificationsDeDevoirs({ id_user: 1 })).toEqual({ id_user: 1 });
    });
});
