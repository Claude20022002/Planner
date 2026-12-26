// Mesure hors ligne la taille du plus gros corps JSON légitime de chaque famille de routes (QUA-19, limite des corps JSON, § 5).
// Données fictives seulement. Bornes : colonnes en base et validateurs ; hypothèses visées par le chef (24 déc.) marquées « hyp. ».
// Usage : node bench/qua-19/mesurer-corps.mjs [--json]

const LIMITE_PROPOSEE = 1024 * 1024; // question 1 du plan : 1 Mo, si chaque famille reste sous la moitié
const LIGNES_IMPORT = 1000; // plafond du lot 4 (enseignants, étudiants) et des salles ; les comptes n'ont pas de plafond
const VARCHAR = 255; // DataTypes.STRING sans longueur
const TEXT_OCTETS = 65535; // colonne TEXT, borne aussi de reglesProjetsFiliere.js

// Texte fictif au pire réaliste : lettres accentuées, deux octets en UTF-8, sans échappement JSON
const texte = (caracteres) => "é".repeat(caracteres);
const texteOctets = (octets) => "é".repeat(Math.floor(octets / 2));
const courriel = () => `${"a".repeat(64)}@${"b".repeat(VARCHAR - 64 - 1 - 4)}.com`; // 255 caractères au plus
const octets = (corps) => Buffer.byteLength(JSON.stringify(corps), "utf8");

const personne = () => ({
    nom: texte(VARCHAR), prenom: texte(VARCHAR), email: courriel(), telephone: texte(VARCHAR),
    password: "a".repeat(64), // LONGUEUR_MAX de passwordHelper.js (64 caractères, 72 octets)
    actif: true,
});
const enseignant = () => ({
    ...personne(), specialite: texte(VARCHAR), departement: texte(VARCHAR), grade: texte(VARCHAR), bureau: texte(VARCHAR),
    statut: "vacataire", entreprise: texte(VARCHAR), service_annuel_heures: 1000, max_heures_semaine: 60,
});
const etudiant = () => ({
    ...personne(), identifiant: texte(VARCHAR), numero_etudiant: texte(VARCHAR), niveau: texte(VARCHAR),
    id_groupe: 999999, date_inscription: "2026-09-01",
});
const compte = () => ({ ...personne(), identifiant: texte(VARCHAR), role: "enseignant" });
const salle = () => ({
    nom_salle: texte(VARCHAR), type_salle: "laboratoire", capacite: 999, capacite_examen: 999, etage: 99, id_campus: 999999,
    equipements: Array.from({ length: 20 }, () => texte(VARCHAR)), // hyp. : 20 équipements de 255 caractères
    reservable_par: "enseignants", disponible: true,
});
const question = () => ({
    type: "choix_multiple", enonce: texte(5000), explication: texte(5000), // hyp. : 5 000 caractères chacun
    choix: Array.from({ length: 8 }, (_, i) => ({ texte: texte(1000), correct: i === 0 })), // hyp. : 8 choix de 1 000
    duree: 600, points: 1000, id_media: 999999,
});
const lignes = (n, creer) => Array.from({ length: n }, creer);

// Avatar : borne calculée (réponse 1 du chef) : 300 × 300 px non compressés, 3 octets par pixel, en base64
const avatarOctets = 300 * 300 * 3;
const avatar = `data:image/jpeg;base64,${"A".repeat(Math.ceil(avatarOctets / 3) * 4)}`;

const familles = [
    ["Avatar du compte (PUT /users/:id)", "borne : 300 × 300 px non compressés", { nom: texte(VARCHAR), prenom: texte(VARCHAR), email: courriel(), avatar_url: avatar }],
    ["Import d'enseignants", `${LIGNES_IMPORT} lignes, champs à ${VARCHAR} car.`, { enseignants: lignes(LIGNES_IMPORT, enseignant) }],
    ["Import d'étudiants", `${LIGNES_IMPORT} lignes, champs à ${VARCHAR} car.`, { etudiants: lignes(LIGNES_IMPORT, etudiant) }],
    ["Import de salles", `${LIGNES_IMPORT} lignes ; hyp. 20 équipements`, { salles: lignes(LIGNES_IMPORT, salle) }],
    ["Import de comptes (sans plafond de lignes)", `${LIGNES_IMPORT} lignes, pour comparer`, { users: lignes(LIGNES_IMPORT, compte) }],
    ["Import d'un quiz", "200 questions ; hyp. 5 000 / 8 × 1 000 car.", {
        titre: texte(200), description: texte(5000), etiquettes: lignes(20, () => texte(50)), questions: lignes(200, question),
    }],
    ["Lot du studio de planification", "256 Kio, borne du contrôleur", { lot: texteOctets(256 * 1024) }],
    ["Annonce", "titre 200 car., corps 10 000 car.", { titre: texte(200), corps: texte(10000), portee: "tous", cible: "tous" }],
    ["Projet de filière", "TEXT plein ; hyp. 50 groupes, 20 jalons", {
        titre: texte(VARCHAR), description: texteOctets(TEXT_OCTETS), nom_projet_annuel: texte(VARCHAR),
        groupes: lignes(50, (_, i) => i + 1),
        jalons: lignes(20, () => ({ titre: texte(VARCHAR), description: texteOctets(TEXT_OCTETS), date_jalon: "2027-06-30", type_livrable: "fichier" })),
    }],
];

const resultats = familles.map(([famille, base, corps]) => {
    const taille = octets(corps);
    return { famille, base, octets: taille, part: taille / LIMITE_PROPOSEE };
});

if (process.argv.includes("--json")) {
    console.log(JSON.stringify({ limite_proposee: LIMITE_PROPOSEE, resultats }, null, 2));
} else {
    const ko = (n) => `${(n / 1024).toFixed(1)} Kio`;
    console.log(`Limite proposée : ${ko(LIMITE_PROPOSEE)} (seuil du plan : moitié, ${ko(LIMITE_PROPOSEE / 2)})\n`);
    for (const r of resultats) {
        const marque = r.part > 1 ? "AU-DESSUS" : r.part > 0.5 ? "au-dessus de la moitié" : "sous la moitié";
        console.log(`${r.famille.padEnd(44)} ${ko(r.octets).padStart(12)}  ${(100 * r.part).toFixed(0).padStart(4)} %  ${marque}  (${r.base})`);
    }
}
