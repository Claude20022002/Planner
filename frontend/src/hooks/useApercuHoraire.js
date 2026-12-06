/**
 * Aperçu des horaires d'une période saisonnière (EDT-02) : charge l'aperçu, demande une place pour une
 * séance, applique un choix (place, lot « à reprogrammer », garder) et confirme la période. L'aperçu se
 * recalcule toujours au serveur : chaque action le relit. Les appels restent ici, sans grossir api.js.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { request } from '../services/api';

const base = (id) => `/evenements/${id}/apercu-horaire`;
const messageErreur = (error) => error.response?.data?.error || error.response?.data?.message || error.message;

export default function useApercuHoraire(periode, { t, toast, apresChangement }) {
  const id = periode?.id_evenement;
  const lecture = useRef(0);
  const [apercu, setApercu] = useState(null);
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState('');
  // id_affectation → { chargement } ou { proposition, refus }
  const [propositions, setPropositions] = useState({});
  // Séances cochées pour le lot « à reprogrammer »
  const [choisies, setChoisies] = useState([]);
  const [envoi, setEnvoi] = useState(false);

  /** Relit l'aperçu ; une ancienne lecture ne remplace jamais la dernière. */
  const charger = useCallback(async () => {
    const numero = ++lecture.current;
    if (!id) return;
    setChargement(true);
    setErreur('');
    try {
      const recu = await request(base(id));
      if (numero === lecture.current) setApercu(recu);
    } catch {
      if (numero === lecture.current) setErreur(t('gestion.horaires.erreur'));
    } finally {
      if (numero === lecture.current) setChargement(false);
    }
  }, [id, t]);

  useEffect(() => {
    setApercu(null);
    setPropositions({});
    setChoisies([]);
    charger();
  }, [charger]);

  const proposer = async (idAffectation) => {
    setPropositions((p) => ({ ...p, [idAffectation]: { chargement: true } }));
    try {
      const { proposition, refus } = await request(`${base(id)}/proposition?id_affectation=${idAffectation}`);
      setPropositions((p) => ({ ...p, [idAffectation]: { proposition, refus } }));
    } catch (error) {
      setPropositions((p) => ({ ...p, [idAffectation]: undefined }));
      toast.error(messageErreur(error));
    }
  };

  /** Envoie une action, annonce ce qui a changé, puis relit l'aperçu. Rend vrai si l'action a réussi. */
  const agir = async (envoyer, succes) => {
    setEnvoi(true);
    try {
      succes(await envoyer());
      setPropositions({});
      setChoisies([]);
      await charger();
      apresChangement?.();
      return true;
    } catch (error) {
      toast.error(messageErreur(error));
      return false;
    } finally {
      setEnvoi(false);
    }
  };

  const appliquer = (idAffectation, p) =>
    agir(
      () => request(`/affectations/${idAffectation}`, { method: 'PUT', body: { date_seance: p.date, id_creneau: p.id_creneau, id_salle: p.id_salle } }),
      () => toast.success(t('gestion.horaires.appliquee')),
    );

  const mettreAReprogrammer = () =>
    agir(
      () => request(`${base(id)}/a-reprogrammer`, { method: 'POST', body: { ids_affectation: choisies } }),
      ({ reprogrammees, refus, avis }) => {
        if (reprogrammees.length) toast.success(t('gestion.horaires.aReprogrammer.fait', { count: reprogrammees.length, avis }));
        refus.forEach(({ raison }) => toast.warning(t('gestion.horaires.aReprogrammer.refus', { raison })));
      },
    );

  const garder = (idAffectation, justification) =>
    agir(
      () => request(`${base(id)}/garder`, { method: 'POST', body: { id_affectation: idAffectation, justification } }),
      () => toast.success(t('gestion.horaires.gardeeMsg')),
    );

  const confirmer = () =>
    agir(
      () => request(`/evenements/${id}/confirmer`, { method: 'PATCH', body: {} }),
      ({ apercu: calcule, avis }) => toast.success(t('gestion.horaires.confirmee', { count: calcule.chiffres.seances_changees, avis })),
    );

  const basculer = (idAffectation) => setChoisies((c) => (c.includes(idAffectation) ? c.filter((x) => x !== idAffectation) : [...c, idAffectation]));

  return { apercu, chargement, erreur, charger, propositions, proposer, choisies, basculer, envoi, appliquer, mettreAReprogrammer, garder, confirmer };
}
