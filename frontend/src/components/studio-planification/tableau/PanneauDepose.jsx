/**
 * Panneau après dépose du tableau du jour (EDT-09 P1, pas 6 ; plan § 4.6) : en bas, au début de la ligne (à gauche, à
 * droite en arabe), au-dessus de la barre des changements de la piste S (`--studio-barre-changements`). Il montre le
 * titre (« TD Réseaux déplacé en B14 »), la ligne enseignant et quand, la phrase, le repli « Ce que ce déplacement
 * touche », puis les boutons donnés par la piste S (ouvrir, annuler, assistant). Il est fermé par la croix ou au geste
 * suivant, jamais seul (WCAG 2.2.1). L'annonce entière passe par un `role="status"` toujours présent, pour qu'elle
 * soit lue dès que le dépôt change. Sous 700 px, le panneau prend la largeur.
 */
import { useId } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { IconeAttention, IconeCoche, IconeCroix } from './iconesTableau.jsx';

const BAS = 'calc(var(--studio-barre-changements, 0px) + 16px)';

/**
 * @param {object} props depot (`dernierDepot`), phrases (`phrasesDuPanneau`), t, etroit, onFermer, onAnnuler(idGroupe),
 *   onOuvrir(seance), onAssistant(depot) : chaque bouton n'est montré que si sa fonction est donnée
 */
export default function PanneauDepose({ depot, phrases, t, etroit = false, onFermer, onAnnuler, onOuvrir, onAssistant }) {
  const idTitre = useId();
  const sansReserve = depot && !depot.sansPlace?.length && !depot.touchees?.length && depot.verdict === 'possible';
  return (
    <>
      <span className="tdj-cache" role="status">{depot && phrases ? phrases.annonce : ''}</span>
      {depot && phrases && (
        <Paper
          elevation={6} role="group" aria-labelledby={idTitre} className="tdj-panneau"
          sx={(theme) => ({
            position: 'fixed', zIndex: theme.zIndex.snackbar, insetBlockEnd: BAS, padding: 2,
            ...(etroit ? { insetInline: 8 } : { insetInlineStart: 16, inlineSize: 'min(30rem, calc(100vw - 32px))' }),
          })}
        >
          <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
            <Box
              aria-hidden="true"
              sx={{ color: sansReserve ? 'success.main' : 'warning.main', fontSize: 20, lineHeight: 0, pt: 0.25 }}
            >
              {sansReserve ? <IconeCoche /> : <IconeAttention />}
            </Box>
            <Box sx={{ flex: 1, minInlineSize: 0 }}>
              <Typography id={idTitre} component="h3" variant="subtitle1" sx={{ fontWeight: 600 }}>{phrases.titre}</Typography>
              {phrases.sousTitre && <Typography variant="body2" color="text.secondary">{phrases.sousTitre}</Typography>}
              <Typography variant="body2" sx={{ mt: 0.5 }}>{phrases.phrase}</Typography>
            </Box>
            {onFermer && (
              <IconButton size="small" aria-label={t('panneau.fermer')} onClick={onFermer} sx={{ mt: -0.5, marginInlineEnd: -0.5 }}>
                <IconeCroix />
              </IconButton>
            )}
          </Box>
          <Box component="details" sx={{ mt: 1.5, '& summary': { cursor: 'pointer', fontWeight: 600, fontSize: '0.875rem' } }}>
            <summary>{t('panneau.touche')}</summary>
            {phrases.touchees.length
              ? <Box component="ul" sx={{ m: 0, mt: 0.5, paddingInlineStart: 3 }}>{phrases.touchees.map((x) => <li key={x}>{x}</li>)}</Box>
              : <Typography variant="body2" sx={{ mt: 0.5 }}>{t('panneau.rienNeBouge')}</Typography>}
          </Box>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, justifyContent: 'flex-end', mt: 1.5 }}>
            {onOuvrir && <Button size="small" variant="outlined" onClick={() => onOuvrir(depot.seance)}>{t('panneau.ouvrir')}</Button>}
            {onAnnuler && (
              <Button size="small" variant="outlined" onClick={() => onAnnuler(depot.idGroupe)}>{t('panneau.annuler')}</Button>
            )}
            {onAssistant && <Button size="small" variant="outlined" onClick={() => onAssistant(depot)}>{t('panneau.assistant')}</Button>}
          </Box>
        </Paper>
      )}
    </>
  );
}
