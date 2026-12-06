/**
 * Moteur des étapes de la recette QUA-13 (plan, § 4.3 et 4.4) : joue les étapes du catalogue dans
 * l'ordre, chacune avec sa durée, sa capture (après l'assertion ou à l'échec) et ses événements de
 * console et de réseau. Statuts : « réussie », « en échec », « attendue » (fonction pas encore
 * livrée, non jouée) ou « bloquée » (prérequis en échec ou bloqué, délai dépassé, interruption).
 * Motifs : fonction attendue, dépendance, infrastructure ou régression.
 *
 *   jouerEtapes({ etapes, implementations, contexte, dossierCaptures, finAu, arret })
 *   verdict(resultats) → { couleur, code, raisons }
 */
import path from "node:path";
import { decrireEvenement, estPermis, masques, nettoyerTexte } from "./collecte.mjs";

export const STATUTS = { reussie: "réussie", echec: "en échec", attendue: "attendue", bloquee: "bloquée" };

// Erreurs qui viennent de l'environnement et non de l'application
const INFRASTRUCTURE = /ECONNREFUSED|ERR_CONNECTION_REFUSED|ERR_EMPTY_RESPONSE|socket hang up|has been closed|Target closed|Service de génération/i;

/** Vrai si l'erreur relève de l'infrastructure (service arrêté, navigateur fermé…). */
export const estInfrastructure = (erreur) => Boolean(erreur?.infrastructure) || INFRASTRUCTURE.test(String(erreur?.message ?? erreur));

/** Erreur d'infrastructure, que le moteur range sous ce motif. */
export const erreurInfrastructure = (message) => Object.assign(new Error(message), { infrastructure: true });

const avecDelai = (promesse, ms, id) => {
  let minuteur;
  const delai = new Promise((_, rejeter) => {
    minuteur = setTimeout(() => rejeter(new Error(`L'étape ${id} dépasse son délai (${Math.round(ms / 1000)} s).`)), ms);
  });
  return Promise.race([promesse, delai]).finally(() => clearTimeout(minuteur));
};

const capturer = async (page, fichier, options) => {
  if (!page || page.isClosed()) return null;
  try {
    await page.screenshot({ path: fichier, fullPage: false, mask: masques(page, options), maskColor: "#1F2937", timeout: 15_000 });
    return fichier;
  } catch {
    return null;
  }
};

/**
 * Joue les étapes. `implementations[id](contexte)` rend le résultat observé (texte) ou lève une
 * erreur ; `contexte.page` est la page de l'administration et `contexte.collecte` sa collecte ;
 * `contexte.profils[nom]` ({ page, collecte }) celles d'un autre profil, capturées pour les étapes
 * qui portent `profil: nom`. Rend la liste des résultats, dans l'ordre du catalogue.
 */
export const jouerEtapes = async ({ etapes, implementations, contexte, dossierCaptures, finAu = Infinity, arret = () => null, journal = () => {} }) => {
  const resultats = [];
  const parId = new Map();
  let derniereCapture = null;

  for (const etape of etapes) {
    const base = { id: etape.id, phase: etape.phase, action: etape.action, attendu: etape.attendu, evenements: [], duree: 0, capture: null, origineCapture: null };
    let resultat;
    const prerequisKo = etape.prerequis.find((p) => [STATUTS.echec, STATUTS.bloquee].includes(parId.get(p)?.statut));
    // Raison de ne plus jouer : interruption, panne d'un service, délai de la recette dépassé
    const raisonArret = arret(etape) ?? (Date.now() > finAu ? "délai de la recette dépassé" : null);

    if (etape.attendue) {
      resultat = { ...base, statut: STATUTS.attendue, motif: "fonction attendue", observe: `Non jouée : attend ${etape.attendue.fonction}${etape.attendue.note ? ` (${etape.attendue.note})` : ""}.`, fonction: etape.attendue.fonction, bloque: etape.attendue.bloque ?? [] };
    } else if (prerequisKo) {
      resultat = { ...base, statut: STATUTS.bloquee, motif: `dépendance : ${prerequisKo}`, observe: `Non jouée : l'étape ${prerequisKo} n'a pas abouti.` };
    } else if (raisonArret) {
      resultat = { ...base, statut: STATUTS.bloquee, motif: `infrastructure : ${raisonArret}`, observe: `Non jouée : ${raisonArret}.` };
    } else {
      // Page capturée : celle du profil de l'étape (action partagée) ou celle de l'administration
      const page = etape.profil ? contexte.profils?.[etape.profil]?.page : contexte.page;
      const collectes = [contexte.collecte, ...Object.values(contexte.profils ?? {}).map((p) => p.collecte)].filter(Boolean);
      for (const c of collectes) c.debut();
      const t0 = Date.now();
      let statut = STATUTS.reussie;
      let motif = null;
      let observe;
      try {
        const impl = implementations[etape.id];
        if (!impl) throw new Error(`Aucune implémentation pour ${etape.id}.`);
        observe = await avecDelai(Promise.resolve().then(() => impl(contexte)), Math.min(etape.delai ?? 120_000, Math.max(finAu - Date.now(), 1_000)), etape.id);
      } catch (erreur) {
        statut = STATUTS.echec;
        motif = estInfrastructure(erreur) ? "infrastructure" : "régression";
        observe = nettoyerTexte(erreur?.message ?? erreur, 900);
      }
      const evenements = collectes.flatMap((c) => c.fin());
      const inattendus = evenements.filter((e) => !estPermis(e, etape.erreursPermises));
      if (statut === STATUTS.reussie && inattendus.length) {
        statut = STATUTS.echec;
        motif = "régression";
        observe = `${observe ?? ""} — mais ${inattendus.length} erreur(s) inattendue(s) de console ou de réseau : ${inattendus.map(decrireEvenement).join(" ; ")}`;
      }
      const duree = Date.now() - t0;
      let capture = null;
      let origineCapture = null;
      if (!etape.sansEcran) {
        capture = await capturer(page, path.join(dossierCaptures, `${etape.id}.png`), { saisies: Boolean(etape.masquerSaisies) });
        if (!capture) {
          origineCapture = "erreur de collecte : capture impossible sur une étape jouée";
          if (statut === STATUTS.reussie) [statut, motif] = [STATUTS.echec, "infrastructure"];
        }
      }
      resultat = { ...base, statut, motif, observe: nettoyerTexte(observe ?? "", 1200), duree, capture, origineCapture, evenements: evenements.map((e) => ({ ...e, permis: estPermis(e, etape.erreursPermises) })) };
    }

    // Étape sans écran, bloquée ou attendue : la dernière capture pertinente, avec son origine
    if (!resultat.capture && !resultat.origineCapture) {
      if (derniereCapture) Object.assign(resultat, { capture: derniereCapture.fichier, origineCapture: `dernière capture disponible, celle de ${derniereCapture.id}` });
      else resultat.origineCapture = "aucune capture disponible";
    }
    if (resultat.capture && !resultat.origineCapture) derniereCapture = { id: etape.id, fichier: resultat.capture };

    resultats.push(resultat);
    parId.set(etape.id, resultat);
    journal(`${resultat.statut.padEnd(9)} ${etape.id} ${etape.action}${resultat.statut === STATUTS.echec ? `\n          ${resultat.observe.split("\n")[0]}` : ""}`);
  }
  return resultats;
};

/**
 * Verdict à deux niveaux (plan, § 4.3) : rouge sur une régression ou une panne d'infrastructure,
 * vert sinon, même s'il reste des étapes attendues. Codes : 0 vert, 1 régression, 2 infrastructure.
 */
export const verdict = (resultats, { demarrage = null } = {}) => {
  const raisons = [];
  if (demarrage) raisons.push(`Démarrage en échec (${demarrage.phase}) : ${demarrage.message}`);
  const infra = resultats.filter((r) => r.motif?.startsWith("infrastructure"));
  const regressions = resultats.filter((r) => r.statut === STATUTS.echec && r.motif === "régression");
  for (const r of regressions) raisons.push(`${r.id} en échec : régression`);
  for (const r of infra) raisons.push(`${r.id} ${r.statut} : ${r.motif}`);
  const code = demarrage || infra.length ? 2 : regressions.length ? 1 : 0;
  return { couleur: code === 0 ? "vert" : "rouge", code, raisons };
};

/** Totaux par statut. */
export const totaux = (resultats) => Object.fromEntries(Object.values(STATUTS).map((s) => [s, resultats.filter((r) => r.statut === s).length]));
