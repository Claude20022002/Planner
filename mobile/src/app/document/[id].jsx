// Rôle : fiche d'un document (format, taille, année), puis lecture dans l'application ou ouverture externe.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import BookOpen from 'lucide-react-native/icons/book-open';
import Download from 'lucide-react-native/icons/download';
import X from 'lucide-react-native/icons/x';
import Ecran, { Message } from '../../board/Ecran';
import { chargerDocument, lienSupport, lienTelechargement } from '../../api/donnees';
import { chargerDocumentBibliotheque, lienBibliotheque, uidBibliotheque } from '../../documents/bibliothequePlanner';
import Lecteur from '../../documents/Lecteur';
import { dejaTelecharge, formatDe, formatTaille, octetsGardes, ouvrirAvec, SEUIL_CONFIRMATION_OCTETS, surDonneesMobiles, telecharger } from '../../documents/fichiers';
import { lineColor, useTheme } from '../../theme';
import Appui from '../../ui/Appui';
import BoutonEntete from '../../ui/BoutonEntete';
import Icone from '../../ui/Icone';

const ID = /^[0-9a-f-]{36}$/i;

export default function Document() {
  const { couleurs } = useTheme();
  const { t } = useTranslation();
  const router = useRouter();
  const { id, titre, ligne, support, mime, taille: tailleParam, bibliotheque } = useLocalSearchParams();
  const uidBiblio = uidBibliotheque(bibliotheque);
  const idSupport = !uidBiblio && typeof support === 'string' && /^\d{1,10}$/.test(support) ? support : null;
  const idValide = Boolean(uidBiblio) || Boolean(idSupport) || (typeof id === 'string' && ID.test(id));
  const docSupport = useMemo(
    () => (idSupport ? { id: `classe-${idSupport}`, title: typeof titre === 'string' ? titre : '', mime_type: typeof mime === 'string' ? mime : null, file_size: Number(tailleParam) || null } : null),
    [idSupport, titre, mime, tailleParam]
  );
  const [docBiblio, setDocBiblio] = useState(null);
  const doc = docSupport ?? docBiblio;
  const [fichier, setFichier] = useState(() => (docSupport ? dejaTelecharge(docSupport) : null));
  const [progression, setProgression] = useState(null);
  const [lecture, setLecture] = useState(false);
  const [erreur, setErreur] = useState(!idValide);
  const annulation = useRef(null);
  const coupure = useRef(null);

  useEffect(() => {
    if (!idValide || idSupport) return () => coupure.current?.();
    let actif = true;
    const demande = uidBiblio ? chargerDocumentBibliotheque(uidBiblio) : chargerDocument(id);
    demande.then(
      (d) => {
        if (!actif || !d) return;
        setDocBiblio(d);
        setFichier(dejaTelecharge(d));
      },
      () => actif && setErreur(true)
    );
    return () => {
      actif = false;
      coupure.current?.();
    };
  }, [id, idValide, idSupport, uidBiblio]);

  const format = formatDe(doc?.mime_type);
  const taille = formatTaille(doc?.file_size);

  const afficher = useCallback(
    (local) => {
      if (format.lecture === 'externe') ouvrirAvec(local, doc?.mime_type).catch(() => setErreur(true));
      else setLecture(true);
    },
    [format.lecture, doc]
  );

  const erreurLecture = useCallback(() => {
    setLecture(false);
    setErreur(true);
  }, []);

  const lancerTelechargement = async () => {
    setErreur(false);
    const connus = Number(doc.file_size) || 0;
    setProgression(connus > 0 ? Math.min(1, octetsGardes(doc) / connus) : 0);
    try {
      const obtenirUrl = async () => {
        const url = uidBiblio
          ? await lienBibliotheque(uidBiblio)
          : idSupport
            ? await lienSupport(idSupport)
            : await lienTelechargement(doc.id);
        if (typeof url !== 'string' || !url.startsWith('https://')) throw new Error('lien');
        return url;
      };
      const { promesse, annuler, interrompre } = telecharger(doc, obtenirUrl, setProgression);
      annulation.current = annuler;
      coupure.current = interrompre;
      const local = await promesse;
      setFichier(local);
      afficher(local);
    } catch {
      setErreur(true);
    } finally {
      annulation.current = null;
      coupure.current = null;
      setProgression(null);
    }
  };

  const ouvrir = async () => {
    if (fichier) return afficher(fichier);
    if ((doc.file_size ?? 0) > SEUIL_CONFIRMATION_OCTETS && (await surDonneesMobiles())) {
      Alert.alert(t('app.document.grosTitre'), t('app.document.grosMessage', { taille }), [
        { text: t('app.commun.annuler'), style: 'cancel' },
        { text: t('app.document.confirmer'), onPress: lancerTelechargement },
      ]);
      return undefined;
    }
    return lancerTelechargement();
  };

  const retour = (
    <BoutonEntete
      icone={lecture ? X : ArrowLeft}
      libelle={lecture ? t('app.document.fermerLecture') : t('app.commun.retour')}
      onPress={() => (lecture ? setLecture(false) : router.canGoBack() ? router.back() : router.replace('/'))}
    />
  );

  const nomAffiche = doc?.title ?? (typeof titre === 'string' ? titre : '');

  if (lecture && fichier) {
    return (
      <Ecran titre={nomAffiche} retour={retour} espaces={false}>
        <Lecteur fichier={fichier} mime={doc.mime_type} lecture={format.lecture} surErreur={erreurLecture} />
      </Ecran>
    );
  }

  const enCours = progression !== null;
  const libelleAction = fichier ? t('app.document.lire') : format.lecture === 'externe' ? t('app.document.telechargerOuvrir', { taille }) : t('app.document.telecharger', { taille });
  const details = [
    [t('app.document.format'), format.format],
    [t('app.document.taille'), taille],
    [t('app.document.annee'), doc?.year_concern],
    [t('app.document.nature'), doc?.type ? t(`app.document.natures.${doc.type}`, { defaultValue: String(doc.type) }) : null],
  ].filter(([, valeur]) => valeur);

  return (
    <Ecran titre={doc?.module?.code ?? ''} retour={retour} espaces={false}>
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
        <View className="gap-3 px-4 pb-8 pt-4">
        <View className="gap-2 rounded-petit bg-cellule p-4">
          <View className="flex-row items-start gap-3">
            <View className="mt-1 h-10 w-2 rounded-pilule" style={{ backgroundColor: lineColor(typeof ligne === 'string' ? ligne : undefined) }} />
            <Text className="flex-1 font-demi text-lg leading-6 text-lettre">{nomAffiche}</Text>
          </View>
          {details.map(([libelle, valeur]) => (
            <View key={libelle} className="flex-row items-center justify-between gap-3 border-b border-filet py-2">
              <Text className="font-texte text-sm text-lettre-attenuee">{libelle}</Text>
              <Text className="font-moyen text-sm text-lettre">{valeur}</Text>
            </View>
          ))}
        </View>

        {doc?.description ? <Text className="font-texte text-sm leading-5 text-lettre-attenuee">{doc.description}</Text> : null}
        {erreur ? <Message>{t('app.document.erreur')}</Message> : null}

        {enCours ? (
          <View className="gap-2" accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(progression * 100) }}>
            <View className="h-2 overflow-hidden rounded-pilule bg-filet">
              <View className="h-2 bg-accent" style={{ width: `${Math.round(progression * 100)}%` }} />
            </View>
            <View className="flex-row items-center">
              <Text className="flex-1 font-texte text-sm text-lettre-attenuee">{t('app.document.telechargement', { pourcent: Math.round(progression * 100) })}</Text>
              <Appui onPress={() => annulation.current?.()} accessibilityRole="button" className="min-h-12 justify-center px-2">
                <Text className="font-demi text-sm text-lettre">{t('app.commun.annuler')}</Text>
              </Appui>
            </View>
          </View>
        ) : (
          <Appui onPress={ouvrir} disabled={!doc} accessibilityRole="button" className={`min-h-12 flex-row items-center justify-center gap-2 rounded-pilule bg-accent px-4 ${!doc ? 'opacity-40' : ''}`}>
            <Icone de={fichier ? BookOpen : Download} taille={20} couleur={couleurs.surAccent} />
            <Text className="font-demi text-base text-sur-accent">{libelleAction}</Text>
          </Appui>
        )}

        {fichier && !enCours ? (
          <Appui onPress={() => ouvrirAvec(fichier, doc?.mime_type).catch(() => setErreur(true))} accessibilityRole="button" className="min-h-12 items-center justify-center">
            <Text className="font-demi text-sm text-accent">{t('app.document.ouvrirAvec')}</Text>
          </Appui>
        ) : null}
        <Text className="text-center font-texte text-sm leading-5 text-lettre-attenuee">{fichier ? t('app.document.horsLigne') : format.lecture === 'externe' ? t('app.document.externe') : ''}</Text>
        </View>
      </ScrollView>
    </Ecran>
  );
}
