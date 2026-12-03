/**
 * Page « Configuration » de l'école (ADM-02b, réponse 9 : ce fichier, réécrit sur place) : onglets
 * « Règles de génération » (ADM-02c, premier et par défaut), « Réglages » et « Historique » (l'onglet est
 * dans l'adresse, `?onglet=`), barre du brouillon, aperçu. La page tient la période du contrôle de place
 * (réponse 14 : en cours, sinon la suivante, modifiable dans l'assistant et l'aperçu).
 * Limite connue (réponse 3) : quitter par le menu perd le brouillon sans question ; seuls le
 * rechargement et la fermeture de l'onglet du navigateur demandent confirmation.
 */
import '../../components/configuration/textes.js';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import { Box, Tab, Tabs } from '@mui/material';
import DashboardLayout from '../../components/layouts/DashboardLayout';
import EnteteGestion from '../../components/gestion/EnteteGestion';
import BarreBrouillon from '../../components/configuration/BarreBrouillon';
import FenetreApercu from '../../components/configuration/FenetreApercu';
import OngletHistorique from '../../components/configuration/OngletHistorique';
import OngletRegles from '../../components/configuration/OngletRegles';
import OngletReglages from '../../components/configuration/OngletReglages';
import { periodeProposee } from '../../components/configuration/periodes';
import useApercu from '../../components/configuration/useApercu';
import useAssistant from '../../components/configuration/useAssistant';
import useBrouillon from '../../components/configuration/useBrouillon';
import useCibles from '../../components/configuration/useCibles';
import useConfiguration from '../../components/configuration/useConfiguration';
import useHistorique from '../../components/configuration/useHistorique';
import useRegles from '../../components/configuration/useRegles';

const ONGLETS = ['regles', 'reglages', 'historique'];

export default function ParametresPlanning() {
    const { t } = useTranslation();
    const [parametres, setParametres] = useSearchParams();
    const onglet = ONGLETS.includes(parametres.get('onglet')) ? parametres.get('onglet') : ONGLETS[0];
    const allerA = (o) => setParametres({ onglet: o }, { replace: true });
    const configuration = useConfiguration();
    const brouillon = useBrouillon();
    const regles = useRegles();
    const cibles = useCibles();
    const historique = useHistorique({ apresAction: async () => Promise.all([configuration.recharger(), regles.rechargerSiCharge()]) });

    // La période proposée tant que la personne n'en a pas choisi une autre (null : pas de contrôle de place)
    const [periodeChoisie, setPeriodeChoisie] = useState(undefined);
    const proposee = periodeProposee(cibles.listes?.annees, configuration.donnees?.aujourdhui);
    const periode = { id: periodeChoisie !== undefined ? periodeChoisie : (proposee?.id_periode ?? null), changer: setPeriodeChoisie };

    const apercu = useApercu({
        brouillon: brouillon.brouillon,
        configuration,
        periode,
        apresApplication: async () => {
            brouillon.vider();
            await Promise.all([configuration.recharger(), historique.rechargerSiCharge(), regles.rechargerSiCharge()]);
        },
    });
    const assistant = useAssistant({ gabarits: regles.donnees?.gabarits, aujourdhui: configuration.donnees?.aujourdhui, idPeriode: periode.id, onAjouter: brouillon.ajouterContrainte });
    const { chargerUneFois: chargerHistorique } = historique;
    const { chargerUneFois: chargerRegles } = regles;
    const { chargerUneFois: chargerCibles } = cibles;

    useEffect(() => {
        if (onglet === 'regles') chargerRegles();
        if (onglet === 'historique') chargerHistorique();
        // Les noms des cibles servent aux phrases des contraintes, dans l'onglet des règles et dans l'historique
        if (onglet !== 'reglages') chargerCibles();
    }, [onglet, chargerHistorique, chargerRegles, chargerCibles]);

    // Recharger ou fermer l'onglet du navigateur avec un brouillon : le navigateur demande confirmation
    const avecBrouillon = brouillon.nombre > 0;
    useEffect(() => {
        if (!avecBrouillon) return undefined;
        const avant = (e) => {
            e.preventDefault();
            e.returnValue = '';
        };
        window.addEventListener('beforeunload', avant);
        return () => window.removeEventListener('beforeunload', avant);
    }, [avecBrouillon]);

    return (
        <DashboardLayout>
            <EnteteGestion contexte={t('configuration.intro')} />
            <Tabs value={onglet} onChange={(_, valeur) => allerA(valeur)} variant="scrollable" allowScrollButtonsMobile aria-label={t('configuration.onglets.libelle')} sx={{ mb: 2, borderBottom: 1, borderColor: 'divider' }}>
                {ONGLETS.map((o) => (
                    <Tab key={o} value={o} id={`onglet-${o}`} aria-controls={`panneau-${o}`} label={t(`configuration.onglets.${o}`)} sx={{ textTransform: 'none', fontSize: '0.9375rem' }} />
                ))}
            </Tabs>
            <Box role="tabpanel" id={`panneau-${onglet}`} aria-labelledby={`onglet-${onglet}`}>
                {onglet === 'regles' && (
                    <OngletRegles regles={regles} configuration={configuration} cibles={cibles} brouillon={brouillon} assistant={assistant} periode={apercu.periode} onOuvrirReglages={() => allerA('reglages')} />
                )}
                {onglet === 'reglages' && <OngletReglages configuration={configuration} brouillon={brouillon} refusParCle={apercu.refusParCle} />}
                {onglet === 'historique' && <OngletHistorique modele={historique} aujourdhui={configuration.donnees?.aujourdhui} reglages={configuration.donnees?.reglages} noms={cibles.noms} />}
            </Box>
            <BarreBrouillon nombre={brouillon.nombre} onApercu={apercu.ouvrir} onEffacer={brouillon.vider} apercuPossible={Boolean(configuration.donnees)} />
            <FenetreApercu
                modele={apercu}
                reglages={configuration.donnees?.reglages}
                contraintes={{ ajoutees: brouillon.brouillon.contraintes, retirer: brouillon.brouillon.retirer, enVigueur: regles.donnees?.contraintes, noms: cibles.noms, annees: cibles.listes?.annees }}
            />
        </DashboardLayout>
    );
}
