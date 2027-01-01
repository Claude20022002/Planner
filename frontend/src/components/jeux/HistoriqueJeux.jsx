/** Rôle : petit historique du prof : quiz terminés, devoirs, défis réussis dans ses modules (sorti de Jeux.jsx, MOB-25 lot C). */
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Button, Skeleton, Typography } from '@mui/material';
import Panneau, { Capitales, LignePanneau } from './Panneau';
import ResultatsQuiz from './ResultatsQuiz';
import { boutonPanneau } from './styles';
import useClassQuiz from '../../hooks/useClassQuiz';
import { jeuxAPI } from '../../services/api';
import { ds } from '../../design-system/tokens';
import { libelle } from '../../../../shared/jeux/catalogue.js';
import { CONTEXTE_DEVOIRS, DEVOIRS_ACTIFS } from '../../../../shared/fonctions.js';

/** Panneau de l'historique, avec les résultats d'une partie. */
export default function HistoriqueJeux() {
  const { t, i18n } = useTranslation();
  const [historiqueProf, setHistoriqueProf] = useState(null); // quiz, devoirs, défis
  const [resultats, setResultats] = useState(null); // id de la partie affichée
  // Parties du service de quiz : retirées de l'historique quand l'école ne l'a pas (lot ME-0c)
  const { actif: classQuiz } = useClassQuiz();
  const historique = historiqueProf && historiqueProf.filter((e) => classQuiz || e.type !== 'quiz');

  useEffect(() => {
    let actif = true;
    // Devoirs masqués (lot D-1) : ceux déjà donnés ne remontent plus dans l'historique
    jeuxAPI.getHistorique()
      .then((r) => actif && setHistoriqueProf((r?.data ?? []).filter((e) => DEVOIRS_ACTIFS || e.type !== 'devoir')))
      .catch(() => actif && setHistoriqueProf([]));
    return () => {
      actif = false;
    };
  }, []);

  const detailHistorique = (e) => {
    if (e.type === 'quiz') return t('jeux.historiqueProf.quiz', { count: e.nb_joueurs ?? 0, moyenne: e.moyenne ?? 0 });
    if (e.type === 'devoir') {
      const rendus = t('jeux.historiqueProf.devoir', { count: e.rendus ?? 0 });
      return e.moyenne == null ? rendus : `${rendus} · ${t('jeux.historiqueProf.devoirMoyenne', { moyenne: e.moyenne })}`;
    }
    return `${t('jeux.historiqueProf.defis', { count: e.nb_defis })} ${t('jeux.historiqueProf.etudiants', { count: e.nb_etudiants })}`;
  };

  return (
    <>
      <Panneau titre={t('jeux.historiqueProf.titre')} titreId="historique-titre">
        {historique === null && <Skeleton variant="rectangular" height={64} sx={{ bgcolor: ds.board.cell }} />}
        {historique?.length === 0 && (
          <LignePanneau premier>
            <Typography variant="body2" sx={{ color: ds.board.letterDim }}>{t('jeux.historiqueProf.vide', { context: CONTEXTE_DEVOIRS })}</Typography>
          </LignePanneau>
        )}
        {(historique ?? []).map((e, i) => (
          <LignePanneau
            key={e.id}
            premier={i === 0}
            action={
              e.type === 'quiz' ? (
                <Button size="small" variant="outlined" sx={boutonPanneau} onClick={() => setResultats(e.id_partie)}>
                  {t('jeux.resultats.voir')}
                </Button>
              ) : null
            }
          >
            <Capitales sx={{ display: 'block', fontSize: '0.75rem', color: ds.board.letterDim, letterSpacing: '0.12em' }}>
              {t(`jeux.historiqueProf.types.${e.type}`)} · {new Date(e.date).toLocaleDateString(i18n.language, { weekday: 'short', day: 'numeric', month: 'short' })}
            </Capitales>
            <Box sx={{ fontWeight: 600 }}>{e.type === 'defis' ? libelle(e.titre, i18n.language) : e.titre}</Box>
            <Box sx={{ fontSize: '0.875rem', color: ds.board.letterDim }}>
              {[e.module ? `${e.module.code} · ${e.module.nom}` : null, detailHistorique(e)].filter(Boolean).join(' · ')}
            </Box>
          </LignePanneau>
        ))}
      </Panneau>
      <ResultatsQuiz idPartie={classQuiz ? resultats : null} onClose={() => setResultats(null)} />
    </>
  );
}
