// Rôle : écran de connexion de l'application en carte sobre (identifiant, mot de passe, puis code de double authentification).
import { useRef, useState } from 'react';
import { Image, Text, View } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ErreurConnexion, useAuth } from '../auth/AuthContext';
import { identifiantPropre } from '../auth/regles';
import { Bouton, Champ, ChampMotDePasse, EcranAcces, Lien, Message } from '../auth/Formulaire';
import { adresseLogo, identiteEcole } from '../ecole';
import LogoPlanner from '../intro/LogoPlanner';
import { couleurs } from '../../../shared/charte/index.js';
import { origine } from '../config';
import { domaineDe } from '../installation';

// Refus de ce qui a été saisi : seuls ces cas effacent le mot de passe ou le code
const REFUS = ['app.connexion.erreurIdentifiants', 'app.connexion.erreurRole', 'app.code.incorrect', 'app.code.expire'];
const refusDeSaisie = (e) => e instanceof ErreurConnexion && REFUS.includes(e.cle);

/**
 * Panneau de connexion : logo de l'école, identifiant, mot de passe ; puis le code si le compte a
 * la double authentification (MOB-11). Les comptes viennent de l'administration. Sans adresse
 * d'école, l'écran de l'adresse d'abord ; l'adresse courante se change ici, déconnecté (MOB-07).
 * Carte sobre (avenant 2, § 15) : l'école en grand en tête, le formulaire dans une carte, puis le
 * domaine de l'école et « Changer d'école » sous la carte, « avec Planner » en bas.
 */
export default function Connexion() {
  const { t } = useTranslation();
  const router = useRouter();
  const { etat, connexion, verifierCode } = useAuth();
  const [identifiant, setIdentifiant] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [defi, setDefi] = useState(null);
  const [code, setCode] = useState('');
  const [erreur, setErreur] = useState('');
  const [manques, setManques] = useState({});
  const [envoi, setEnvoi] = useState(false);
  const champMotDePasse = useRef(null);
  const ecole = identiteEcole();
  const logo = adresseLogo(ecole);

  if (etat === 'connecte') return <Redirect href="/" />;
  if (etat === 'motDePasseAChanger') return <Redirect href="/changer-mot-de-passe" />;
  if (!origine()) return <Redirect href="/installation" />;

  const tenter = async (action) => {
    setErreur('');
    setEnvoi(true);
    try {
      await action();
    } catch (e) {
      if (e instanceof ErreurConnexion && e.cle === 'app.code.expire') setDefi(null);
      setErreur(t(e instanceof ErreurConnexion ? e.cle : 'app.connexion.erreurReseau'));
    } finally {
      setEnvoi(false);
    }
  };

  const valider = () => {
    const propre = identifiantPropre(identifiant);
    const vides = {
      ...(propre ? {} : { identifiant: t('app.connexion.manqueIdentifiant') }),
      ...(motDePasse ? {} : { motDePasse: t('app.connexion.manqueMotDePasse') }),
    };
    setManques(vides);
    if (Object.keys(vides).length) return setErreur('');
    return tenter(async () => {
      try {
        const { defi: nouveau } = await connexion(propre, motDePasse);
        setMotDePasse('');
        if (nouveau) {
          setDefi(nouveau);
          setCode('');
        }
      } catch (e) {
        // Réseau, serveur, trop d'essais : la saisie n'est pas en cause, elle reste (réponse 3 du chef)
        if (refusDeSaisie(e)) setMotDePasse('');
        throw e;
      }
    });
  };

  const validerCode = () => {
    setManques(code.trim() ? {} : { code: t('app.code.manque') });
    if (!code.trim()) return setErreur('');
    return tenter(async () => {
      try {
        await verifierCode(defi, code.trim());
        setCode('');
      } catch (e) {
        if (refusDeSaisie(e)) setCode('');
        throw e;
      }
    });
  };

  // Logo de l'école en tête (cadre blanc, comme sur le site) ; sans logo, son nom ; Planner seul
  // sans école. « avec Planner » en bas : jamais au même rang que l'école.
  const plannerSeul = !logo && ecole.nom === ecole.produit;
  const entete = (
    <View className="items-center gap-4 pt-4">
      {logo ? (
        <View className="self-center rounded-carte px-4 py-3" style={{ backgroundColor: couleurs.blanc }} accessible accessibilityRole="header" accessibilityLabel={ecole.nom}>
          <Image source={{ uri: logo }} style={{ width: 240, height: 88 }} resizeMode="contain" accessibilityIgnoresInvertColors />
        </View>
      ) : (
        <>
          {plannerSeul ? <LogoPlanner largeur={120} /> : null}
          <Text className="text-center font-gras text-3xl text-lettre" accessibilityRole="header">
            {plannerSeul ? ecole.produit : ecole.nom}
          </Text>
        </>
      )}
    </View>
  );
  const titreCarte = (texte) => <Text className="mb-1 font-gras text-lg text-lettre">{texte}</Text>;
  const pied = (
    <View className="flex-1 items-center">
      <Text className="mt-4 text-center font-texte text-sm leading-5 text-lettre-attenuee">{t('app.connexion.aide')}</Text>
      <View className="mt-4 items-center">
        <Text className="font-moyen text-sm text-lettre-attenuee" numberOfLines={1}>{domaineDe(origine())}</Text>
        <Lien titre={t('app.installation.changerEcole')} onPress={() => router.push('/installation')} />
      </View>
      {plannerSeul ? null : (
        <View className="mt-auto flex-row items-center justify-center gap-2 pt-6">
          <LogoPlanner largeur={28} />
          <Text className="font-moyen text-sm text-lettre-attenuee">{t('app.intro.avec', { produit: ecole.produit })}</Text>
        </View>
      )}
    </View>
  );

  if (defi) {
    return (
      <EcranAcces decor="connexion" entete={entete} pied={pied}>
        {titreCarte(t('app.connexion.titre'))}
        <Text className="font-texte text-base leading-6 text-lettre">{t('app.code.aide')}</Text>
        <Champ
          libelle={t('app.code.libelle')}
          aide={t('app.code.secours')}
          erreur={manques.code}
          value={code}
          onChangeText={(v) => { setCode(v); setManques({}); }}
          autoFocus
          autoCapitalize="characters"
          autoComplete="one-time-code"
          textContentType="oneTimeCode"
          maxLength={12}
          returnKeyType="go"
          onSubmitEditing={validerCode}
        />
        <Message texte={erreur} erreur />
        <Bouton titre={t('app.code.valider')} onPress={validerCode} envoi={envoi} />
        <Lien titre={t('app.code.retour')} onPress={() => { setDefi(null); setErreur(''); setManques({}); }} />
      </EcranAcces>
    );
  }

  return (
    <EcranAcces decor="connexion" entete={entete} pied={pied}>
      {titreCarte(t('app.connexion.titre'))}
      <Champ
        libelle={t('app.connexion.identifiant')}
        aide={t('app.connexion.identifiantAide')}
        erreur={manques.identifiant}
        value={identifiant}
        onChangeText={(v) => { setIdentifiant(v); setManques((m) => ({ ...m, identifiant: '' })); }}
        autoCapitalize="none"
        autoComplete="username"
        textContentType="username"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => champMotDePasse.current?.focus()}
      />
      <ChampMotDePasse
        ref={champMotDePasse}
        libelle={t('app.connexion.motDePasse')}
        erreur={manques.motDePasse}
        value={motDePasse}
        onChangeText={(v) => { setMotDePasse(v); setManques((m) => ({ ...m, motDePasse: '' })); }}
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="go"
        onSubmitEditing={valider}
      />
      <Message texte={erreur} erreur />
      <Bouton titre={t('app.connexion.valider')} onPress={valider} envoi={envoi} />
      <Lien titre={t('app.connexion.oublie')} onPress={() => router.push('/mot-de-passe-oublie')} />
    </EcranAcces>
  );
}
