jest.mock('../src/api/client', () => ({
  planner: jest.fn(),
}));

/**
 * Questions de classe : chemins et corps envoyés à l'API (COU-04).
 */
import { planner } from '../src/api/client';
import { chargerFil, nouvelleReference, poserQuestion, retirerQuestion, signalerQuestion } from '../src/questions/api';
import { referenceValide } from '../src/questions/logique';

describe('api des questions de classe', () => {
  beforeEach(() => planner.mockReset());

  it('lit un fil', async () => {
    planner.mockResolvedValue({ id_question: 7 });
    await chargerFil('12', '34', '7');
    expect(planner).toHaveBeenCalledWith('/questions-classe/classes/12/34/fils/7');
  });

  it('publie une question avec sa référence d’envoi', async () => {
    planner.mockResolvedValue({ id_question: 7 });
    const ref = '3f2504e0-4f89-41d3-9a0c-0305e82c3301';
    await poserQuestion('12', '34', { titre: 'Sujet', texte: 'Question', reference_demande: ref });
    expect(planner).toHaveBeenCalledWith('/questions-classe/classes/12/34/fils', {
      method: 'POST',
      body: { titre: 'Sujet', texte: 'Question', reference_demande: ref },
    });
  });

  it('retire sa question par DELETE sur le fil', async () => {
    planner.mockResolvedValue(undefined);
    await retirerQuestion('12', '34', '7');
    expect(planner).toHaveBeenCalledWith('/questions-classe/classes/12/34/fils/7', { method: 'DELETE' });
  });

  it('signale la question ou la réponse avec un motif', async () => {
    planner.mockResolvedValue({ transmis: true });
    await signalerQuestion('12', '34', '7', { cible: 'reponse', motif: 'comportement' });
    expect(planner).toHaveBeenCalledWith('/questions-classe/classes/12/34/fils/7/signalements', {
      method: 'POST',
      body: { cible: 'reponse', motif: 'comportement' },
    });
  });

  it('encode les identifiants dans le chemin', async () => {
    planner.mockResolvedValue({});
    await chargerFil('1/2', '3 4', '5?x');
    expect(planner).toHaveBeenCalledWith('/questions-classe/classes/1%2F2/3%204/fils/5%3Fx');
  });

  it('nouvelleReference produit un UUID différent à chaque appel', () => {
    const a = nouvelleReference();
    const b = nouvelleReference();
    expect(referenceValide(a)).toBe(true);
    expect(referenceValide(b)).toBe(true);
    expect(a).not.toBe(b);
  });
});
