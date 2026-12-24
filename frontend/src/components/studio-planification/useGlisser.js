/**
 * Lot, glisser, indicateurs et « Appliquer » du studio (EDT-09 E3b). Le glisser (`glisser.js`) est en import
 * dynamique. Le verdict pendant le geste réutilise `useVerdictsGrille` sur le jeu plus le lot. Rien n'est écrit
 * avant « Appliquer ». Direction et observateur : `peutEcrire` faux, aucun geste d'écriture.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { studioPlanificationAPI } from '../../services/api';
import {
  ajouterCarte, annuler, appliquerAuJeu, cartesPourEnvoi, carteDepuisPose, cleDuLot, deserialiser, lotTropGrand,
  lotVide, marquerSelonJeu, peutAnnuler, peutRefaire, refaire, retirerCarte, revalider, serialiser, vider,
} from './lotStudio.js';
import { calculerIndicateurs } from './indicateurs.js';

const lireStockage = (cle) => {
  try { return deserialiser(sessionStorage.getItem(cle) ?? ''); } catch { return lotVide(); }
};
const ecrireStockage = (cle, lot) => {
  try { sessionStorage.setItem(cle, serialiser(lot)); } catch { /* quota : le lot reste en mémoire */ }
};

export default function useGlisser({
  donnees, type, id, semaine, user, peutEcrire, peutForcer, onRecharger,
}) {
  const ecole = typeof window !== 'undefined' ? window.location.hostname : '';
  const cle = donnees && user ? cleDuLot({ ecole, compte: user.id_user, vue: type, id, semaine }) : null;
  const [lot, setLot] = useState(lotVide);
  const [indicateursApi, setIndicateursApi] = useState(null);
  const [message, setMessage] = useState('');
  const [forcage, setForcage] = useState(null);
  const [saisie, setSaisie] = useState(null);
  const glisser = useRef(null);
  const geste = useRef(null);

  useEffect(() => {
    import('./glisser.js').then((m) => { glisser.current = m; });
  }, []);

  useEffect(() => {
    if (!cle || !donnees) { setLot(lotVide()); return; }
    setLot(revalider(marquerSelonJeu(lireStockage(cle), donnees.jeu), donnees.jeu));
  }, [cle, donnees]);

  useEffect(() => {
    if (cle) ecrireStockage(cle, lot);
  }, [cle, lot]);

  useEffect(() => {
    if (!donnees?.jeu?.semaine) { setIndicateursApi(null); return undefined; }
    const { lundi, dimanche } = donnees.jeu.semaine;
    const controle = new AbortController();
    studioPlanificationAPI.indicateurs({ debut: lundi, fin: dimanche, portee: `${type}:${id}` }, controle.signal)
      .then(setIndicateursApi)
      .catch(() => setIndicateursApi({ heures_prevues: null, plafonds: [] }));
    return () => controle.abort();
  }, [donnees, type, id]);

  const jeuLot = useMemo(() => (donnees ? appliquerAuJeu(donnees.jeu, lot) : null), [donnees, lot]);
  const chiffres = useMemo(
    () => (jeuLot ? calculerIndicateurs(donnees.jeu, lot, indicateursApi) : null),
    [donnees, jeuLot, lot, indicateursApi],
  );

  const poser = useCallback((seance, laCase, extra = {}) => {
    if (!peutEcrire || !donnees || !seance || !laCase) return;
    const voulu = { date_seance: laCase.date, id_creneau: laCase.id_creneau };
    const carte = carteDepuisPose(seance, voulu, extra);
    setLot((l) => revalider(ajouterCarte(l, carte), donnees.jeu));
    setForcage(null);
    setSaisie(null);
  }, [peutEcrire, donnees]);

  const deposer = useCallback((seance, laCase, verdict) => {
    const g = glisser.current;
    if (!g || !peutEcrire) return { action: 'ignorer' };
    const decision = g.decisionDuDepot({
      verdict: verdict?.verdict, violations: verdict?.violations, peutForcer,
    });
    if (decision.action === 'poser') poser(seance, laCase, { verdict: verdict.verdict, violations: verdict.violations });
    if (decision.action === 'forcer') setForcage({ seance, laCase, verdict });
    if (decision.action === 'refuser') setSaisie(null);
    return decision;
  }, [peutEcrire, peutForcer, poser]);

  const confirmerForcage = useCallback((justification) => {
    if (!forcage) return false;
    const { seance, laCase, verdict } = forcage;
    if (!justification || String(justification).trim().length < 3) return false;
    poser(seance, laCase, {
      forcer: true, justification, verdict: verdict?.verdict, violations: verdict?.violations,
    });
    return true;
  }, [forcage, poser]);

  const appliquer = useCallback(async (t) => {
    if (!peutEcrire || !lot.cartes.length) return;
    if (lotTropGrand(lot)) { setMessage(t('appliquer.tropGrand')); return; }
    try {
      const corps = await studioPlanificationAPI.appliquerLot({ cartes: cartesPourEnvoi(lot) });
      const n = corps.seances?.length ?? lot.cartes.length;
      const lignes = [t('appliquer.succes', { count: n })];
      const ens = corps.enseignant ?? {};
      if (ens.modifiees_mois_publie) lignes.push(t('appliquer.moisPublie', { count: ens.modifiees_mois_publie }));
      if (ens.vers_mois_publie) lignes.push(t('appliquer.versPublie', { count: ens.vers_mois_publie }));
      setMessage(lignes.join(' '));
      setLot(lotVide());
      onRecharger?.();
    } catch (erreur) {
      const data = erreur.response?.data ?? {};
      if (erreur.status === 413 || data.code === 'lot_trop_grand') setMessage(t('appliquer.tropGrand'));
      else if (erreur.status === 403 || data.code === 'DROIT_REQUIS') setMessage(t('appliquer.droit'));
      else if (erreur.status === 404 || data.code === 'hors_portee') setMessage(t('appliquer.horsPortee'));
      else if (erreur.status === 409) {
        const seances = data.seances ?? [];
        const detail = seances.map((s) => (s.modifiee_par
          ? t('appliquer.par', { nom: s.modifiee_par })
          : t('appliquer.autreTraitement'))).join(' ');
        setMessage(`${t('appliquer.conflit', { count: seances.length })} ${detail} ${t('appliquer.recharger')}`);
      } else if (erreur.status === 422) {
        setMessage(t('appliquer.refuse', { carte: data.carte ?? '', seance: data.seance ?? '' }));
      } else setMessage(t('appliquer.echec'));
    }
  }, [peutEcrire, lot, onRecharger]);

  useEffect(() => {
    if (!peutEcrire) return undefined;
    const surTouche = (e) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
      const champ = e.target?.closest?.('input, textarea, select, [contenteditable="true"]');
      if (champ) return;
      if (e.key === 'z' && e.shiftKey) { e.preventDefault(); setLot((l) => refaire(l)); }
      else if (e.key === 'z') { e.preventDefault(); setLot((l) => annuler(l)); }
      else if (e.key === 'Z') { e.preventDefault(); setLot((l) => refaire(l)); }
    };
    window.addEventListener('keydown', surTouche);
    return () => window.removeEventListener('keydown', surTouche);
  }, [peutEcrire]);

  return {
    lot, jeuLot, chiffres, message, setMessage, forcage, setForcage, saisie, setSaisie, geste,
    peutAnnuler: peutAnnuler(lot), peutRefaire: peutRefaire(lot),
    annuler: () => setLot((l) => annuler(l)),
    refaire: () => setLot((l) => refaire(l)),
    vider: () => setLot((l) => vider(l)),
    retirer: (idCarte) => setLot((l) => (donnees ? revalider(retirerCarte(l, idCarte), donnees.jeu) : retirerCarte(l, idCarte))),
    deposer, confirmerForcage, appliquer, poser,
  };
}
