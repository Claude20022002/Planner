// Rôle : aperçu commun. PDF et images dans l'application, Word et PowerPoint par « Ouvrir avec… ». Le poids est montré avant le téléchargement (avenant 4, M8). Une coupure de transfert dit que le prochain essai reprend (lot 13t) ; un refus du serveur ou un fichier illisible garde la phrase d'ouverture.
import { useCallback, useEffect, useRef, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useAuth } from '../auth/AuthContext';
import { useTranslation } from 'react-i18next';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import BookOpen from 'lucide-react-native/icons/book-open';
import Download from 'lucide-react-native/icons/download';
import X from 'lucide-react-native/icons/x';
import Ecran, { Message } from '../board/Ecran';
import { copieAnnonce, dejaGardes, dejaLa, decrireLien, lancerLien, telechargerAnnonce } from '../apercu/charge';
import { copieFichierEvenement, telechargerFichierEvenement } from '../evenement/fichiers';
import { copieFichierProjet, telechargerFichierProjet } from '../projets/fichiers';
import { SOURCE_COPIE_ETUDIANT, copieEtudiantGardee, telechargerCopieEtudiant } from '../enseignant/devoirs/fichiers';
import { SOURCE_RENDU, renduGarde, telechargerRendu } from '../enseignant/projets/fichiers';
import { SOURCE_REMISE, remiseGardee, telechargerRemise } from '../enseignant/stages/fichiers';
import { poidsConnu } from '../bibliotheque/lire';
import { formaterPoids, modeDuType } from '../apercu/signatures';
import { fichierLocalAutorise, mimeDeNature, natureDuFichier } from '../apercu/fichierLocal';
import { useModeTelechargement } from '../apercu/reseau';
import Lecteur from '../documents/Lecteur';
import { ouvrirAvec } from '../documents/fichiers';
import { useTheme } from '../theme';
import Appui from '../ui/Appui';
import BoutonEntete from '../ui/BoutonEntete';
import Icone from '../ui/Icone';

const texte = (valeur) => (typeof valeur === 'string' ? valeur : '');

/** `ouverture` : fichier illisible, `taille`, ou `statut 4xx` (aucune reprise n'y change rien). `coupure` : réseau, `statut 5xx` ou `relances` (le `.part` est gardé, lot 13t). */
const issueDuTransfert = (e) => (e?.message === 'taille' || /^statut 4\d\d$/.test(e?.message) ? 'ouverture' : 'coupure');

/** Fichier déjà sur le téléphone, lu au premier rendu (pas dans un effet). */
const copieExistante = (source, id, uri, mime, taille, rang, etudiant, jalon, rendu) => {
  try {
    if (source === 'local' && uri) return fichierLocalAutorise(uri);
    // Copies du dossier isolé par école et par compte (avenant 6, lot 13i)
    if (source === 'annonce' && id) return copieAnnonce(id, taille, mime);
    if (source === 'evenement' && id && rang) return copieFichierEvenement(id, rang, taille, mime);
    if (source === 'projet' && id && rang) return copieFichierProjet(id, rang, taille, mime);
    // Copie d'un étudiant lue par l'enseignant (MOB-16, lot 5b) : seulement depuis le dossier isolé
    if (source === SOURCE_COPIE_ETUDIANT && id && etudiant) return copieEtudiantGardee(id, etudiant, taille, mime);
    if (source === SOURCE_RENDU && id && jalon && rendu) return renduGarde(id, jalon, rendu, taille, mime);
    if (source === SOURCE_REMISE && id && rang) return remiseGardee(id, rang, taille, mime);
    if (source === 'support' || source === 'devoir-enonce' || source === 'devoir-copie' || source === 'bibliotheque') return dejaLa(source, id, mime, taille);
  } catch {
    return null;
  }
  return null;
};

export default function Apercu() {
  const { couleurs } = useTheme();
  const { t } = useTranslation();
  const router = useRouter();
  const { etat } = useAuth();
  const params = useLocalSearchParams();
  const source = texte(params.source) || 'local';
  const id = texte(params.id);
  const uri = texte(params.uri);
  const rang = texte(params.rang);
  const etudiant = texte(params.etudiant);
  const [jalon, rendu] = [texte(params.jalon), texte(params.rendu)];
  const [meta, setMeta] = useState(() => {
    const local = source === 'local' && uri ? copieExistante(source, id, uri, '', '') : null;
    return {
      titre: texte(params.titre) || texte(params.nom),
      mime: texte(params.mime),
      taille: texte(params.taille) || (local ? String(local.size ?? '') : ''),
      nom: texte(params.nom),
    };
  });
  const [fichier, setFichier] = useState(() => copieExistante(source, id, uri, texte(params.mime), texte(params.taille), rang, etudiant, jalon, rendu));
  const [progression, setProgression] = useState(null);
  const [lecture, setLecture] = useState(false);
  const [erreur, setErreur] = useState(null);
  // Le lien d'un document de la Bibliothèque donne son poids : avant sa réponse, rien n'est encore « inconnu »
  const [lienLu, setLienLu] = useState(false);
  const reseau = useModeTelechargement();
  const annulation = useRef(null);
  const tente = useRef(false);
  const coupure = useRef(null);

  useEffect(() => {
    let actif = true;
    if (source === 'devoir-enonce' || source === 'devoir-copie' || source === 'bibliotheque') {
      decrireLien(source, id).then(
        (lien) => {
          if (!actif) return;
          setLienLu(true);
          if (!lien) return;
          const garde = dejaLa(source, id, lien.type_mime, lien.taille);
          if (garde) setFichier(garde);
          setMeta((m) => ({
            titre: m.titre || lien.nom || '',
            nom: lien.nom || m.nom,
            mime: lien.type_mime || m.mime,
            taille: lien.taille != null ? String(lien.taille) : m.taille,
          }));
        },
        () => {
          if (!actif) return;
          setLienLu(true);
          setErreur('ouverture');
        }
      );
    }
    return () => {
      actif = false;
      coupure.current?.();
    };
  }, [source, id]);

  // Dès que le fichier est là, le type vient de sa signature
  useEffect(() => {
    if (!fichier) return undefined;
    let actif = true;
    natureDuFichier(fichier).then(
      (nature) => {
        if (!actif) return;
        const mime = mimeDeNature(nature);
        if (mime) setMeta((m) => ({ ...m, mime }));
        else if (nature === 'zip' || nature === 'ole') setMeta((m) => ({ ...m, mime: m.mime || 'application/zip' }));
        else setErreur('ouverture');
      },
      () => actif && setErreur('ouverture')
    );
    return () => {
      actif = false;
    };
  }, [fichier]);

  const mode = modeDuType(meta.mime);
  const localRefuse = source === 'local' && !fichier;
  const poids = formaterPoids(meta.taille);

  const montrer = useCallback(
    (local) => {
      if (mode === 'externe') ouvrirAvec(local, meta.mime).catch(() => setErreur('ouverture'));
      else setLecture(true);
    },
    [mode, meta.mime]
  );

  const telecharger = async () => {
    setErreur(null);
    const connus = Number(meta.taille) || 0;
    setProgression(connus > 0 ? Math.min(1, dejaGardes(source, id, meta.mime, meta.taille) / connus) : 0);
    try {
      // Annonce, événement et projet passent par le moteur de reprise, avec la barre et « Annuler » (lots 13i, 13m)
      const cours = source === 'annonce'
        ? telechargerAnnonce(id, meta.taille, meta.mime, setProgression)
        : source === 'evenement'
          ? telechargerFichierEvenement(id, rang, meta.taille, meta.mime, setProgression)
          : source === 'projet'
            ? telechargerFichierProjet(id, rang, meta.taille, meta.mime, setProgression)
            : source === SOURCE_COPIE_ETUDIANT
              ? telechargerCopieEtudiant(id, etudiant, meta.taille, meta.mime, setProgression)
              : source === SOURCE_RENDU
                ? telechargerRendu(id, jalon, rendu, meta.taille, meta.mime, setProgression)
                : source === SOURCE_REMISE
                  ? telechargerRemise(id, rang, meta.taille, meta.mime, setProgression)
                  : lancerLien(source, id, meta.mime, meta.taille);
      annulation.current = cours.annuler;
      coupure.current = cours.interrompre;
      const local = await cours.promesse;
      setFichier(local);
      montrer(local);
    } catch (e) {
      if (e?.message !== 'annulé') setErreur(issueDuTransfert(e));
    } finally {
      annulation.current = null;
      coupure.current = null;
      setProgression(null);
    }
  };

  const sansPoids = source === 'bibliotheque' && !fichier && !poidsConnu(meta.taille);
  const ouvrir = () => {
    if (fichier) montrer(fichier);
    else if (!sansPoids) telecharger();
  };

  // Pièce de projet : sur Wi-Fi (ou « Toujours télécharger »), le téléchargement part une fois ; annulé ou en échec, le bouton reste (lot 13r)
  useEffect(() => {
    if (source !== 'projet' || reseau !== 'auto' || fichier || erreur || tente.current) return;
    tente.current = true;
    telecharger();
  }, [source, reseau, fichier, erreur]); // eslint-disable-line react-hooks/exhaustive-deps

  if (etat === 'chargement') return null;
  if (etat !== 'connecte') return <Redirect href="/connexion" />;

  const retour = (
    <BoutonEntete
      icone={lecture ? X : ArrowLeft}
      libelle={lecture ? t('app.document.fermerLecture') : t('app.commun.retour')}
      onPress={() => (lecture ? setLecture(false) : router.canGoBack() ? router.back() : router.replace('/'))}
    />
  );

  if (lecture && fichier) {
    return (
      <Ecran titre={meta.titre} retour={retour} espaces={false}>
        <Lecteur fichier={fichier} mime={meta.mime} lecture={mode} surErreur={() => { setLecture(false); setErreur('ouverture'); }} />
      </Ecran>
    );
  }

  const enCours = progression !== null;
  const libelle = fichier
    ? (mode === 'externe' ? t('app.document.ouvrirAvec') : t('app.document.lire'))
    : sansPoids
      ? t('app.document.confirmer')
      : t(mode === 'externe' ? 'app.document.telechargerOuvrir' : 'app.document.telecharger', { taille: poids });

  return (
    <Ecran titre={t('app.document.titre')} retour={retour} espaces={false}>
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
        <View className="gap-3 px-4 pb-6 pt-4">
          <Text className="font-demi text-lg leading-6 text-lettre">{meta.titre}</Text>
          {poids ? (
            <View className="flex-row items-center justify-between gap-3 border-b border-filet py-2">
              <Text className="font-texte text-sm text-lettre-attenuee">{t('app.document.taille')}</Text>
              <Text className="font-moyen text-sm text-lettre">{poids}</Text>
            </View>
          ) : null}
          {erreur || localRefuse ? <Message>{t(erreur === 'coupure' ? 'app.document.coupure' : 'app.document.erreur')}</Message> : null}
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
          ) : localRefuse ? null : (
            <Appui
              onPress={ouvrir}
              disabled={sansPoids}
              accessibilityRole="button"
              accessibilityState={{ disabled: sansPoids, busy: sansPoids && !lienLu }}
              className={`min-h-12 flex-row items-center justify-center gap-2 rounded-petit px-4 ${sansPoids ? 'bg-filet' : 'bg-accent'}`}
            >
              <Icone de={fichier ? BookOpen : Download} taille={20} couleur={sansPoids ? couleurs.lettre : couleurs.surAccent} />
              <Text className={`font-demi text-base ${sansPoids ? 'text-lettre' : 'text-sur-accent'}`}>{libelle}</Text>
            </Appui>
          )}
          {sansPoids && lienLu && !erreur ? <Text className="font-texte text-sm leading-5 text-lettre" accessibilityLiveRegion="polite">{t('app.document.sansPoids')}</Text> : null}
          {fichier && !enCours && mode !== 'externe' ? (
            <Appui onPress={() => ouvrirAvec(fichier, meta.mime).catch(() => setErreur('ouverture'))} accessibilityRole="button" className="min-h-12 items-center justify-center">
              <Text className="font-demi text-sm text-accent">{t('app.document.ouvrirAvec')}</Text>
            </Appui>
          ) : null}
          <Text className="text-center font-texte text-sm leading-5 text-lettre-attenuee">
            {fichier ? t('app.document.horsLigne') : mode === 'externe' ? t('app.document.externe') : ''}
          </Text>
        </View>
      </ScrollView>
    </Ecran>
  );
}
