import crypto from "crypto";
import { enTransaction } from "../../models/acces.js";
import { MediaQuiz, QuestionQuiz, SessionQuiz } from "../../models/index.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { detecterType, normaliserType, verifierFichier } from "../../utils/fichiers.js";
import { exigerEnseignant } from "./questionnaires.js";
import { verrouillerCompte } from "../verrouCompte.js";
import { avantNettoyage, sansBalises, tropLongPourNettoyer } from "../../../shared/texte/sansBalises.js";

/**
 * Médias des questions (Studio quiz) : images (« Refer to the exhibit » de l'examen Cisco),
 * audios et vidéos dont la question cite un extrait. Stockés en base comme les fichiers des devoirs,
 * en attendant le stockage objet de l'espace de cours (lot E-1) ; diffusés par le serveur seul,
 * avec des requêtes partielles (Range) pour que le lecteur se place au début de l'extrait.
 *
 * Sécurité : liste blanche de types, signature réelle du contenu vérifiée (un fichier renommé est
 * refusé), jamais de SVG ni de HTML (qui pourraient porter du script), diffusion bac à sable.
 */

const FAMILLES = {
    image: ["image/png", "image/jpeg", "image/webp", "image/gif"],
    audio: ["audio/mpeg", "audio/ogg", "audio/wav", "audio/x-wav", "audio/mp4", "audio/x-m4a", "audio/webm"],
    video: ["video/mp4", "video/webm"],
};
const PAR_TYPE = new Map(Object.entries(FAMILLES).flatMap(([famille, types]) => types.map((type) => [type, famille])));
export const TYPES_MEDIAS_ACCEPTES = [...PAR_TYPE.keys()];

/** Détecte le format d’un fichier importé si sa source ne fournit pas de type précis. */
export const typeDuContenu = (contenu) => detecterType(contenu, TYPES_MEDIAS_ACCEPTES);

// nginx accepte 25 Mo : une vidéo plus longue se coupe avant d'être déposée
export const TAILLES_MAX = { image: 5 * 1024 * 1024, audio: 10 * 1024 * 1024, video: 20 * 1024 * 1024 };
export const TAILLE_MAX_DEPOT = TAILLES_MAX.video;

/** Plafond de lecture correspondant au type autorisé. */
export const tailleMaxPourMedia = (type) => TAILLES_MAX[PAR_TYPE.get(type)];
const QUOTA_OCTETS = () => (Number(process.env.STUDIO_QUOTA_MO) || 300) * 1024 * 1024;

const vueMedia = (m) => ({
    id_media: m.id_media,
    type: m.type,
    type_mime: m.type_mime,
    nom: m.nom,
    taille: m.taille,
    duree: m.duree,
    origine: m.origine,
    description: m.description,
    transcription: m.transcription ?? null,
    cree_le: m.createdAt,
});

const ATTRIBUTS = { exclude: ["contenu"] };

const lireDescription = (brut) => {
    if (brut === undefined || brut === null) return null;
    if (tropLongPourNettoyer(brut, 500)) throw new ErreurMetier("Description : 500 caractères au plus", 400);
    const texte = sansBalises(brut).replace(/\s+/g, " ").trim();
    if (texte.length > 500) throw new ErreurMetier("Description : 500 caractères au plus", 400);
    return texte || null;
};

const lireDuree = (brut) => {
    if (brut === undefined || brut === null || brut === "") return null;
    const duree = Number(brut);
    return Number.isFinite(duree) && duree > 0 && duree <= 4 * 3600 ? Math.round(duree * 10) / 10 : null;
};

/**
 * Enregistre un média vérifié. `origine` : « depot » (l'enseignant), « ia_image », « ia_voix » ou
 * « import » (repris d'un quiz de ClassQuiz).
 * @param {{ contenu: Buffer, type: string, nom?: string, description?: string, duree?: number, transcription?: object }} fichier
 */
export const enregistrerMedia = async (user, fichier, { origine = "depot" } = {}) => {
    exigerEnseignant(user);
    const typeMime = normaliserType(fichier.type);
    const famille = PAR_TYPE.get(typeMime);
    if (!famille) throw new ErreurMetier("Média : image, audio ou vidéo seulement", 400);
    const tailleMax = tailleMaxPourMedia(typeMime);
    const { contenu, nom } = verifierFichier({ ...fichier, nom: fichier.nom || famille }, { types: TYPES_MEDIAS_ACCEPTES, tailleMax, libelleTypes: "image, audio ou vidéo" });
    const media = await enTransaction(async (transaction) => {
        await verrouillerCompte(user, transaction);
        const utilise = (await MediaQuiz.sum("taille", { transaction, where: { id_user: user.id_user } })) ?? 0;
        if (utilise + contenu.length > QUOTA_OCTETS()) throw new ErreurMetier(`Espace des médias plein (${QUOTA_OCTETS() / 1024 / 1024} Mo) : supprimez des médias inutilisés`, 413, "QUOTA_MEDIAS");
        return MediaQuiz.create({
            id_user: user.id_user,
            type: famille,
            type_mime: typeMime === "audio/x-wav" ? "audio/wav" : typeMime,
            nom,
            taille: contenu.length,
            empreinte: crypto.createHash("sha256").update(contenu).digest("hex"),
            duree: famille === "image" ? null : lireDuree(fichier.duree),
            origine,
            description: lireDescription(fichier.description),
            transcription: fichier.transcription ?? null,
            contenu,
        }, { transaction });
    });
    return vueMedia(media);
};

export const mediaDe = async (user, id, { contenu = false } = {}) => {
    exigerEnseignant(user);
    const media = await MediaQuiz.findOne({ where: { id_media: Number(id) || 0, id_user: user.id_user }, ...(contenu ? {} : { attributes: ATTRIBUTS }) });
    if (!media) throw new ErreurMetier("Média introuvable", 404);
    return media;
};

export const listerMedias = async (user, { type } = {}) => {
    exigerEnseignant(user);
    const where = { id_user: user.id_user, ...(["image", "audio", "video"].includes(type) ? { type } : {}) };
    const [medias, utilise] = await Promise.all([MediaQuiz.findAll({ where, attributes: ATTRIBUTS, order: [["createdAt", "DESC"]], limit: 300 }), MediaQuiz.sum("taille", { where: { id_user: user.id_user } })]);
    return { medias: medias.map(vueMedia), utilise: utilise ?? 0, quota: QUOTA_OCTETS() };
};

export const detailMedia = async (user, id) => vueMedia(await mediaDe(user, id));

/** Description (texte de remplacement), durée mesurée par le navigateur, transcription corrigée à la main. */
export const modifierMedia = async (user, id, { description, duree, transcription } = {}) => {
    const media = await mediaDe(user, id);
    const maj = {};
    if (description !== undefined) maj.description = lireDescription(description);
    if (duree !== undefined && media.type !== "image") maj.duree = lireDuree(duree);
    if (transcription !== undefined) {
        const texte = transcription === null ? null : sansBalises(avantNettoyage(transcription.texte ?? transcription, 20000)).trim().slice(0, 20000);
        maj.transcription = texte ? { texte, segments: Array.isArray(media.transcription?.segments) ? media.transcription.segments : [] } : null;
    }
    await media.update(maj);
    return vueMedia(media);
};

/** Supprime un média que plus aucune question ni passation n'utilise. */
export const supprimerMedia = async (user, id) => {
    const media = await mediaDe(user, id);
    const questions = await QuestionQuiz.count({ where: { id_media: media.id_media } });
    const sessions = await SessionQuiz.findAll({ where: { id_user: user.id_user }, attributes: ["questions"] });
    if (questions || sessions.some((s) => (s.questions ?? []).some((q) => q.id_media === media.id_media))) {
        throw new ErreurMetier("Ce média sert encore à une question ou à une passation", 409, "MEDIA_UTILISE");
    }
    await media.destroy();
};

/**
 * Diffuse le contenu, en entier ou par plage (Range : bytes=début-fin), sans jamais l'exécuter :
 * type fixé par le serveur, interdiction de deviner le type, politique de contenu vide.
 */
export const diffuserMedia = (req, res, media) => {
    const total = media.taille;
    const enTetes = {
        "Content-Type": media.type_mime,
        "Accept-Ranges": "bytes",
        "Cache-Control": "private, max-age=3600",
        "Content-Disposition": "inline",
        "Content-Security-Policy": "default-src 'none'; sandbox",
        "X-Content-Type-Options": "nosniff",
        ETag: `"${media.empreinte}"`,
    };
    if (req.get("If-None-Match") === enTetes.ETag) return res.status(304).set(enTetes).end();
    const plage = /^bytes=(\d*)-(\d*)$/.exec(req.get("Range") ?? "");
    if (plage && (plage[1] || plage[2])) {
        let debutPlage = plage[1] ? Number(plage[1]) : Math.max(0, total - Number(plage[2]));
        let finPlage = plage[1] && plage[2] ? Math.min(Number(plage[2]), total - 1) : total - 1;
        if (debutPlage >= total || debutPlage > finPlage) return res.status(416).set({ "Content-Range": `bytes */${total}` }).end();
        debutPlage = Math.max(0, debutPlage);
        finPlage = Math.max(debutPlage, finPlage);
        return res
            .status(206)
            .set({ ...enTetes, "Content-Range": `bytes ${debutPlage}-${finPlage}/${total}`, "Content-Length": String(finPlage - debutPlage + 1) })
            .end(media.contenu.subarray(debutPlage, finPlage + 1));
    }
    return res.status(200).set({ ...enTetes, "Content-Length": String(total) }).end(media.contenu);
};
