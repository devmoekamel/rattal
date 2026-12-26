// What to tell the reciter about each kind of mistake.
import { t } from './i18n.js';

const letters = {
  consonant_h_ha: ['ه', 'ح'], consonant_ain_hamza: ['ع', 'ء'], consonant_sad_sin: ['ص', 'س'],
  consonant_dad_dal: ['ض', 'د'], consonant_ta_ta: ['ط', 'ت'], consonant_qaf_kaf: ['ق', 'ك'],
  consonant_dhal_zay: ['ذ', 'ز'], consonant_tha_sin: ['ث', 'س'], consonant_zha_dhal: ['ظ', 'ذ'],
  consonant_kha_ha: ['خ', 'ح'], consonant_shin_sin: ['ش', 'س'],
};
const letterChecks = ['short_vowel', 'long_vowel', 'vowel_length', 'missing_shadda', ...Object.keys(letters)];

/** The engine's setting for each choice in Settings. */
export const pronunciation = { words: false, letters: { classes: letterChecks }, tajweed: true };

const plain = new Set(['wrong_word', 'omitted_word', 'unheard', 'added_word', 'skipped_passage', 'short_vowel', 'long_vowel',
  'vowel_length', 'missing_shadda', 'consonant_other', 'tafkheem', 'ghunna', 'qalqalah']);

export function describe({ errorClass, madd }) {
  if (letters[errorClass]) return t('twoLetters', { a: letters[errorClass][0], b: letters[errorClass][1] });
  if (errorClass === 'madd_natural') {
    if (!madd) return t('madd');
    const { min, max } = madd.expected;
    return t(min === max ? 'maddExact' : 'maddRange', { held: Math.round(madd.held), min, max });
  }
  return t(plain.has(errorClass) ? errorClass : 'listenAgain');
}

/** How a mistake is drawn: a wrong word, a missed word, an added word, or a pronunciation note. */
export const kindOf = (errorClass) => ({
  wrong_word: 'wrong', omitted_word: 'missed', unheard: 'missed', skipped_passage: 'missed', added_word: 'added',
})[errorClass] ?? 'note';
