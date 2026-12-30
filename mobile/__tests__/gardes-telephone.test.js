// Rôle : l'adresse LinkedIn se juge sur son domaine, et la page cachée des vignettes PDF reste sur elle-même.
import React from 'react';
import { act, create } from 'react-test-renderer';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('expo-document-picker', () => ({ getDocumentAsync: jest.fn() }));
jest.mock('expo-sharing', () => ({ shareAsync: jest.fn() }));
jest.mock('expo-file-system', () => ({ Directory: class {}, File: class {}, Paths: {} }));
jest.mock('react-native-webview', () => ({ WebView: () => null }));
jest.mock('../src/documents/pdfjs', () => ({ chargerPdfJs: async () => ({ bibliotheque: '', travailleur: '' }) }));
jest.mock('../src/apercu/pageVignettePdf', () => ({ pageVignettePdf: () => '<html></html>' }));

global.IS_REACT_ACT_ENVIRONMENT = true;
const { validerLinkedin } = require('../src/compte/carriere');
const MoteurPdfVignette = require('../src/apercu/MoteurPdfVignette').default;
const { WebView } = require('react-native-webview');

test.each(['https://www.linkedin.com/in/exemple', ' https://linkedin.com/in/exemple ', 'https://ma.linkedin.com/in/exemple?x=1', 'HTTPS://WWW.LinkedIn.com/in/exemple'])('acceptée : %s', (adresse) => {
  expect(validerLinkedin(adresse)).toBe(adresse.trim());
});
test.each(['http://www.linkedin.com/in/a', 'https://exemple.org/linkedin.com/in/a', 'https://linkedin.com.exemple.org/in/a', 'https://fauxlinkedin.com/in/a', 'https://linkedin.com@exemple.org/', 'https://exemple.org/?u=https://linkedin.com/', '', null])('refusée : %s', (adresse) => {
  expect(validerLinkedin(adresse)).toBeNull();
});

test('vignette PDF : ni navigation, ni message venu d’ailleurs', async () => {
  const onPret = jest.fn();
  let arbre;
  await act(async () => { arbre = create(<MoteurPdfVignette fichier={{ base64: async () => '' }} onPret={onPret} onErreur={jest.fn()} />); });
  const { props } = arbre.root.findByType(WebView);
  expect(props.originWhitelist).toEqual(['about:blank']);
  expect(['about:blank', 'https://exemple.org/', 'file:///cache/a'].map((url) => props.onShouldStartLoadWithRequest({ url }))).toEqual([true, false, false]);
  const dire = (url) => act(async () => { await props.onMessage({ nativeEvent: { url, data: '{"image":"abc"}' } }); });
  await dire('https://exemple.org/');
  expect(onPret).not.toHaveBeenCalled();
  await dire('about:blank');
  expect(onPret).toHaveBeenCalledWith('abc');
});
