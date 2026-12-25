/**
 * Tableau du jour du studio (EDT-09 P1 ; avenant 2 § 8.3, avenant 1 § 4.5.1) : la région, son titre (« Tableau du
 * jour · Mardi 9 janvier »), la phrase d'aide, puis la grille ressources × créneaux, ou l'état de chargement,
 * d'erreur ou de jour vide. Pas 3 et 4 : les gestes (clavier, glisser, clic puis clic), le verdict de la séance saisie
 * sur toute la vue, la bulle et la pastille, la dépose rendue à la piste S. Pas 5 : la barre (recherche, regrouper
 * par, campus, zoom, plein écran) ; le regroupement et le zoom sont retenus par personne (`idPersonne`), les
 * propriétés `regroupement`, `campus` et `zoom` ne donnent plus que le départ. Le panneau vient au pas 6.
 * Interface : plan EDT-09 P1, § 4.2. La piste S donne `jeu`, `libelles` et `date`, et inscrit les textes sous
 * `studioPlanificationTableau`.
 */
import { useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import useRaisons from '../useRaisons.js';
import BarreTableau from './BarreTableau.jsx';
import { campusDesSalles } from './contexteTableau.js';
import GrilleTableau from './GrilleTableau.jsx';
import PastilleVerdict from './PastilleVerdict.jsx';
import { modeleTableau } from './modeleTableau.js';
import { motsDuTableau, rangeesDe, textesDuJour, titreDuJour } from './phrasesTableau.js';
import { chercherSeances, regleDeRecherche } from './rechercheTableau.js';
import { REGROUPEMENT_PAR_DEFAUT } from './regroupements.js';
import { ZOOM, styleTableau, zoomBorne } from './styleTableau.js';
import useGestesTableau from './useGestesTableau.js';
import usePreferencesTableau from './usePreferencesTableau.js';
import useVerdictsTableau from './useVerdictsTableau.js';
import { texteDuVerdict } from './verdictsTableau.js';

/**
 * @param {object} props jeu, libelles, date (AAAA-MM-JJ), etat ('pret' | 'chargement' | 'erreur'), onRecharger,
 *   idPersonne (clé des préférences), regroupement et campus de départ, estDansLaPortee (fonction stable), marques (Map id_affectation → marque), zoom, peutEcrire,
 *   peutForcer, onDeposer, onChangerJour, dernierDepot, onFermerPanneau, pleinEcran, onPleinEcran, onNote, onSignet, onMenu
 */
export default function TableauDuJour({
  jeu, libelles, date, etat = 'pret', onRecharger, idPersonne, regroupement: regroupementDepart = REGROUPEMENT_PAR_DEFAUT,
  campus: campusDepart = null, estDansLaPortee, marques, zoom: zoomDepart = ZOOM.defaut, peutEcrire = false, peutForcer = false, onDeposer, onChangerJour,
  dernierDepot = null, onFermerPanneau, pleinEcran = false, onPleinEcran, onNote, onSignet, onMenu,
}) {
  const { t, i18n } = useTranslation('translation', { keyPrefix: 'studioPlanificationTableau' });
  const idTitre = useId();
  const portee = useId().replace(/[^\w-]/g, '');
  const preferences = usePreferencesTableau({ idPersonne, regroupement: regroupementDepart, zoom: zoomDepart });
  const { regroupement, zoom } = preferences;
  const [campus, setCampus] = useState(campusDepart);
  const [recherche, setRecherche] = useState('');
  const pret = etat === 'pret' && jeu && date;
  const modele = useMemo(
    () => (pret ? modeleTableau(jeu, libelles ?? {}, { date, regroupement, campus, estDansLaPortee }) : null),
    [pret, jeu, libelles, date, regroupement, campus, estDansLaPortee],
  );
  const vide = modele && modele.lignes.every((l) => l.compte === 0);
  const textes = useMemo(() => (modele ? textesDuJour(modele, { t }) : null), [modele, t]);
  const rangees = useMemo(() => (modele ? rangeesDe(modele, t) : []), [modele, t]);
  const trouvees = useMemo(() => (textes ? chercherSeances(rangees, textes, recherche) : []), [rangees, textes, recherche]);
  const campusListe = useMemo(() => campusDesSalles(libelles), [libelles]);
  const racine = useRef(null);
  const refVerdicts = useRef(null);
  const gestes = useGestesTableau({
    racine, modele, jeu, verdicts: refVerdicts, rtl: i18n.dir?.(i18n.language) === 'rtl', peutEcrire, peutForcer, onDeposer,
    onChangerJour, panneauOuvert: Boolean(dernierDepot), onFermerPanneau, pleinEcran, onPleinEcran, onNote, onSignet, onMenu,
  });
  const choisie = gestes.saisie?.seance ?? null;
  const verdicts = useVerdictsTableau({ jeu, modele, choisie, premiere: gestes.premiere });
  useLayoutEffect(() => { refVerdicts.current = verdicts; }, [verdicts]);
  const raccourcis = [onNote && 'N', onSignet && 'B', onMenu && 'Shift+F10'].filter(Boolean).join(' ');
  const donnees = useMemo(() => ({ jeu, libelles }), [jeu, libelles]);
  const raisons = useRaisons({ donnees, choisie });
  const mots = useMemo(() => motsDuTableau(t), [t]);
  const verdictAtteint = gestes.premiere ? verdicts.verdictDe(gestes.premiere) : null;
  return (
    <Box
      component="section"
      aria-labelledby={idTitre}
      aria-busy={etat === 'chargement' || undefined}
      sx={styleTableau}
      style={{ '--tdj-zoom': zoomBorne(zoom) }}
      data-tdj={portee}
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
          <BarreTableau t={t} recherche={recherche} onRecherche={setRecherche} trouvees={trouvees.length}
            onAllerPremiere={() => gestes.aller(trouvees[0]?.cle)} regroupement={regroupement}
            onRegroupement={preferences.changerRegroupement} campusListe={campusListe} campus={campus} onCampus={setCampus}
            zoom={zoom} onZoom={preferences.changerZoom} pleinEcran={pleinEcran} onPleinEcran={onPleinEcran} />
          {trouvees.length > 0 && <style>{regleDeRecherche(portee, trouvees)}</style>}
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>{t(peutEcrire ? 'etats.aide' : 'etats.aideLecture')}</Typography>
          {vide && <Typography sx={{ mb: 1 }}>{t('etats.vide')}</Typography>}
          {modele.colonnes.length > 0 && (
            <GrilleTableau modele={modele} marques={marques} t={t} langue={i18n.language} idTitre={idTitre} verdicts={verdicts}
              raisonCourte={raisons.courte} gestes={gestes} enveloppe={racine} peutEcrire={peutEcrire} raccourcis={raccourcis}
              textes={textes} rangees={rangees} />
          )}
          <PastilleVerdict etat={verdictAtteint?.verdict} texte={texteDuVerdict(verdictAtteint, mots, raisons.courte)}
            x={gestes.pointeur?.x} y={gestes.pointeur?.y} />
        </>
      )}
    </Box>
  );
}
