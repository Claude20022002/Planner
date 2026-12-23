// Rôle : carte d'un enseignant dans l'onglet À propos (MOB-22, C3) : initiales, champs remplis, actions, séances.
import { useState } from 'react';
import { Linking, Text, View } from 'react-native';
import FileText from 'lucide-react-native/icons/file-text';
import Globe from 'lucide-react-native/icons/globe';
import Link from 'lucide-react-native/icons/link';
import Mail from 'lucide-react-native/icons/mail';
import MapPin from 'lucide-react-native/icons/map-pin';
import { telechargerCvCours } from '../api/ficheCours';
import { useTheme } from '../theme';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';
import { initialesDe } from '../compte/photo';
import { dateLongue } from '../etudes/format';
import { heure } from '../quand';
import { ficheRemplie, lienCourriel, lienHttps, nomDe } from './ficheCours';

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
      className="min-h-12 min-w-12 items-center justify-center gap-1 px-2"
      style={{ opacity: desactive ? 0.45 : 1 }}
    >
      <View className="h-12 w-12 items-center justify-center rounded-pilule bg-fond">
        <Icone de={icone} taille={20} couleur={couleurs.accent} />
      </View>
      <Text className="font-texte text-xs text-lettre">{libelle}</Text>
    </Appui>
  );
}

export default function CarteEnseignant({ enseignant, seances, tx, langue, idCours, horsLigne }) {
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
    <View className="gap-3 rounded-carte bg-cellule px-4 py-4">
      <View className="flex-row items-center gap-3">
        <View className="h-14 w-14 items-center justify-center rounded-pilule bg-fond">
          <Text className="font-gras text-lg text-lettre">{initialesDe(enseignant.prenom, enseignant.nom)}</Text>
        </View>
        <View className="flex-1">
          <Text className="font-demi text-base text-lettre">{nom}</Text>
          {enseignant.presentation ? <Text className="mt-1 font-texte text-sm leading-5 text-lettre">{enseignant.presentation}</Text> : null}
        </View>
      </View>
      {!ficheRemplie(enseignant) ? <Text className="font-texte text-sm text-lettre-attenuee">{tx.sansFiche.replace('{{nom}}', nom)}</Text> : null}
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
      {enseignant.bureau ? (
        <View className="flex-row items-center gap-2">
          <Icone de={MapPin} taille={16} />
          <Text className="flex-1 font-texte text-sm text-lettre">{tx.bureau} · {enseignant.bureau}</Text>
        </View>
      ) : null}
      {enseignant.horaires_reception ? <Text className="font-texte text-sm text-lettre">{tx.horaires} · {enseignant.horaires_reception}</Text> : null}
      <Text className="font-demi text-sm text-lettre">{tx.seances}</Text>
      {(seances ?? []).length ? seances.map((s) => (
        <Text key={s.id} className="font-texte text-sm text-lettre-attenuee">
          {[dateLongue(s.date, langue), heure(s.startLabel, langue), s.room].filter(Boolean).join(', ')}
        </Text>
      )) : <Text className="font-texte text-sm text-lettre-attenuee">{tx.aucuneSeance}</Text>}
    </View>
  );
}
