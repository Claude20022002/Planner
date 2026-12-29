/**
 * Lectures des pages de l'étudiant (COU-16, lot 3) : « Mes cours », un cours et « À faire ». Une réponse
 * dépassée par une demande plus récente est ignorée. Les calculs et les règles d'échec sont dans lectures.js.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { lireCours, lireListe, lireMesDevoirs, lireQuestionnaires, lireSondages, parcourirEspaces } from '../components/coursEtudiant/lectures';
import { compterNouveaux, coursDeLAdresse, regrouperParCours } from '../components/coursEtudiant/donneesCours';
import { lireVisites, marquerVisite, poserReperes } from '../components/coursEtudiant/visites';
import { useAuth } from '../contexts/AuthContext';
import { coursEtudiantAPI as api } from '../services/coursEtudiant';

/** `{ donnees, erreur, charger }` de la dernière demande ; `donnees` garde la lecture d'avant pendant et après un échec. */
const useDerniereLecture = (lire) => {
  const [etat, setEtat] = useState({ donnees: null, erreur: null });
  const demande = useRef(0);
  const charger = useCallback(async () => {
    demande.current += 1;
    const numero = demande.current;
    try {
      const donnees = await lire();
      if (numero === demande.current) setEtat({ donnees, erreur: null });
    } catch (erreur) {
      if (numero === demande.current) setEtat((avant) => ({ ...avant, erreur }));
    }
  }, [lire]);
  useEffect(() => {
    charger();
    return () => {
      demande.current += 1;
    };
  }, [charger]);
  return { ...etat, charger };
};

const lireMaListe = () => lireListe(api);

/** « Mes cours » : `donnees` = { cours, aFaire } ; `nouveaux` = { idCours: supports arrivés depuis ma dernière visite }. */
export const useListeCours = () => {
  const { user } = useAuth();
  const idUser = user?.id_user;
  const lecture = useDerniereLecture(lireMaListe);
  const [nouveaux, setNouveaux] = useState({});
  const cours = lecture.donnees?.cours;

  useEffect(() => {
    if (!cours?.length || !idUser) return undefined;
    let actif = true;
    const vus = lireVisites(idUser);
    poserReperes(idUser, cours);
    // Un cours jamais ouvert n'a pas de repère : rien n'y est nouveau, inutile de le relire
    parcourirEspaces(api, cours.filter((c) => vus[c.id_cours]), (idCours, espaces) => {
      if (actif) setNouveaux((n) => ({ ...n, [idCours]: compterNouveaux(espaces, vus[idCours]) }));
    });
    return () => {
      actif = false;
    };
  }, [cours, idUser]);

  return { ...lecture, nouveaux };
};

/**
 * Un cours : `donnees` = { cours, espaces, enseignants, annonces, projets, devoirs, partiel } ; `sondages` ; `questionnaires`
 * à remplir ; `vuLe`, la visite d'avant celle-ci. `introuvable` : l'adresse ne mène à aucun de mes cours.
 */
export const useCours = (idCours, idGroupe) => {
  const { user } = useAuth();
  const idUser = user?.id_user;
  const [vuLe] = useState(() => lireVisites(idUser)[idCours] ?? null);
  const [sondages, setSondages] = useState([]);
  const [questionnaires, setQuestionnaires] = useState([]);
  const avant = useRef(null);

  // Le groupe de l'adresse ne sert que si le cours manque à ma liste : en changer ne relit rien
  const groupe = useRef(idGroupe);
  const lire = useCallback(async () => {
    const cours = coursDeLAdresse(regrouperParCours(await api.mesCours()), idCours, groupe.current);
    if (!cours) throw Object.assign(new Error('adresse'), { status: 404 });
    const lu = await lireCours(api, cours, avant.current);
    const nom = cours.nom_cours || lu.espaces[0]?.classe?.nom_cours || '';
    avant.current = { ...lu, cours: { ...cours, nom_cours: nom, code_cours: cours.code_cours ?? lu.espaces[0]?.classe?.code_cours ?? null } };
    return avant.current;
  }, [idCours]);
  const lecture = useDerniereLecture(lire);
  const cours = lecture.donnees?.cours;

  const chargerSondages = useCallback(async () => {
    if (cours) setSondages(await lireSondages(api, cours));
  }, [cours]);
  useEffect(() => {
    if (!cours) return undefined;
    let actif = true;
    marquerVisite(idUser, cours.id_cours);
    chargerSondages();
    lireQuestionnaires(api, cours).then((lus) => actif && setQuestionnaires(lus));
    return () => {
      actif = false;
    };
  }, [cours, idUser, chargerSondages]);

  return { ...lecture, introuvable: [403, 404].includes(lecture.erreur?.status), sondages, chargerSondages, questionnaires, vuLe };
};

const lireAFaire = async () => {
  const lus = await lireMesDevoirs(api);
  if (lus.echec) throw new Error('devoirs');
  return lus;
};

/** « À faire » : `donnees` = { actif, devoirs } ; `actif` faux : l'école n'a pas ouvert les devoirs. */
export const useAFaire = () => useDerniereLecture(lireAFaire);
