import { useCallback, useEffect, useMemo, useState } from 'react';
import { Linking, RefreshControl, Text } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import CalendarDays from 'lucide-react-native/icons/calendar-days';
import FileText from 'lucide-react-native/icons/file-text';
import Library from 'lucide-react-native/icons/library';
import Link2 from 'lucide-react-native/icons/link-2';
import { formatDayLabel } from '../../../../shared/session.js';
import { chargerSondages, lienSupport } from '../../api/donnees';
import SondagesOuverts from '../../cours/SondagesOuverts';
import { dejaTelecharge, formatDe, formatTaille } from '../../documents/fichiers';
import '../../a/textes';
import { motsSeance } from '../../a/CarteSeance';
import { Echec, Fraicheur, Squelette } from '../../a/Etats';
import { casseNormale, lieuSeance } from '../../a/fil';
import Ligne, { Groupe } from '../../a/Ligne';
import Page from '../../a/Page';
import PointCours from '../../a/PointCours';
import { seancesDuCours } from '../../a/pageCours';
import { TAILLES, useStyleA } from '../../a/style';
import useCours from '../../a/useCours';

/**
 * Page d'un cours, version A (plan mob-version-a.md, § 4.2 et question 18 ; décision de Whissy du
 * 12 déc. : un cours ouvre toujours sa page, même sans espace de classe). En tête, le nom du cours,
 * sans code (question 10), après le point de sa couleur (A21). Puis ses prochaines séances (date, heures, statut en mot, lieu,
 * enseignant), lues aussi sans réseau ; les sondages ouverts de la classe (lot EC-9, composant
 * encore à l'ancien style) ; ses supports, section par section, quand la classe a un espace : un
 * document s'ouvre dans la fiche habituelle (téléchargement, lecture hors connexion), un lien dans
 * le navigateur. En bas, les documents du module dans la Bibliothèque.
 * Adresse : « idCours-idGroupe » (aussi le lien des notifications) ou le code du cours.
 */
export default function PageCours() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { textes, palette } = useStyleA();
  const { classe: parametre, nom: nomLien } = useLocalSearchParams();
  const { donnees, etat, recharger, rafraichir } = useCours(parametre);
  const [erreurSupport, setErreurSupport] = useState(false);
  const [sondages, setSondages] = useState([]);

  const maintenant = useMemo(() => new Date(), [donnees]); // eslint-disable-line react-hooks/exhaustive-deps
  const seances = useMemo(() => (donnees ? seancesDuCours(donnees.seances, donnees.code, maintenant) : []), [donnees, maintenant]);
  const titre = donnees?.nom ?? (typeof nomLien === 'string' ? nomLien : '');
  const classe = donnees?.classe;

  // Interrupteur de l'école éteint ou lecture en échec : pas de sondage, le cours s'affiche quand même
  const chargerLesSondages = useCallback(() => {
    if (!classe) return;
    chargerSondages(classe.id_cours, classe.id_groupe).then((d) => setSondages(d?.actif ? d.sondages : []), () => setSondages([]));
  }, [classe]);
  useEffect(chargerLesSondages, [chargerLesSondages]);

  const quand = (s) => `${formatDayLabel(s.date, i18n.language, { weekday: 'short', month: 'short' })}, ${s.startLabel} – ${s.endLabel}`;
  const detailSeance = (s) => {
    const { statut } = motsSeance(s, maintenant);
    return [statut ? t(`a.seance.${statut}`) : null, lieuSeance(t, s), s.teacher ? casseNormale(s.teacher) : null].filter(Boolean).join(' · ');
  };

  const ouvrir = async (s) => {
    setErreurSupport(false);
    if (s.type === 'lien') {
      try {
        const url = await lienSupport(s.id_support);
        if (/^https?:\/\//.test(url)) await Linking.openURL(url);
      } catch {
        setErreurSupport(true);
      }
      return;
    }
    router.push({
      pathname: '/document/[id]',
      params: { id: `classe-${s.id_support}`, support: String(s.id_support), titre: s.titre, mime: s.type_mime ?? '', taille: String(s.taille ?? '') },
    });
  };

  const support = (s) => {
    const lien = s.type === 'lien';
    const format = lien ? t('a.coursPage.lien') : formatDe(s.type_mime).format;
    const garde = !lien && Boolean(dejaTelecharge({ id: `classe-${s.id_support}`, file_size: s.taille, mime_type: s.type_mime }));
    const detail = [format, lien ? null : formatTaille(s.taille), garde ? t('a.coursPage.garde') : null].filter(Boolean).join(' · ');
    return <Ligne key={s.id_support} icone={lien ? Link2 : FileText} libelle={s.titre} detail={detail} onPress={() => ouvrir(s)} />;
  };

  let contenu;
  if (!donnees) contenu = etat.erreur ? <Echec message={t('a.coursPage.erreur')} reessayer={() => recharger()} /> : <Squelette cartes={2} />;
  else
    contenu = (
      <>
        <Groupe titre={t('a.coursPage.seances')}>
          {seances.length ? seances.map((s) => <Ligne key={s.id} icone={CalendarDays} libelle={quand(s)} detail={detailSeance(s)} />) : <Text style={textes.attenue}>{t('a.coursPage.aucuneSeance')}</Text>}
        </Groupe>
        <SondagesOuverts sondages={sondages} onRecharger={chargerLesSondages} />
        {donnees.espace?.sections.length ? (
          donnees.espace.sections.map((section) => (
            <Groupe key={section.id_section} titre={section.titre}>
              {section.supports.map(support)}
            </Groupe>
          ))
        ) : (
          <Groupe titre={t('a.coursPage.supports')}>
            <Text style={textes.attenue}>{t('a.coursPage.aucunSupport')}</Text>
          </Groupe>
        )}
        {erreurSupport ? (
          <Text style={textes.attenue} accessibilityLiveRegion="polite">
            {t('a.coursPage.erreurSupport')}
          </Text>
        ) : null}
        {donnees.code ? (
          <Ligne icone={Library} libelle={t('a.coursPage.bibliotheque')} detail={t('a.coursPage.bibliothequeAide')} onPress={() => router.push({ pathname: '/module/[code]', params: { code: donnees.code, nom: titre } })} />
        ) : null}
      </>
    );

  return (
    <Page titre={titre} avantTitre={donnees?.code ? <PointCours code={donnees.code} base={TAILLES.titre} /> : null} refreshControl={<RefreshControl refreshing={etat.rafraichit} onRefresh={rafraichir} tintColor={palette.accent} colors={[palette.accent]} />}>
      <Fraicheur le={etat.le} horsLigne={etat.horsLigne} />
      {contenu}
    </Page>
  );
}
