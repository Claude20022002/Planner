// Rôle : onglet Annonces d'une classe (MOB-23, lot 1) : liste, lectures, écriture, plafond des courriels.
import { useState } from 'react';
import { Switch, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { ecrireAnnonceClasse, joindrePieceAnnonce, phrasePlafond } from './annonces';
import { choisirPieceAnnonce } from './choix';
import ChampTexte from '../formulaire/ChampTexte';
import BoutonEnvoi from '../formulaire/BoutonEnvoi';
import EtatLecture from '../ui/EtatLecture';
import Groupe from '../ui/Groupe';
import Appui from '../ui/Appui';
import { annoncer } from '../ui/annoncer';
import { phraseRefus } from '../refus/phrase';

export default function PartieAnnoncesClasse({ idGroupe, annonces, lecture, resteCourriels, onReessayer, onEnvoyee }) {
  const { t, i18n } = useTranslation();
  const [ouvert, setOuvert] = useState(false);
  const [titre, setTitre] = useState('');
  const [corps, setCorps] = useState('');
  const [courriel, setCourriel] = useState(false);
  const [piece, setPiece] = useState(null);
  const [envoi, setEnvoi] = useState(false);
  const [refus, setRefus] = useState('');

  const envoyer = async () => {
    setEnvoi(true);
    setRefus('');
    try {
      const creee = await ecrireAnnonceClasse({ idGroupe, titre: titre.trim(), corps: corps.trim(), envoyerEmail: courriel });
      if (piece && creee?.id) {
        await joindrePieceAnnonce({ id: creee.id, uri: piece.uri, nom: piece.nom, type: piece.type, octets: piece.octets });
      }
      setTitre('');
      setCorps('');
      setCourriel(false);
      setPiece(null);
      setOuvert(false);
      annoncer(t('app.classes.annonceEnvoyee'));
      onEnvoyee?.();
    } catch (erreur) {
      setRefus(erreur?.code === 'ANNONCES_EMAIL_QUOTA' || erreur?.statut === 429 ? phrasePlafond(i18n.language) : phraseRefus(t, erreur, 'app.classes.echec'));
    } finally {
      setEnvoi(false);
    }
  };

  if (lecture) return <EtatLecture etat={lecture} phrase={t('app.classes.echec')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={onReessayer} />;

  return (
    <View className="gap-3 pb-6">
      {resteCourriels != null && resteCourriels < 5 ? (
        <Text className="px-4 font-texte text-sm text-lettre">{t('app.classes.resteCourriels', { count: resteCourriels })}</Text>
      ) : null}
      {!ouvert ? (
        <Appui onPress={() => setOuvert(true)} accessibilityRole="button" accessibilityLabel={t('app.classes.ecrire')} className="mx-4 min-h-12 items-center justify-center rounded-petit bg-accent px-4">
          <Text className="font-demi text-base text-sur-accent">{t('app.classes.ecrire')}</Text>
        </Appui>
      ) : (
        <View className="gap-3 px-4">
          <ChampTexte libelle={t('app.classes.titreAnnonce')} value={titre} onChangeText={setTitre} />
          <ChampTexte libelle={t('app.classes.texteAnnonce')} value={corps} onChangeText={setCorps} multiline />
          <View className="min-h-12 flex-row items-center justify-between">
            <Text className="font-texte text-base text-lettre">{t('app.classes.courriel')}</Text>
            <Switch value={courriel} onValueChange={setCourriel} accessibilityLabel={t('app.classes.courriel')} />
          </View>
          <Appui onPress={async () => setPiece(await choisirPieceAnnonce())} accessibilityRole="button" accessibilityLabel={t('app.classes.piece')} className="min-h-12 justify-center">
            <Text className="font-texte text-base text-lettre">{piece?.nom || t('app.classes.piece')}</Text>
          </Appui>
          {refus ? <Text className="font-texte text-sm text-lettre">{refus}</Text> : null}
          <BoutonEnvoi titre={t('app.classes.envoyer')} onPress={envoyer} envoi={envoi} raison={!titre.trim() || !corps.trim() ? t('app.classes.texteAnnonce') : ''} />
        </View>
      )}
      {!(annonces ?? []).length && !ouvert ? <EtatLecture etat="vide" phrase={t('app.classes.aucuneAnnonce')} /> : null}
      <Groupe>
        {(annonces ?? []).map((a) => (
          <View key={a.id} className="gap-1 px-4 py-3">
            <Text className="font-demi text-base text-lettre">{a.titre}</Text>
            <Text className="font-texte text-sm text-lettre-attenuee">{t('app.classes.lectures', { lus: a.lus ?? 0, total: a.destinataires ?? 0 })}</Text>
          </View>
        ))}
      </Groupe>
    </View>
  );
}
