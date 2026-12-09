// Rôle : écran « Cours d'une classe » : sondages ouverts, puis les supports publiés, section par section (style UIX-10h, avenant 2, § 15.1).
import { Fragment, useCallback, useEffect, useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ecran, { Message } from '../../board/Ecran';
import { chargerEspaceCours, chargerSondages } from '../../api/donnees';
import { ouvrirSupport } from '../../cours/ouvrirSupport';
import SondagesOuverts from '../../cours/SondagesOuverts';
import Etagere, { Couverture, useLargeurCouverture } from '../../bibliotheque/Etagere';
import { dejaTelecharge, formatDe, formatTaille } from '../../documents/fichiers';
import { lineColor } from '../../theme';
import BoutonEntete from '../../ui/BoutonEntete';

// « idCours-idGroupe » (l'écran se rouvre depuis une notification ou un lien)
const CLASSE = /^(\d{1,10})-(\d{1,10})$/;

/**
 * Un de mes cours (docs/archives/plans/espace-de-cours.md, lot E-5) : les supports que mes enseignants ont
 * publiés pour ma classe, section par section, rangés comme les documents d'un module. Un document
 * s'ouvre dans la fiche habituelle (téléchargement, lecture hors connexion) ; un lien, dans le
 * navigateur du téléphone. Les sondages ouverts de l'enseignant (lot EC-9) passent en tête.
 */
export default function CoursDeLaClasse() {
  const { t } = useTranslation();
  const router = useRouter();
  const largeur = useLargeurCouverture();
  const margeBas = useSafeAreaInsets().bottom;
  const { classe, nom, ligne } = useLocalSearchParams();
  const [, idCours, idGroupe] = (typeof classe === 'string' && CLASSE.exec(classe)) || [];
  const [espaceCours, setEspace] = useState(null);
  const [erreur, setErreur] = useState(!idCours);
  const [sondages, setSondages] = useState([]);
  const couleur = lineColor(typeof ligne === 'string' && ligne ? ligne : undefined);

  useEffect(() => {
    if (!idCours) return;
    chargerEspaceCours(idCours, idGroupe).then(setEspace, () => setErreur(true));
  }, [idCours, idGroupe]);

  // Interrupteur de l'école éteint ou lecture en échec : pas de sondage, le cours s'affiche quand même
  const chargerLesSondages = useCallback(() => {
    if (!idCours) return;
    chargerSondages(idCours, idGroupe).then((d) => setSondages(d?.actif ? d.sondages : []), () => setSondages([]));
  }, [idCours, idGroupe]);
  useEffect(chargerLesSondages, [chargerLesSondages]);

  const ouvrir = (s) => ouvrirSupport(router, s, ligne).catch(() => setErreur(true));

  const retour = (
    <BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
  );
  const titre = espaceCours?.classe.nom_cours ?? (typeof nom === 'string' ? nom : '');

  return (
    <Ecran titre={espaceCours?.classe.code_cours ?? t('app.bibliotheque.mesCours')} retour={retour} espaces={false}>
      <ScrollView contentContainerStyle={{ paddingBottom: margeBas + 24 }}>
        {titre ? <Text className="px-4 pb-1 pt-4 font-gras text-lg text-lettre">{titre}</Text> : null}
        <SondagesOuverts sondages={sondages} onRecharger={chargerLesSondages} />
        {erreur ? <Message>{t('app.bibliotheque.coursIndisponible')}</Message> : null}
        {!espaceCours && !erreur ? <Message discret>{t('app.commun.chargement')}</Message> : null}
        {espaceCours?.sections.length === 0 ? <Message>{t('app.bibliotheque.aucunSupport')}</Message> : null}
        {espaceCours?.sections.map((section) => (
          <Fragment key={section.id_section}>
            {/* Même titre de section que l'onglet Bibliothèque */}
            <Text className="px-4 pb-2 pt-5 font-demi text-base text-lettre" accessibilityRole="header">{section.titre}</Text>
            <Etagere accessibilityLabel={section.titre}>
            {section.supports.map((s) => {
              const lien = s.type === 'lien';
              const format = lien ? t('app.bibliotheque.lien') : formatDe(s.type_mime).format;
              const local = !lien && Boolean(dejaTelecharge({ id: `classe-${s.id_support}`, file_size: s.taille, mime_type: s.type_mime }));
              return (
                <Couverture
                  key={s.id_support}
                  titre={s.titre}
                  etiquette={local ? `${format} ✓` : format}
                  pied={lien ? '' : formatTaille(s.taille)}
                  couleur={couleur}
                  largeur={largeur}
                  onPress={() => ouvrir(s)}
                  accessibilityLabel={[s.titre, format, lien ? null : formatTaille(s.taille)].filter(Boolean).join(', ')}
                />
              );
            })}
            </Etagere>
          </Fragment>
        ))}
      </ScrollView>
    </Ecran>
  );
}
