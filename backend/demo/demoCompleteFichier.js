// Rôle : partie pure de la démo complète de l'application (plan mob-ab-c-demo-complete) : contrôle du fichier privé, présences et absences, devoirs, sondage, plan de cours en PDF ; sans base, donc testée seule.

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const HEURE = /^([01]\d|2[0-3]):[0-5]\d$/;
const TYPES_CALENDRIER = ["vacances", "examen", "ferie", "reunion", "formation", "ramadan", "stage", "autre"];
const ETATS_DEVOIR = ["note", "rendu", "a_rendre"];
const NATURES_EXAMEN = ["examen", "controle"];

const liste = (valeur) => (Array.isArray(valeur) ? valeur : []);

/** Garde-fou (plan, Q10) : la raison du refus, ou null */
export const refusDeLancer = (env = process.env) => {
    if (env.NODE_ENV === "production") return "NODE_ENV vaut production : la démo ne touche jamais une base réelle.";
    if (!String(env.DB_NAME ?? "").startsWith("planner_mob")) return `La base « ${env.DB_NAME ?? ""} » n'est pas une base de démo (planner_mob…).`;
    return null;
};

/**
 * Contrôle le fichier privé avant toute écriture : la liste des erreurs, vide s'il est bon.
 * Attendu : { groupe, etudiant, camarades?, absences, semestres, calendrier, examens, devoirs, questions, sondage?, supports }
 */
export const erreursDemo = (d) => {
    if (!d || typeof d !== "object") return ["le fichier n'est pas un objet JSON"];
    const erreurs = [];
    if (!d.groupe) erreurs.push("« groupe » manque");
    if (!d.etudiant) erreurs.push("« etudiant » manque (identifiant du compte de démo)");
    liste(d.absences).forEach((a, i) => {
        if (!DATE.test(a?.date ?? "") || !HEURE.test(a?.debut ?? "")) erreurs.push(`absence ${i + 1} : « date » et « debut » attendus`);
    });
    liste(d.semestres).forEach((s, i) => {
        if (!s?.code || !DATE.test(s?.du ?? "") || !DATE.test(s?.au ?? "") || s.du > s.au) erreurs.push(`semestre ${i + 1} : « code », « du » et « au » dans l'ordre`);
    });
    liste(d.calendrier).forEach((e, i) => {
        if (!e?.titre || !DATE.test(e?.du ?? "") || !DATE.test(e?.au ?? "") || e.du > e.au) erreurs.push(`période ${i + 1} : « titre », « du » et « au » dans l'ordre`);
        if (e?.type && !TYPES_CALENDRIER.includes(e.type)) erreurs.push(`période ${i + 1} : type parmi ${TYPES_CALENDRIER.join(", ")}`);
    });
    liste(d.examens).forEach((x, i) => {
        if (!x?.titre || !x?.cours || !DATE.test(x?.date ?? "") || !HEURE.test(x?.debut ?? "") || !HEURE.test(x?.fin ?? "")) erreurs.push(`examen ${i + 1} : titre, cours, date, début et fin attendus`);
        if (x?.nature && !NATURES_EXAMEN.includes(x.nature)) erreurs.push(`examen ${i + 1} : nature « examen » ou « controle »`);
    });
    liste(d.devoirs).forEach((v, i) => {
        if (!v?.cours || !v?.titre || !v?.limite) erreurs.push(`devoir ${i + 1} : cours, titre et limite attendus`);
        if (!ETATS_DEVOIR.includes(v?.etat)) erreurs.push(`devoir ${i + 1} : état parmi ${ETATS_DEVOIR.join(", ")}`);
        if (v?.etat === "note" && !(Number(v.note) >= 0 && Number(v.note) <= 20)) erreurs.push(`devoir ${i + 1} : une note de 0 à 20`);
    });
    liste(d.questions).forEach((q, i) => {
        if (!q?.cours || !q?.titre || !q?.texte) erreurs.push(`question ${i + 1} : cours, titre et texte attendus`);
        // Une seule réponse par question (contrainte reponses_question_unique, COU-04)
        if (liste(q?.reponses).length > 1) erreurs.push(`question ${i + 1} : une seule réponse par question`);
    });
    if (d.sondage && (!d.sondage.cours || !d.sondage.question || liste(d.sondage.choix).length < 2)) erreurs.push("sondage : cours, question et au moins deux choix");
    liste(d.supports).forEach((s, i) => {
        if (!s?.cours || !s?.section) erreurs.push(`supports ${i + 1} : « cours » et « section » attendus`);
        liste(s?.liens).forEach((l) => {
            if (!/^https:\/\//.test(l?.url ?? "")) erreurs.push(`supports ${i + 1} : lien en https seulement (${l?.titre ?? "sans titre"})`);
        });
    });
    return erreurs;
};

/** Clé d'une séance : sa date et son heure de début, « AAAA-MM-JJ HH:MM » */
export const cleSeance = (date, debut) => `${date} ${String(debut).slice(0, 5)}`;

/**
 * Présences de l'étudiant sur les séances terminées, sauf celles du fichier, qui restent des absences.
 * `seances` : [{ id_affectation, date, debut, fin, distanciel }] ; `maintenant` : « AAAA-MM-JJ HH:MM », heure de l'école.
 * Une séance en distanciel reçoit une présence « manuel » (sinon l'application la compterait absente).
 */
export const presencesAFaire = (seances, absences, maintenant) => {
    const voulues = new Set(liste(absences).map((a) => cleSeance(a.date, a.debut)));
    const presences = [];
    const absentes = [];
    const trouvees = new Set();
    for (const s of [...seances].sort((a, b) => cleSeance(a.date, a.debut).localeCompare(cleSeance(b.date, b.debut)))) {
        if (cleSeance(s.date, s.fin) > maintenant) continue;
        const cle = cleSeance(s.date, s.debut);
        if (voulues.has(cle)) {
            absentes.push(s.id_affectation);
            trouvees.add(cle);
            continue;
        }
        const [h, m] = String(s.debut).split(":").map(Number);
        const minutes = h * 60 + m + 2 + (s.id_affectation % 9);
        const heure = `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}:00`;
        presences.push({ id_affectation: s.id_affectation, source: s.distanciel ? "manuel" : "qr", marque_le: `${s.date} ${heure}` });
    }
    return { presences, absentes, introuvables: [...voulues].filter((cle) => !trouvees.has(cle)) };
};

/** Code du semestre qui contient la date, ou null */
export const semestreDe = (date, semestres) => liste(semestres).find((s) => s.du <= date && date <= s.au)?.code ?? null;

/** Ligne de rendu d'un devoir selon son état, ou null s'il reste à rendre */
export const renduDe = (devoir) => {
    if (devoir.etat === "a_rendre") return null;
    const base = { reponses: null, rendu_le: devoir.rendu_le, en_retard: Boolean(devoir.rendu_le && devoir.rendu_le > devoir.limite), mode_rendu: "fichier" };
    if (devoir.etat === "rendu") return { ...base, note: null, commentaire: null, note_le: null };
    return { ...base, note: Number(devoir.note), commentaire: devoir.commentaire ?? null, note_le: devoir.note_le ?? devoir.limite };
};

/** Camarades qui ont répondu au sondage : autant que la somme des réponses, dans l'ordre de la liste */
export const votants = (choix, camarades) => camarades.slice(0, liste(choix).reduce((n, c) => n + (Number(c.reponses) || 0), 0));

// Quelques caractères hors de Latin-1, avec leur code dans l'encodage WinAnsi des PDF
const WIN_ANSI = { "€": 0x80, "…": 0x85, "‘": 0x91, "’": 0x92, "“": 0x93, "”": 0x94, "–": 0x96, "—": 0x97, "œ": 0x9c, "Œ": 0x8c, "\u202f": 0x20 };

/** Texte d'une ligne en octets WinAnsi, parenthèses et barres obliques inverses échappées */
const octetsLigne = (texte) => {
    const octets = [];
    for (const car of String(texte)) {
        const code = WIN_ANSI[car] ?? car.codePointAt(0);
        const sur = code <= 0xff ? code : 0x3f;
        if (sur === 0x28 || sur === 0x29 || sur === 0x5c) octets.push(0x5c);
        octets.push(sur);
    }
    return Buffer.from(octets);
};

/** PDF d'une page A4, texte seul (titre puis lignes), sans dépendance ; assez pour un plan de cours de démonstration */
export const pdfTexte = (titre, lignes) => {
    const flux = [Buffer.from("BT /F1 16 Tf 56 780 Td ("), octetsLigne(titre), Buffer.from(") Tj /F1 11 Tf 0 -20 Td")];
    for (const ligne of liste(lignes)) flux.push(Buffer.from(" 0 -18 Td ("), octetsLigne(ligne), Buffer.from(") Tj"));
    flux.push(Buffer.from(" ET"));
    const contenu = Buffer.concat(flux);
    const objets = [
        Buffer.from("<< /Type /Catalog /Pages 2 0 R >>"),
        Buffer.from("<< /Type /Pages /Kids [3 0 R] /Count 1 >>"),
        Buffer.from("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>"),
        Buffer.concat([Buffer.from(`<< /Length ${contenu.length} >>\nstream\n`), contenu, Buffer.from("\nendstream")]),
        Buffer.from("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>"),
    ];
    const morceaux = [Buffer.from("%PDF-1.4\n")];
    const positions = [];
    let taille = morceaux[0].length;
    objets.forEach((objet, i) => {
        const bloc = Buffer.concat([Buffer.from(`${i + 1} 0 obj\n`), objet, Buffer.from("\nendobj\n")]);
        positions.push(taille);
        morceaux.push(bloc);
        taille += bloc.length;
    });
    const table = ["xref", `0 ${objets.length + 1}`, "0000000000 65535 f ", ...positions.map((p) => `${String(p).padStart(10, "0")} 00000 n `)].join("\n");
    morceaux.push(Buffer.from(`${table}\ntrailer\n<< /Size ${objets.length + 1} /Root 1 0 R >>\nstartxref\n${taille}\n%%EOF\n`));
    return Buffer.concat(morceaux);
};
