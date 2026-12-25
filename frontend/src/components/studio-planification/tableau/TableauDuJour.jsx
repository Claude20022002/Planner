/**
 * Tableau du jour du studio (EDT-09 P1 ; avenant 2 § 8.3, avenant 1 § 4.5.1) : la région, son titre (« Tableau du
 * jour · Mardi 9 janvier »), la phrase d'aide, puis la grille ressources × créneaux, ou l'état de chargement,
 * d'erreur ou de jour vide. Pas 2 : en lecture. Le glisser, le verdict, la barre et le panneau viennent aux pas 3 à 6.
 * Interface : plan EDT-09 P1, § 4.2. La piste S donne `jeu`, `libelles` et `date`, et inscrit les textes sous
 * `studioPlanificationTableau`.
 */
import { useId, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import GrilleTableau from './GrilleTableau.jsx';
import { modeleTableau } from './modeleTableau.js';
import { titreDuJour } from './phrasesTableau.js';
import { REGROUPEMENT_PAR_DEFAUT } from './regroupements.js';
import { ZOOM, styleTableau, zoomBorne } from './styleTableau.js';

/**
 * @param {object} props jeu, libelles, date (AAAA-MM-JJ), etat ('pret' | 'chargement' | 'erreur'), onRecharger,
 *   regroupement, campus, estDansLaPortee (fonction stable), marques (Map id_affectation → marque), zoom
 */
export default function TableauDuJour({
  jeu, libelles, date, etat = 'pret', onRecharger, regroupement = REGROUPEMENT_PAR_DEFAUT, campus = null,
  estDansLaPortee, marques, zoom = ZOOM.defaut,
}) {
  const { t, i18n } = useTranslation('translation', { keyPrefix: 'studioPlanificationTableau' });
  const idTitre = useId();
  const pret = etat === 'pret' && jeu && date;
  const modele = useMemo(
    () => (pret ? modeleTableau(jeu, libelles ?? {}, { date, regroupement, campus, estDansLaPortee }) : null),
    [pret, jeu, libelles, date, regroupement, campus, estDansLaPortee],
  );
  const vide = modele && modele.lignes.every((l) => l.compte === 0);
  return (
    <Box
      component="section"
      aria-labelledby={idTitre}
      aria-busy={etat === 'chargement' || undefined}
      sx={styleTableau}
      style={{ '--tdj-zoom': zoomBorne(zoom) }}
    >
      <Typography id={idTitre} variant="h6" component="h2">
        {date ? `${t('region')} · ${titreDuJour(date, i18n.language)}` : t('region')}
      </Typography>
      {etat === 'chargement' && (
        <Box>
          <span className="tdj-cache">{t('etats.chargement')}</span>
          {[0, 1, 2, 3].map((i) => <Skeleton key={i} variant="rectangular" height={48} sx={{ mb: 0.5 }} />)}
        </Box>
      )}
      {etat === 'erreur' && (
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', py: 2 }}>
          <Typography>{t('etats.erreur')}</Typography>
          {onRecharger && <Button variant="outlined" onClick={onRecharger}>{t('etats.reessayer')}</Button>}
        </Box>
      )}
      {modele && (
        <>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>{t('etats.aideLecture')}</Typography>
          {vide && <Typography sx={{ mb: 1 }}>{t('etats.vide')}</Typography>}
          {modele.colonnes.length > 0 && <GrilleTableau modele={modele} marques={marques} t={t} langue={i18n.language} idTitre={idTitre} />}
        </>
      )}
    </Box>
  );
}
