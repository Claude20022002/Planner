/** Rôle : le catalogue des jeux du prof, sur ordinateur : recherche, domaines, jeu de la semaine, « Reprendre » et rayons (MOB-25 lot C). */
import { useMemo, useState } from 'react';
import { Box, Button, ButtonBase, Skeleton, TextField, Typography, useMediaQuery } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { libelle } from '../../../../shared/jeux/catalogue.js';
import FicheJeu from './FicheJeu';
import JeuALaUne from './JeuALaUne';
import RayonJeux from './RayonJeux';
import { chercherJeux, jeuDeLaSemaine, jeuxAReprendre, jeuxDuCatalogue, rayonsDesJeux } from './rayons';

/** Les domaines : un seul est choisi, souligné et en gras (la couleur n'est pas seule à le dire). */
function Domaines({ rayons, choix, onChoisir }) {
  const { t, i18n } = useTranslation();
  return (
    <Box role="group" aria-label={t('catalogueJeux.domaines')} sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 3, borderBottom: 1, borderColor: 'divider' }}>
      {[{ code: '', titre: null }, ...rayons].map(({ code, titre }) => {
        const actif = choix === code;
        return (
          <ButtonBase
            key={code || 'tous'}
            aria-pressed={actif}
            onClick={() => onChoisir(code)}
            sx={{ minHeight: 48, typography: 'body1', fontWeight: actif ? 700 : 500, color: actif ? 'primary.main' : 'text.secondary', borderBottom: 3, borderColor: actif ? 'primary.main' : 'transparent' }}
          >
            {code ? libelle(titre, i18n.language) : t('catalogueJeux.tous')}
          </ButtonBase>
        );
      })}
    </Box>
  );
}

/** `accueil` null : chargement, ou lecture manquée (`erreur`, dite plus haut dans la page). */
export default function CatalogueJeux({ accueil, erreur, onJouer, onLancer }) {
  const { t, i18n } = useTranslation();
  // Un petit appareil tactile sans souris n'a que le message. Un ordinateur garde ses jeux à toute largeur :
  // zoomé à 200 %, un écran de 1 366 px n'en fait plus que 683 (WCAG 1.4.4).
  const petitTactile = useMediaQuery('(max-width:899.95px) and (pointer: coarse)', { noSsr: true });
  const souris = useMediaQuery('(any-pointer: fine)', { noSsr: true });
  const ordinateur = !petitTactile || souris;
  const [texte, setTexte] = useState('');
  const [domaine, setDomaine] = useState('');
  const [fiche, setFiche] = useState(null);
  const jeux = useMemo(() => jeuxDuCatalogue(accueil?.jeux), [accueil]);

  const filtre = Boolean(texte.trim() || domaine);
  const trouves = chercherJeux(jeux, texte, i18n.language).filter((jeu) => !domaine || jeu.domaine === domaine);
  const une = filtre ? null : jeuDeLaSemaine(jeux);
  const aReprendre = filtre ? [] : jeuxAReprendre(jeux);
  const toutAfficher = () => {
    setTexte('');
    setDomaine('');
  };
  const lancer = onLancer && ((jeu) => {
    setFiche(null);
    onLancer(jeu);
  });

  return (
    <Box component="section" aria-labelledby="catalogue-titre" sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 3 }}>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
        <Typography id="catalogue-titre" variant="h2" component="h2">{t('catalogueJeux.titre')}</Typography>
        {ordinateur && jeux.length > 0 && (
          <TextField type="search" size="small" label={t('catalogueJeux.chercher')} value={texte} onChange={(e) => setTexte(e.target.value)} sx={{ width: 300, maxWidth: '100%' }} />
        )}
      </Box>
      {!ordinateur && <Typography>{t('catalogueJeux.ordinateur')}</Typography>}
      {ordinateur && !accueil && !erreur && <Skeleton variant="rounded" height={300} />}
      {ordinateur && jeux.length > 0 && (
        <>
          <Domaines rayons={rayonsDesJeux(jeux)} choix={domaine} onChoisir={setDomaine} />
          <Typography role="status" variant="body2" color="text.secondary">
            {filtre && (trouves.length ? t('catalogueJeux.resultats', { count: trouves.length }) : t('catalogueJeux.aucun'))}
          </Typography>
          {filtre && !trouves.length && <Box><Button variant="outlined" onClick={toutAfficher}>{t('catalogueJeux.toutAfficher')}</Button></Box>}
          {une && <JeuALaUne jeu={une} onJouer={onJouer} onLancer={onLancer} />}
          {aReprendre.length > 0 && <RayonJeux id="rayon-reprendre" titre={t('catalogueJeux.reprendre')} jeux={aReprendre} avancement onChoisir={onJouer} />}
          {rayonsDesJeux(trouves).map((r) => <RayonJeux key={r.code} id={`rayon-${r.code}`} titre={libelle(r.titre, i18n.language)} jeux={r.jeux} onChoisir={setFiche} />)}
        </>
      )}
      <FicheJeu jeu={ordinateur ? fiche : null} onFermer={() => setFiche(null)} onJouer={onJouer} onLancer={lancer} />
    </Box>
  );
}
