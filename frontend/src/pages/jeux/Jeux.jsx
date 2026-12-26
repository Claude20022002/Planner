import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Box,
  Button,
  LinearProgress,
  Link,
  Skeleton,
  Typography,
} from '@mui/material';
import DashboardLayout from '../../components/layouts/DashboardLayout';
import PageHeader from '../../design-system/components/PageHeader';
import Panneau, { Capitales, LignePanneau } from '../../components/jeux/Panneau';
import SceneJoueur from '../../components/jeux/SceneJoueur';
import ModulesJeux from '../../components/jeux/ModulesJeux';
import HistoriqueJeux from '../../components/jeux/HistoriqueJeux';
import ZoneQuizEtDevoirs from '../../components/jeux/ZoneQuizEtDevoirs';
import ZoneDevoirsFichier from '../../components/devoirsFichier/ZoneDevoirsFichier';
import PanneauSessions from '../../components/jeux/session/PanneauSessions';
import LancerJeuDialog from '../../components/jeux/session/LancerJeuDialog';
import { boutonPanneauPlein } from '../../components/jeux/styles';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { jeuxAPI } from '../../services/api';
import { ds } from '../../design-system/tokens';
import { libelle } from '../../../../shared/jeux/catalogue.js';
import { CONTEXTE_DEVOIRS } from '../../../../shared/fonctions.js';

/**
 * Espace Jeux : les jeux proposés dans mes modules et tous les jeux de la plateforme avec ma
 * progression. Les quiz se créent et se diffusent (en direct ou chacun à son rythme) dans
 * « Mes quiz », plus ici (sortie de ClassQuiz, lot SC-3). Les jeux sont faits pour les étudiants :
 * l'enseignant ne joue pas pour lui, il propose un jeu dans ses modules, le lance en classe
 * (QR code projeté, chacun sur son téléphone ou tous ensemble au tableau) et suit ses étudiants.
 */
export default function Jeux() {
  const { t, i18n } = useTranslation();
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

        {/* ── Mes quiz (créer, relire) : la zone quiz de l'enseignant, en haut (R-6) ── */}
        {accueil && <ZoneQuizEtDevoirs enseignant={enseignant} />}
        {accueil && <ZoneDevoirsFichier enseignant={enseignant} />}

        <ModulesJeux enseignant={enseignant} accueil={accueil} jouer={jouer} recharger={charger} />

        {/* ── Tous les jeux ───────────────────────────────────────────── */}
        <Panneau titre={t('jeux.catalogue')} titreId="catalogue-titre">
          {!accueil && !erreur && <Skeleton variant="rectangular" height={96} sx={{ bgcolor: ds.board.cell }} />}
          {(accueil?.jeux ?? []).map((jeu, i) => {
            const p = jeu.progression;
            const pourcentage = p.total ? Math.round((100 * p.reussis) / p.total) : 0;
            return (
              <LignePanneau
                key={jeu.code}
                premier={i === 0}
                lampe={!enseignant && p.reussis > 0 ? ds.board.live : null}
                action={
                  enseignant ? (
                    <Button
                      variant="contained"
                      sx={boutonPanneauPlein}
                      aria-label={t('sessionsJeu.lancer.titre', { jeu: libelle(jeu.titre, i18n.language) })}
                      onClick={() => setLancement(jeu)}
                    >
                      {t('sessionsJeu.lancer.bouton')}
                    </Button>
                  ) : (
                    <Button
                      variant="contained"
                      sx={boutonPanneauPlein}
                      aria-label={t(p.reussis > 0 ? 'jeux.continuerNom' : 'jeux.jouerNom', { jeu: libelle(jeu.titre, i18n.language) })}
                      onClick={() => jouer(jeu.code)}
                    >
                      {p.reussis > 0 ? t('jeux.continuer') : t('jeux.jouer')}
                    </Button>
                  )
                }
              >
                <Capitales sx={{ display: 'block', fontSize: '1.125rem' }}>{libelle(jeu.titre, i18n.language)}</Capitales>
                <Box sx={{ fontSize: '0.9375rem', color: ds.board.letterDim, maxWidth: '72ch', mt: 0.25 }}>{libelle(jeu.resume, i18n.language)}</Box>
                {/* La progression est celle de l'étudiant : l'enseignant ne joue pas pour lui */}
                <Box sx={{ display: enseignant ? 'none' : 'flex', alignItems: 'center', gap: 1.5, mt: 1, maxWidth: 420 }}>
                  <LinearProgress
                    variant="determinate"
                    value={pourcentage}
                    aria-label={t('jeux.progression', { count: p.reussis, total: p.total, points: p.points })}
                    sx={{ flex: 1, height: 4, borderRadius: '2px', bgcolor: ds.board.seam, '& .MuiLinearProgress-bar': { bgcolor: ds.board.letter } }}
                  />
                  <Capitales sx={{ fontSize: '0.8125rem', color: ds.board.letterDim, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
                    {p.reussis}/{p.total} · {t('jeux.points', { count: p.points })}
                  </Capitales>
                </Box>
                <Box sx={{ fontSize: '0.75rem', color: ds.board.letterDim, mt: 0.75 }}>
                  {jeu.source ? (
                    <>
                      {t('jeux.source', { nom: jeu.source.nom, auteur: jeu.source.auteur, licence: jeu.source.licence })}{' '}
                      <Link href={jeu.source.url} target="_blank" rel="noopener noreferrer" sx={{ color: ds.board.letter }}>
                        {t('jeux.voirSource')}
                      </Link>
                    </>
                  ) : (
                    <>
                      {t('simulations.original')}
                      {jeu.curriculum && (
                        <> · {t('simulations.curriculum', { discipline: libelle(jeu.curriculum.discipline, i18n.language), niveaux: jeu.curriculum.niveaux.join(', ') })}</>
                      )}
                    </>
                  )}
                </Box>
              </LignePanneau>
            );
          })}
          <LignePanneau>
            <Typography variant="body2" sx={{ color: ds.board.letterDim }}>{t('jeux.bientot')}</Typography>
          </LignePanneau>
        </Panneau>

        {enseignant && <HistoriqueJeux />}
      </Box>

      <LancerJeuDialog jeu={lancement} modules={modules} onFermer={() => setLancement(null)} />

    </DashboardLayout>
  );
}
