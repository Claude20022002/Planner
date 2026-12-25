// Rôle : feuille réduite pour les essais. Elle montre son contenu quand elle est ouverte, sans animation.
const React = require('react');
const { View } = require('react-native');

module.exports = function Feuille({ visible = true, children }) {
  if (!visible) return null;
  return React.createElement(View, null, children);
};
