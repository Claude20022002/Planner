import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { calendrierAPI, filiereAPI, generationAutomatiqueAPI } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import { fetchAll } from '../../utils/fetchAll';
import { aujourdhui } from '../../../../shared/dates.js';

/**
 * Génération automatique : les périodes et filières à choisir, puis la génération en cours ou la
 * dernière terminée, suivie toutes les deux secondes tant qu'elle tourne.
 * Rend { chargement, periodes, filieres, idPeriode, setIdPeriode, choisies, setChoisies, session,
 * envoi, lancer(), arreter(), arretDemande, erreurArret, termine }. La durée du calcul n'est plus
 * demandée : le serveur la choisit d'après la taille du problème (R-4).
 * L'arrêt et la fin se lisent à l'écran, sans toast (EDT-11) : `arretDemande` après « Arrêter »,
 * `erreurArret` si le serveur le refuse, `termine` quand la génération suivie vient de finir.
 */
export default function useSuiviGeneration() {
    const { t } = useTranslation();
    const toast = useToast();
    const [periodes, setPeriodes] = useState([]);
    const [idPeriode, setIdPeriode] = useState('');
    const [filieres, setFilieres] = useState([]);
    const [choisies, setChoisies] = useState([]);
    const [session, setSession] = useState(null);
    const [chargement, setChargement] = useState(true);
    const [envoi, setEnvoi] = useState(false);
    const [arretDemande, setArretDemande] = useState(false);
    const [erreurArret, setErreurArret] = useState('');
    const [termine, setTermine] = useState(false);
    const minuterie = useRef(null);

    const suivre = useCallback(
        (id) => {
            clearTimeout(minuterie.current);
            const tour = async () => {
                try {
                    const s = await generationAutomatiqueAPI.session(id);
                    setSession(s);
                    if (s.status === 'running') {
                        minuterie.current = setTimeout(tour, 2000);
                        return;
                    }
                    setArretDemande(false);
                    // La fin s'annonce dans la région d'état ; un échec garde le message du serveur
                    if (s.status === 'completed') setTermine(true);
                    else toast.error(s.last_message);
                } catch {
                    minuterie.current = setTimeout(tour, 5000);
                }
            };
            tour();
        },
        [toast]
    );

    useEffect(() => {
        Promise.all([calendrierAPI.getAnnees(), fetchAll(filiereAPI.getAll), generationAutomatiqueAPI.sessions()])
            .then(([annees, toutes, sessions]) => {
                const liste = annees.flatMap((a) => a.periodes.map((p) => ({ ...p, libelle_annee: a.libelle, active: a.active })));
                setPeriodes(liste);
                setFilieres(toutes);
                const today = aujourdhui();
                const courante = liste.find((p) => p.active && p.date_fin >= today) || liste.find((p) => p.active) || liste[0];
                setIdPeriode(courante?.id_periode ?? '');
                // Reprendre le suivi d'une génération en cours, sinon afficher le dernier rapport
                const derniere = sessions.find((s) => s.config?.moteur === 'timefold');
                if (derniere?.status === 'running') suivre(derniere.id_generation_session);
                else setSession(derniere ?? null);
            })
            .catch(() => toast.error(t('common.errorLoad')))
            .finally(() => setChargement(false));
        return () => clearTimeout(minuterie.current);
    }, [t, toast, suivre]);

    const lancer = async () => {
        setEnvoi(true);
        setTermine(false);
        setArretDemande(false);
        setErreurArret('');
        try {
            const { session: s } = await generationAutomatiqueAPI.generer({ id_periode: idPeriode, id_filieres: choisies });
            setSession(s);
            suivre(s.id_generation_session);
        } catch (error) {
            toast.error(error.message);
        } finally {
            setEnvoi(false);
        }
    };

    const arreter = async () => {
        setErreurArret('');
        setArretDemande(true);
        try {
            await generationAutomatiqueAPI.arreter(session.id_generation_session);
        } catch (error) {
            setArretDemande(false);
            setErreurArret(error.message);
        }
    };

    return { chargement, periodes, filieres, idPeriode, setIdPeriode, choisies, setChoisies, session, envoi, lancer, arreter, arretDemande, erreurArret, termine };
}
