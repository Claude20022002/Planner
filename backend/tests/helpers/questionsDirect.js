/** Questions d'exemple du quiz en direct, une par type, et ce que l'application envoie pour y répondre. */

const options = [{ id: "o1", texte: "21" }, { id: "o2", texte: "22" }, { id: "o3", texte: "23" }];

export const QUESTION = {
    choix_unique: { id_question: 1, type: "choix_unique", enonce: "Port de SSH ?", points: 1, donnees: { options, bonne: "o2" } },
    choix_multiple: { id_question: 2, type: "choix_multiple", enonce: "Ports de FTP ?", points: 1, donnees: { options, bonnes: ["o1", "o2"], annoncer_nombre: true } },
    vrai_faux: { id_question: 3, type: "vrai_faux", enonce: "TCP garantit l'ordre.", points: 1, donnees: { reponse: true } },
    numerique: { id_question: 4, type: "numerique", enonce: "Bits d'un octet ?", points: 1, donnees: { valeur: 8, tolerance: 0, unite: null } },
    reponse_courte: { id_question: 5, type: "reponse_courte", enonce: "Protocole de noms ?", points: 1, donnees: { acceptees: ["DNS"], casse: false, accents: false, fautes: false } },
    ordre: { id_question: 6, type: "ordre", enonce: "Du plus bas au plus haut", points: 1, donnees: { elements: [{ id: "e1", texte: "Physique" }, { id: "e2", texte: "Liaison" }, { id: "e3", texte: "Réseau" }, { id: "e4", texte: "Transport" }] } },
    association: {
        id_question: 7, type: "association", enonce: "Port de chaque protocole", points: 1,
        donnees: { paires: [{ id: "p1", gauche: "HTTP", droite: "80" }, { id: "p2", gauche: "SSH", droite: "22" }, { id: "p3", gauche: "DNS", droite: "53" }], distracteurs: ["443"] },
    },
    texte_trous: {
        id_question: 8, type: "texte_trous", enonce: "Complétez", points: 1,
        donnees: { texte: "{{1}} traduit un nom, {{2}} donne une adresse.", trous: [{ id: "1", acceptees: ["DNS"] }, { id: "2", acceptees: ["DHCP"], options: ["DHCP", "ARP", "ICMP"] }], casse: false, accents: false },
    },
    zone_image: { id_question: 9, type: "zone_image", enonce: "Où est le routeur ?", points: 1, id_media: 3, donnees: { zones: [{ x: 10, y: 10, l: 20, h: 20 }] } },
    reponse_libre: { id_question: 10, type: "reponse_libre", enonce: "Rôle d'un routeur ?", points: 2, donnees: { corrige: null, longueur_max: 1500 } },
};

export const SIX_TYPES = ["choix_unique", "choix_multiple", "vrai_faux", "numerique", "reponse_courte", "ordre"];
export const TROIS_TYPES = ["association", "texte_trous", "zone_image"];

/** Identifiant montré pour un texte de la question reçue : ce que l'étudiant touche à l'écran. */
export const idDe = (liste, texte) => liste.find((e) => e.texte === texte).id;

/** La bonne réponse, écrite comme un client l'envoie à partir de la question reçue. */
export const REPONDRE_JUSTE = {
    choix_unique: () => "o2",
    choix_multiple: () => ["o1", "o2"],
    vrai_faux: () => true,
    numerique: () => "8",
    reponse_courte: () => "dns",
    ordre: (q) => ["Physique", "Liaison", "Réseau", "Transport"].map((t) => idDe(q.elements, t)),
    association: (q) => Object.fromEntries([["HTTP", "80"], ["SSH", "22"], ["DNS", "53"]].map(([g, d]) => [idDe(q.gauches, g), idDe(q.droites, d)])),
    texte_trous: () => ({ 1: "dns", 2: "DHCP" }),
    zone_image: () => ({ x: 15.5, y: 20 }),
};
