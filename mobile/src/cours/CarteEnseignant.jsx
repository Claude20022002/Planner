// Rôle : fiche complète d'un enseignant (MOB-22, refaite par MOB-24) : photo, nom, « Enseignant » (le titre ne se devine pas), actions, biographie, bureau et heures de réception ; un champ vide ne s'affiche pas.
import { useState } from 'react';
import { Linking, Text, View } from 'react-native';
import FileText from 'lucide-react-native/icons/file-text';
import Globe from 'lucide-react-native/icons/globe';
import Link from 'lucide-react-native/icons/link';
import Mail from 'lucide-react-native/icons/mail';
import { telechargerCvCours } from '../api/ficheCours';
import { useTheme } from '../theme';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';
import { aUneFiche, lienCourriel, lienHttps, nomDe } from './ficheCours';
import Partie from './Partie';
import PhotoEnseignant from './PhotoEnseignant';

function Action({ icone, libelle, onPress, desactive, raison }) {
  const { couleurs } = useTheme();
  return (
    <Appui
      onPress={desactive ? undefined : onPress}
      disabled={desactive}
      accessibilityRole="button"
      accessibilityLabel={libelle}
      accessibilityHint={raison}
      accessibilityState={{ disabled: Boolean(desactive) }}
      exterieur="grow"
      className="min-h-16 min-w-16 items-center justify-center gap-1 rounded-petit bg-cellule px-3 py-3"
      style={{ opacity: desactive ? 0.45 : 1 }}
    >
      <Icone de={icone} taille={20} couleur={couleurs.accent} />
      <Text className="font-demi text-sm text-accent">{libelle}</Text>
    </Appui>
  );
}

function Champ({ libelle, valeur }) {
  return (
    <View accessible accessibilityLabel={`${libelle}, ${valeur}`} className="gap-1 px-4 py-3">
      <Text className="font-texte text-sm text-lettre-attenuee">{libelle}</Text>
      <Text className="font-demi text-base text-lettre">{valeur}</Text>
    </View>
  );
}

export default function CarteEnseignant({ enseignant, tx, idCours, horsLigne }) {
  const nom = nomDe(enseignant);
  const courriel = lienCourriel(enseignant.email_contact);
  const brut = typeof enseignant.email_contact === 'string' ? enseignant.email_contact : '';
  const adresseRefusee = brut && !courriel ? brut : null;
  const linkedin = lienHttps(enseignant.lien_linkedin) ? enseignant.lien_linkedin : null;
  const site = lienHttps(enseignant.lien_site) ? enseignant.lien_site : null;
  const aCv = enseignant.cv === true;
  const [erreurCv, setErreurCv] = useState('');
  const [envoiCv, setEnvoiCv] = useState(false);

  const ouvrirCv = async () => {
    if (horsLigne || envoiCv) return;
    setErreurCv('');
    setEnvoiCv(true);
    try {
      await telechargerCvCours(idCours, enseignant.id_user);
    } catch (e) {
      setErreurCv(e?.statut === 404 ? tx.cvAbsent : tx.cvEchec);
    } finally {
      setEnvoiCv(false);
    }
  };

  return (
    <View>
      <View className="items-center gap-3 px-4 pt-2">
        <PhotoEnseignant enseignant={enseignant} taille={112} fond="bg-cellule" />
        <View className="gap-1">
          <Text className="text-center font-gras text-2xl text-lettre" accessibilityRole="header">{nom}</Text>
          <Text className="text-center font-texte text-base text-lettre-attenuee">{tx.role}</Text>
        </View>
      </View>
      <View className="gap-3 px-4 pt-4">
        {!aUneFiche(enseignant) ? <Text className="text-center font-texte text-sm text-lettre-attenuee">{tx.sansFiche.replace('{{nom}}', nom)}</Text> : null}
        {adresseRefusee ? <Text className="font-texte text-sm text-lettre" selectable>{adresseRefusee}</Text> : null}
        {courriel || linkedin || site || aCv ? (
          <View className="flex-row flex-wrap gap-2">
            {courriel ? <Action icone={Mail} libelle={tx.ecrire} onPress={() => Linking.openURL(courriel).catch(() => {})} /> : null}
            {linkedin ? <Action icone={Link} libelle={tx.linkedin} onPress={() => Linking.openURL(linkedin).catch(() => {})} /> : null}
            {site ? <Action icone={Globe} libelle={tx.site} onPress={() => Linking.openURL(site).catch(() => {})} /> : null}
            {aCv ? <Action icone={FileText} libelle={tx.cv} onPress={ouvrirCv} desactive={horsLigne || envoiCv} raison={horsLigne ? tx.cvHorsLigne : undefined} /> : null}
          </View>
        ) : null}
        {aCv && horsLigne ? <Text className="font-texte text-sm text-lettre-attenuee">{tx.cvHorsLigne}</Text> : null}
        {erreurCv ? <Text className="font-texte text-sm text-lettre">{erreurCv}</Text> : null}
      </View>
      {enseignant.presentation ? (
        <View className="gap-2 px-4 pt-6">
          <Text className="font-demi text-lg text-lettre" accessibilityRole="header">{tx.biographie}</Text>
          <Text className="font-texte text-base text-lettre">{enseignant.presentation}</Text>
        </View>
      ) : null}
      {enseignant.bureau || enseignant.horaires_reception ? (
        <Partie titre={tx.bureauReception}>
          {enseignant.bureau ? <Champ key="bureau" libelle={tx.bureau} valeur={enseignant.bureau} /> : null}
          {enseignant.horaires_reception ? <Champ key="horaires" libelle={tx.horaires} valeur={enseignant.horaires_reception} /> : null}
        </Partie>
      ) : null}
    </View>
  );
}
