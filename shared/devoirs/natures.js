/**
 * Nature du travail d'un devoir fichier (COU-19) et formats de copie que chacune accepte.
 * Une seule table pour le serveur, le site et le téléphone. L'enseignant choisit une nature, jamais un type de fichier.
 */
const PDF = "application/pdf";
const WORD = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
const POWERPOINT = "application/vnd.openxmlformats-officedocument.presentationml.presentation";
const PHOTOS = ["image/jpeg", "image/png", "image/webp"];

/** Nature d'un devoir où l'enseignant n'a rien choisi. La base et le serveur la gardent vide. */
export const NATURE_AUTRE = "autre";

/** Formats acceptés par nature, dans l'ordre où les écrans les écrivent. Aucune nature n'a un format absent d'« autre ». */
export const TYPES_PAR_NATURE = Object.freeze({
    rapport: Object.freeze([PDF, WORD]),
    presentation: Object.freeze([POWERPOINT, PDF]),
    manuscrit: Object.freeze([...PHOTOS, PDF]),
    [NATURE_AUTRE]: Object.freeze([PDF, WORD, POWERPOINT, ...PHOTOS]),
});

export const NATURES = Object.freeze(Object.keys(TYPES_PAR_NATURE));

/** Nature lue dans une réponse du serveur ; null pour « autre », rien, ou une nature que cette version ne connaît pas. */
export const natureLue = (nature) => (NATURES.includes(nature) && nature !== NATURE_AUTRE ? nature : null);

/** Types MIME d'une copie. Nature vide ou inconnue (serveur plus récent que l'application) : ceux d'« autre ». */
export const typesDeNature = (nature) => (NATURES.includes(nature) ? TYPES_PAR_NATURE[nature] : TYPES_PAR_NATURE[NATURE_AUTRE]);
