// Pièces privées de la fiche. Un rang est conservé tant qu'un dépôt reste à rejouer.
import { useId, useRef, useState } from 'react';
import { Alert, Box, Button, Link, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { projetsFiliere } from '../../services/api';
import { RANGS_PIECES, TYPES_PIECES } from '../calendrier/useFichiersEvenement';
import { erreurDuProjet } from './modeleProjet';

const cible = { minBlockSize: 44, overflowWrap: 'anywhere' };
const MAX_OCTETS = 5 * 1024 * 1024;

export default function PiecesProjet({ projet, surPieces, occupe, surOccupation, confirmer }) {
  const { t, i18n } = useTranslation();
  const entree = useRef(null);
  const rangChoisi = useRef(null);
  const titre = useId();
  const [choix, setChoix] = useState(null);
  const [erreur, setErreur] = useState(null);
  const [statut, setStatut] = useState(null);
  const { id_projet: id, gerable, pieces_jointes: pieces } = projet;
  const libre = RANGS_PIECES.find((rang) => !pieces.some((piece) => piece.rang === rang));
  const poids = (taille) => {
    const mio = taille >= 1024 * 1024;
    const valeur = new Intl.NumberFormat(i18n.language, { maximumFractionDigits: 1 }).format(taille / (mio ? 1024 * 1024 : 1024));
    return t(mio ? 'projetsFiliere.mio' : 'projetsFiliere.kio', { poids: valeur });
  };
  const choisir = (rang) => {
    rangChoisi.current = rang;
    entree.current.click();
  };
  const preparer = (event) => {
    const fichier = event.target.files[0];
    event.target.value = '';
    if (!fichier) return;
    setStatut(null);
    const cle = fichier.size > MAX_OCTETS ? 'tailleFichier' : (!fichier.size || !TYPES_PIECES.includes(fichier.type)) ? 'formatFichier' : null;
    setErreur(cle);
    setChoix(cle ? null : { fichier, rang: rangChoisi.current });
  };
  const deposer = async () => {
    setErreur(null);
    surOccupation(true);
    try {
      const piece = await projetsFiliere.deposerFichier(id, choix.rang, choix.fichier);
      surPieces([...pieces.filter((p) => p.rang !== piece.rang), piece].sort((a, b) => a.rang - b.rang));
      setChoix(null);
      setStatut('fichierDepose');
    } catch (e) {
      setErreur(erreurDuProjet(e, 'fichier'));
    } finally {
      surOccupation(false);
    }
  };
  const retirer = async (piece) => {
    if (!await confirmer({ titre: t('projetsFiliere.retraitPiece'), message: t('projetsFiliere.confirmerPiece', { nom: piece.nom }), libelle: t('projetsFiliere.retraitPiece'), destructif: true })) return;
    setErreur(null);
    surOccupation(true);
    try {
      await projetsFiliere.retirerFichier(id, piece.rang);
      surPieces(pieces.filter((p) => p.rang !== piece.rang));
      setStatut('fichierRetire');
    } catch (e) {
      setErreur(erreurDuProjet(e, 'fichier'));
    } finally {
      surOccupation(false);
    }
  };

  return <Stack component="section" aria-labelledby={titre} spacing={1}>
    <Typography id={titre} component="h3" variant="h6">{t('projetsFiliere.pieces')}</Typography>
    {pieces.length === 0 && <Typography>{t('projetsFiliere.sansPiece')}</Typography>}
    {pieces.length > 0 && <Stack component="ul" spacing={1} sx={{ listStyle: 'none', p: 0, m: 0 }}>
      {pieces.map((piece) => <Box component="li" key={piece.rang} sx={{ overflowWrap: 'anywhere' }}>
        <Link href={projetsFiliere.lienFichier(id, piece.rang)} download sx={{ ...cible, display: 'inline-flex', alignItems: 'center' }}>
          <bdi>{piece.nom}</bdi>
        </Link>{' · '}{poids(piece.taille)}
        {gerable && <Stack direction="row" useFlexGap flexWrap="wrap" spacing={1}>
          <Button sx={cible} onClick={() => choisir(piece.rang)} disabled={occupe || Boolean(choix)}>{t('projetsFiliere.remplacerPiece', { nom: piece.nom })}</Button>
          <Button sx={cible} onClick={() => retirer(piece)} disabled={occupe || Boolean(choix)}>{t('projetsFiliere.retirerPiece', { nom: piece.nom })}</Button>
        </Stack>}
      </Box>)}
    </Stack>}
    {gerable && <>
      <input ref={entree} type="file" hidden accept={TYPES_PIECES.join(',')} onChange={preparer} />
      <Typography variant="body2" color="text.secondary">{t('projetsFiliere.formats')}</Typography>
      {libre && !choix && <Box><Button sx={cible} variant="outlined" disabled={occupe} onClick={() => choisir(libre)}>{t('projetsFiliere.ajouterPiece')}</Button></Box>}
      {choix && <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" alignItems="center">
        <Typography sx={{ overflowWrap: 'anywhere' }}><bdi>{choix.fichier.name}</bdi>{' · '}{poids(choix.fichier.size)}</Typography>
        <Button sx={cible} variant="outlined" onClick={deposer} disabled={occupe}>{t(occupe ? 'projetsFiliere.envoi' : 'projetsFiliere.deposerPiece')}</Button>
        <Button sx={cible} onClick={() => { setChoix(null); setErreur(null); }} disabled={occupe}>{t('projetsFiliere.annuler')}</Button>
      </Stack>}
      {erreur && <Alert severity="error">{t(`projetsFiliere.${erreur}`)}</Alert>}
      {statut && <Typography role="status">{t(`projetsFiliere.${statut}`)}</Typography>}
    </>}
  </Stack>;
}
