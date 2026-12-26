import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Alert, Box, Button } from '@mui/material';
import DashboardLayout from '../../components/layouts/DashboardLayout';
import PageHeader from '../../design-system/components/PageHeader';
import CatalogueJeux from '../../components/jeux/CatalogueJeux';
import SceneJoueur from '../../components/jeux/SceneJoueur';
import ModulesJeux from '../../components/jeux/ModulesJeux';
import HistoriqueJeux from '../../components/jeux/HistoriqueJeux';
import ZoneQuizEtDevoirs from '../../components/jeux/ZoneQuizEtDevoirs';
import ZoneDevoirsFichier from '../../components/devoirsFichier/ZoneDevoirsFichier';
import PanneauSessions from '../../components/jeux/session/PanneauSessions';
import LancerJeuDialog from '../../components/jeux/session/LancerJeuDialog';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { jeuxAPI } from '../../services/api';
import { CONTEXTE_DEVOIRS } from '../../../../shared/fonctions.js';

/**
 * Espace Jeux : les parties en cours, le catalogue des jeux, puis les jeux proposés dans mes modules.
 * Les quiz se créent et se diffusent (en direct ou chacun à son rythme) dans « Mes quiz », plus ici
 * (sortie de ClassQuiz, lot SC-3). L'enseignant essaie un jeu, le propose dans ses modules, le lance
 * en classe (QR code projeté, chacun sur son téléphone ou tous ensemble au tableau) et suit ses
 * étudiants. L'étudiant n'arrive pas ici (AccueilJeux).
 */
export default function Jeux() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const enseignant = user?.role === 'enseignant';

  const [accueil, setAccueil] = useState(null);
  const [erreur, setErreur] = useState(false);
  const [lancement, setLancement] = useState(null); // jeu à lancer en classe (enseignant)

  const charger = useCallback(() => {
    jeuxAPI.getAccueil()
      .then((a) => {
        setAccueil(a);
        setErreur(false);
      })
      .catch(() => setErreur(true));
  }, []);

  useEffect(() => {
    charger();
  }, [charger]);

  const jouer = (jeu) => navigate(`/jeux/${jeu}`);

  const choisirAvatar = async (avatar) => {
    const avant = accueil?.profil;
    setAccueil((a) => ({ ...a, profil: { avatar } }));
    try {
      await jeuxAPI.choisirAvatar(avatar);
    } catch (e) {
      setAccueil((a) => ({ ...a, profil: avant }));
      toast.error(e?.message || t('jeux.erreurAction'));
    }
  };

  const modules = accueil?.modules ?? [];

  return (
    <DashboardLayout>
      <PageHeader title={t('jeux.titre')} subtitle={t(enseignant ? 'jeux.sousTitreEnseignant' : 'jeux.sousTitre', { context: CONTEXTE_DEVOIRS })} />

      {erreur && (
        <Alert severity="warning" sx={{ mb: 2 }} action={<Button onClick={charger}>{t('common.retry')}</Button>}>
          {t('jeux.erreur')}
        </Alert>
      )}

      <Box sx={{ display: 'grid', gap: 2.5 }}>
        {/* ── Le joueur dans sa scène (personnage et décor repris de CatéGO) : les étudiants
            seulement, un enseignant ne joue pas ── */}
        {accueil && !enseignant && <SceneJoueur user={user} profil={accueil.profil} jeux={accueil.jeux} onChoisir={choisirAvatar} />}

        {/* ── Sessions de jeu : celles en cours (enseignant), la saisie du code projeté (étudiant) ── */}
        <PanneauSessions enseignant={enseignant} />

        {/* ── Le catalogue, sur ordinateur (MOB-25 lot C) ; seul un enseignant lance une partie ── */}
        <CatalogueJeux accueil={accueil} erreur={erreur} onJouer={(jeu) => jouer(jeu.code)} onLancer={enseignant ? setLancement : undefined} />

        {/* ── Mes quiz (créer, relire) : la zone quiz de l'enseignant ── */}
        {accueil && <ZoneQuizEtDevoirs enseignant={enseignant} />}
        {accueil && <ZoneDevoirsFichier enseignant={enseignant} />}

        <ModulesJeux enseignant={enseignant} accueil={accueil} jouer={jouer} recharger={charger} />

        {enseignant && <HistoriqueJeux />}
      </Box>

      <LancerJeuDialog jeu={lancement} modules={modules} onFermer={() => setLancement(null)} />
    </DashboardLayout>
  );
}
