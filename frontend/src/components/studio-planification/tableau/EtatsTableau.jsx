/**
 * États du tableau du jour (EDT-09 P1, pas 2 et 6 ; plan § 4.6) : chargement (un squelette à la taille du tableau),
 * erreur (« Réessayer » ; le lot reste à la piste S, rien n'est perdu), aide de la première utilisation (les trois
 * gestes, une fois par personne, puis la phrase courte), et jour vide avec le jour suivant qui a des séances. Aucune
 * annonce en direct : `aria-busy` sur la région suffit au chargement, et le seul `role="status"` est celui du panneau
 * et de la barre. Séparés de `TableauDuJour.jsx` pour la taille.
 */
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import { titreDuJour } from './phrasesTableau.js';

/** Chargement ou erreur, avant tout modèle. */
export function EtatAvantModele({ etat, t, onRecharger }) {
  if (etat === 'chargement') {
    return (
      <Box>
        <span className="tdj-cache">{t('etats.chargement')}</span>
        <Skeleton variant="rectangular" height={40} sx={{ mb: 1 }} />
        {[0, 1, 2, 3, 4, 5].map((i) => <Skeleton key={i} variant="rectangular" height={56} sx={{ mb: 0.5 }} />)}
      </Box>
    );
  }
  if (etat === 'erreur') {
    return (
      <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', py: 2 }}>
        <Typography>{t('etats.erreur')}</Typography>
        {onRecharger && <Button variant="outlined" onClick={onRecharger}>{t('etats.reessayer')}</Button>}
      </Box>
    );
  }
  return null;
}

/** L'aide au-dessus du tableau (première utilisation ou phrase courte), puis le jour vide. */
export function EtatsDuJour({ t, langue, peutEcrire, aideVue, onAideVue, vide, jourSuivant, onChangerJour }) {
  const premiere = peutEcrire && !aideVue;
  return (
    <>
      {premiere ? (
        <Box
          className="tdj-premiere"
          sx={{
            display: 'flex', flexWrap: 'wrap', gap: 1.5, alignItems: 'center', p: 1.5, mb: 1, borderRadius: 1,
            border: 1, borderColor: 'divider', backgroundColor: 'action.hover',
          }}
        >
          <Typography variant="body2" sx={{ flex: '1 1 20rem' }}>{t('etats.premiereFois')}</Typography>
          <Button size="small" variant="outlined" onClick={onAideVue}>{t('etats.compris')}</Button>
        </Box>
      ) : (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>{t(peutEcrire ? 'etats.aide' : 'etats.aideLecture')}</Typography>
      )}
      {vide && (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center', mb: 1 }}>
          <Typography>{t('etats.vide')}</Typography>
          {jourSuivant && onChangerJour && (
            <Button variant="outlined" size="small" onClick={() => onChangerJour(jourSuivant)}>
              {t('etats.jourSuivant', { jour: titreDuJour(jourSuivant, langue) })}
            </Button>
          )}
        </Box>
      )}
    </>
  );
}
