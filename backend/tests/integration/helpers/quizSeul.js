// Outils communs aux tests d'un quiz fait seul : créer, donner, commencer, répondre, rendre.
const QUESTIONS = [
    { type: "choix_unique", enonce: "Port de SSH ?", points: 1, explication: "Le port 22.", donnees: { options: [{ id: "o1", texte: "21" }, { id: "o2", texte: "22" }], bonne: "o2" } },
    { type: "reponse_courte", enonce: "Sigle de la résolution d'adresse ?", points: 1, donnees: { acceptees: ["ARP"] } },
];

export const creerQuiz = async (prof, reglages = {}, questions = QUESTIONS) => {
    const quiz = (await prof.send("post", "/api/studio-quiz/questionnaires", { titre: "Réseaux", reglages })).body;
    for (const q of questions) {
        const r = await prof.send("post", `/api/studio-quiz/questionnaires/${quiz.id_questionnaire}/questions`, q);
        if (r.status !== 201) throw new Error(`Question refusée : ${JSON.stringify(r.body)}`);
    }
    return quiz;
};

export const donner = async (prof, quiz, corps = {}) => {
    const r = await prof.send("post", `/api/studio-quiz/questionnaires/${quiz.id_questionnaire}/sessions`, corps);
    if (r.status !== 201) throw new Error(`Passation refusée : ${JSON.stringify(r.body)}`);
    return r.body;
};

export const debuter = (client, session, corps = { code: session.code }) => client.send("post", `/api/passations/sessions/${session.id_session}/tentatives`, corps);
export const lire = (client, id) => client.get(`/api/passations/tentatives/${id}`);
export const rendre = (client, id) => client.send("post", `/api/passations/tentatives/${id}/rendre`);
export const modifier = (prof, session, corps) => prof.send("put", `/api/studio-quiz/sessions/${session.id_session}`, corps);

/** Commence, puis rend la copie telle que l'étudiant la voit. */
export const copieNeuve = async (client, session) => {
    const r = await debuter(client, session);
    if (r.status !== 201) throw new Error(`Début refusé : ${JSON.stringify(r.body)}`);
    return (await lire(client, r.body.id_tentative)).body;
};

export const repondre = (client, copie, enonce, corps) => {
    const question = copie.questions.find((q) => q.enonce === enonce);
    return client.send("put", `/api/passations/tentatives/${copie.id_tentative}/reponses/${question.id_question}`, corps);
};
