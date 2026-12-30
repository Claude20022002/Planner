// Rôle : fiche d'un projet de filière (lot 13m) et dépôt du rendu d'un jalon (MOB-21, lot A1) : le serveur dit qui peut déposer ; écriture en ligne seulement ; copie du cache effacée après l'envoi, l'abandon ou la fermeture.
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Flag from 'lucide-react-native/icons/flag';
import Paperclip from 'lucide-react-native/icons/paperclip';
import { toLocalISODate } from '../../../../shared/session.js';
import Ecran, { Message } from '../../board/Ecran';
import { PiecesJointes } from '../../evenement/AfficheEtPieces';
import { dateLongue, heureCourte } from '../../etudes/format';
import BoutonEnvoi from '../../formulaire/BoutonEnvoi';
import ChampTexte from '../../formulaire/ChampTexte';
import { chargerProjet } from '../../projets/api';
import {
  ChoixRefuse, DELAI_ARRET_MS, avisFichier, choisirDocument, choisirPhotoRendu, cleErreur, deposerFichier, deposerLien,
  effacerCopie, horsReseau, lireMonRendu, lireTypesJalons, poidsLisible, prendrePhotoRendu,
} from '../../projets/depot';
import { copieFichierProjet, routeApercuProjet } from '../../projets/fichiers';
import { libelleRattachement } from '../../projets/lire';
import { PhotoTropLourde } from '../../stage/photo';
import Appui from '../../ui/Appui';
import BoutonEntete from '../../ui/BoutonEntete';
import ErreurAction from '../../ui/ErreurAction';
import EtatLecture, { classerLecture } from '../../ui/EtatLecture';
import Icone from '../../ui/Icone';
import EnvoiReussi from '../../ui/EnvoiReussi';
import ProgressionEnvoi from '../../ui/ProgressionEnvoi';

function Bloc({ icone, titre, children }) {
  return (
    <View className="gap-2 rounded-petit bg-cellule p-4">
      <View className="flex-row items-center gap-2">
        {icone ? <Icone de={icone} taille={20} /> : null}
        <Text className="font-demi text-sm text-lettre-attenuee" accessibilityRole="header">{titre}</Text>
      </View>
      {children}
    </View>
  );
}

function Choix({ libelle, onPress, disabled }) {
  return (
    <Appui onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={libelle} className="min-h-12 items-center justify-center rounded-petit border border-bord px-4">
      <Text className="font-demi text-base text-lettre">{libelle}</Text>
    </Appui>
  );
}

/** Un jalon : date, titre, consigne, rendu déjà déposé, et le dépôt si le serveur l'autorise. */
function Jalon({ jalon, passe, livrable, coupe }) {
  const { t, i18n } = useTranslation();
  const date = dateLongue(jalon.date, i18n.language);
  const [fichier, setFichier] = useState(null);
  const [lien, setLien] = useState('');
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [suivi, setSuivi] = useState(null);
  const [arretable, setArretable] = useState(false);
  const [recu, setRecu] = useState(''); // seulement après la réponse du serveur
  const copie = useRef(null);
  const controleur = useRef(null);
  const courant = livrable?.rendu;
  const etiquette = courant ? t('app.projets.remplacer') : t('app.projets.deposer');
  const unites = { ko: t('app.projets.kilo'), mo: t('app.projets.mega') };
  const type = livrable?.type;

  useEffect(() => () => {
    if (copie.current) effacerCopie(copie.current);
  }, []);

  const garder = (nouveau) => {
    if (copie.current && copie.current !== nouveau?.uri) effacerCopie(copie.current);
    copie.current = nouveau?.uri ?? null;
    setFichier(nouveau);
    setRecu('');
    const avis = nouveau ? avisFichier(nouveau, type) : null;
    setErreur(avis ? t(`app.projets.erreurs.${avis}`) : '');
  };

  const choisir = async (source) => {
    if (envoi || coupe) return;
    setRecu(''); // jamais la coche d'avant à côté d'une erreur
    try {
      const choisi = await source();
      if (choisi) garder(choisi);
    } catch (e) {
      setErreur(t(`app.projets.erreurs.${e instanceof ChoixRefuse ? e.cle : e instanceof PhotoTropLourde ? 'tropLourd' : 'echec'}`));
    }
  };

  const envoyer = async () => {
    if (envoi || !livrable?.peut_rendre) return;
    if (coupe) {
      setErreur(t('app.projets.horsLigneDepot'));
      return;
    }
    setErreur('');
    setRecu('');
    setEnvoi(true);
    setSuivi(null);
    setArretable(false);
    const celui = new AbortController();
    controleur.current = celui;
    const minuterie = setTimeout(() => setArretable(true), DELAI_ARRET_MS);
    try {
      const relu = await lireMonRendu(livrable.idProjet, jalon.id);
      const etag = relu?.rendu ? relu.etag : null;
      const options = { etag, signal: celui.signal, surProgression: setSuivi };
      if (type === 'lien') await deposerLien(livrable.idProjet, jalon.id, lien, options);
      else await deposerFichier(livrable.idProjet, jalon.id, fichier, options);
      if (copie.current) effacerCopie(copie.current);
      copie.current = null;
      setFichier(null);
      setLien('');
      setRecu(t('app.projets.arrive'));
      clearTimeout(minuterie); // arrivé : plus rien à arrêter pendant la relecture
      setArretable(false);
      // Le rendu est déposé : une relecture en échec ne doit pas dire le contraire
      await Promise.resolve(livrable.recharger()).catch(() => {});
    } catch (e) {
      if (e?.code === 'ARRET' || celui.signal.aborted) {
        if (copie.current) effacerCopie(copie.current);
        copie.current = null;
        setFichier(null);
        setLien('');
        setErreur(t('app.projets.erreurs.arrete'));
      } else setErreur(t(`app.projets.erreurs.${cleErreur(e)}`));
    } finally {
      clearTimeout(minuterie);
      if (controleur.current === celui) controleur.current = null;
      setSuivi(null);
      setArretable(false);
      setEnvoi(false);
    }
  };

  const arreter = () => controleur.current?.abort();

  const pret = type === 'lien' ? Boolean(lien.trim()) : Boolean(fichier) && !avisFichier(fichier, type);
  const raison = coupe ? t('app.projets.horsLigneDepot') : '';

  return (
    <View className="gap-2 py-2">
      <View accessible accessibilityLabel={[date, jalon.titre, jalon.consigne, passe ? t('app.projets.jalonPasse') : ''].filter(Boolean).join('. ')} className="gap-1">
        <Text className={passe ? 'font-texte text-sm text-lettre-attenuee' : 'font-demi text-sm text-accent'}>{date}</Text>
        <Text className={passe ? 'font-texte text-base text-lettre-attenuee' : 'font-demi text-base text-lettre'}>{jalon.titre}</Text>
        {jalon.consigne ? <Text className="font-texte text-sm text-lettre-attenuee">{jalon.consigne}</Text> : null}
      </View>
      {courant?.confirme_le || courant?.remis_le ? (
        <Text className="font-texte text-sm text-lettre">{t('app.projets.deposeLe', { date: dateLongue(String(courant.confirme_le || courant.remis_le).slice(0, 10), i18n.language) })}</Text>
      ) : null}
      {livrable?.peut_rendre ? (
        <View className="gap-2">
          {type === 'lien' ? (
            <ChampTexte libelle={t('app.projets.adresse')} aide={t('app.projets.adresseAide')} value={lien} onChangeText={setLien} autoCapitalize="none" keyboardType="url" />
          ) : (
            <>
              <Text className="font-texte text-sm text-lettre-attenuee">{t(type === 'presentation' ? 'app.projets.formatsPresentation' : 'app.projets.formatsFichier')}</Text>
              <Choix libelle={t('app.projets.choisirFichier')} onPress={() => choisir(() => choisirDocument(type))} disabled={envoi || coupe} />
              {type === 'fichier' ? (
                <>
                  <Choix libelle={t('app.projets.prendrePhoto')} onPress={() => choisir(prendrePhotoRendu)} disabled={envoi || coupe} />
                  <Choix libelle={t('app.projets.choisirPhoto')} onPress={() => choisir(choisirPhotoRendu)} disabled={envoi || coupe} />
                </>
              ) : null}
              {fichier ? <Text className="font-texte text-sm text-lettre">{t('app.projets.poidsAvant', { poids: poidsLisible(fichier.octets, unites) })}</Text> : null}
            </>
          )}
          {erreur ? <ErreurAction>{erreur}</ErreurAction> : null}
          {type === 'lien' ? <EnvoiReussi>{recu}</EnvoiReussi> : <ProgressionEnvoi pourcent={suivi?.pourcent ?? null} onArreter={arretable ? arreter : undefined} recu={recu} />}
          {arretable && suivi?.pourcent == null ? (
            <View className="gap-2">
              <ActivityIndicator />
              <Text className="font-texte text-sm text-lettre">{t('app.projets.envoiPoids', { poids: poidsLisible(suivi?.octets ?? fichier?.octets ?? 0, unites) })}</Text>
              <Choix libelle={t('app.projets.arreter')} onPress={arreter} />
            </View>
          ) : null}
          <BoutonEnvoi titre={etiquette} onPress={envoyer} envoi={envoi} raison={raison || (!pret && !coupe ? (type === 'lien' ? t('app.projets.adresseAide') : t('app.projets.choisirFichier')) : '')} />
        </View>
      ) : erreur ? <ErreurAction>{erreur}</ErreurAction> : null}
    </View>
  );
}

const RIEN = { id: null, projet: undefined, garde: null, cause: null };

export default function Projet() {
  const { id } = useLocalSearchParams();
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const margeBas = useSafeAreaInsets().bottom;
  const [lecture, setLecture] = useState(RIEN);
  const [essai, setEssai] = useState(0);
  const [livrables, setLivrables] = useState({});
  const [coupe, setCoupe] = useState(false);
  const { projet, garde, cause } = lecture.id === id ? lecture : RIEN;

  useEffect(() => {
    let actif = true;
    horsReseau().then((coupeLu) => actif && setCoupe(coupeLu));
    chargerProjet(id)
      .then((lu) => actif && setLecture({ id, projet: lu.projet, garde: lu.garde, cause: null }))
      .catch((erreur) => actif && setLecture({ id, projet: undefined, garde: null, cause: classerLecture(erreur) }));
    return () => {
      actif = false;
    };
  }, [id, essai]);

  useEffect(() => {
    if (!projet?.jalons?.length || garde) return undefined;
    let actif = true;
    (async () => {
      const types = await lireTypesJalons(projet.id);
      const lus = {};
      for (const jalon of types) {
        try {
          const rendu = await lireMonRendu(projet.id, jalon.id);
          if (rendu) lus[jalon.id] = { ...rendu, type: jalon.type, idProjet: projet.id };
        } catch {
          // Un jalon illisible n'empêche pas d'afficher la fiche
        }
      }
      if (actif) setLivrables(lus);
    })();
    return () => {
      actif = false;
    };
  }, [projet, garde, essai]);

  const recharger = async (idJalon) => {
    const types = await lireTypesJalons(projet.id);
    const type = types.find((j) => j.id === idJalon)?.type;
    const rendu = await lireMonRendu(projet.id, idJalon);
    if (rendu && type) setLivrables((avant) => ({ ...avant, [idJalon]: { ...rendu, type, idProjet: projet.id, recharger: () => recharger(idJalon) } }));
  };

  const ouvrir = (route) => router.push(route);
  const aujourdhui = toLocalISODate();
  const rattachement = projet ? libelleRattachement(projet.rattachement, t) : '';
  const encadrant = projet?.encadrant ? [projet.encadrant.prenom, projet.encadrant.nom].filter(Boolean).join(' ') : '';

  return (
    <Ecran titre={t('app.projets.fiche')} espaces={false} retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => router.back()} />}>
      {projet === undefined && !cause ? <EtatLecture etat="chargement" libelleChargement={t('app.commun.chargement')} /> : null}
      {cause ? (
        <EtatLecture
          etat={cause === 'horsLigne' ? 'horsLigne' : 'echec'}
          phrase={t(cause === 'horsLigne' ? 'app.projets.horsLigneFiche' : 'app.projets.echecFiche')}
          libelleReessayer={t('app.tableau.reessayer')}
          onReessayer={() => {
            setLecture(RIEN);
            setEssai((n) => n + 1);
          }}
        />
      ) : null}
      {projet === null ? <EtatLecture etat="vide" phrase={t('app.projets.introuvable')} /> : null}
      {projet ? (
        <ScrollView contentContainerStyle={{ paddingBottom: 16 + margeBas }}>
          <View className="gap-4 px-4 pt-4">
            {garde ? <Message discret>{t('app.projets.garde', { heure: heureCourte(garde, i18n.language) })}</Message> : null}
            {rattachement ? <Text className="font-demi text-sm text-accent">{rattachement}</Text> : null}
            <Text className="font-demi text-2xl leading-8 text-lettre" accessibilityRole="header">{projet.titre}</Text>
            {encadrant ? <Text className="font-texte text-base text-lettre">{t('app.projets.encadrant', { nom: encadrant })}</Text> : null}
            {projet.description ? (
              <Bloc titre={t('app.projets.description')}>
                <Text className="font-texte text-base leading-6 text-lettre">{projet.description}</Text>
              </Bloc>
            ) : null}
            {projet.jalons.length ? (
              <Bloc icone={Flag} titre={t('app.projets.jalons')}>
                {projet.jalons.map((jalon) => (
                  <Jalon
                    key={jalon.id}
                    jalon={jalon}
                    passe={jalon.date < aujourdhui}
                    coupe={coupe || Boolean(garde)}
                    livrable={livrables[jalon.id] ? { ...livrables[jalon.id], recharger: () => recharger(jalon.id) } : null}
                  />
                ))}
              </Bloc>
            ) : null}
            {projet.pieces.length ? (
              <Bloc icone={Paperclip} titre={t('app.projets.pieces')}>
                <PiecesJointes
                  pieces={projet.pieces}
                  aide={t('app.projets.pieceAide')}
                  ouvrir={ouvrir}
                  copie={(piece) => copieFichierProjet(projet.id, piece.rang, piece.taille, piece.type)}
                  route={(piece) => routeApercuProjet(projet.id, piece)}
                />
              </Bloc>
            ) : null}
          </View>
        </ScrollView>
      ) : null}
    </Ecran>
  );
}
