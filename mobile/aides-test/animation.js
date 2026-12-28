// Rôle : double du moteur d'animation, pour un test qui affiche une coche ou une barre d'envoi sans passer par `doublerEcrans` : la vraie bibliothèque ne se charge pas hors d'un téléphone. Mouvement réduit, état final tout de suite.
const { useRef, useState } = require('react');
const { View } = require('react-native');

const rendre = (valeur) => valeur;
const partagee = (depart) => {
  let valeur = depart;
  return { get: () => valeur, set: (suivante) => { valeur = suivante; } };
};

module.exports = {
  __esModule: true,
  default: { View, createAnimatedComponent: rendre },
  useReducedMotion: () => true,
  useSharedValue: (depart) => useState(() => partagee(depart))[0],
  useAnimatedStyle: (style) => style(),
  useAnimatedRef: () => useRef(null),
  withTiming: rendre,
  withSpring: rendre,
  withSequence: rendre,
  withDelay: (_attente, suite) => suite,
  Easing: { bezier: () => 0, in: () => 0, out: () => 0, cubic: 0 },
};
