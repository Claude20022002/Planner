/**
 * Pour les tests `node --test` de la configuration seulement : une traduction i18next réelle, chargée
 * avec les vrais textes de la page (pluriels compris), en français ou en anglais. Jamais importé par l'écran.
 */
import i18next from 'i18next';
import fr from '../../i18n/ressources/configuration.fr.js';
import en from '../../i18n/ressources/configuration.en.js';
import reglesFr from '../../i18n/ressources/configuration.regles.fr.js';
import reglesEn from '../../i18n/ressources/configuration.regles.en.js';

const RESSOURCES = {
    fr: { translation: { configuration: { ...fr, regles: reglesFr }, ref: { regimes: { initiale: 'Formation initiale' } } } },
    en: { translation: { configuration: { ...en, regles: reglesEn }, ref: { regimes: { initiale: 'Full-time' } } } },
};

/** La fonction `t` dans cette langue. */
export const traduction = async (langue) => {
    const instance = i18next.createInstance();
    await instance.init({ lng: langue, fallbackLng: false, resources: RESSOURCES, interpolation: { escapeValue: false } });
    return instance.t.bind(instance);
};
