// MUTANT RELAY rules: the mutating relay letter, scoring and word
// validation. Pure functions only; main.js owns the game state.
import { WORD_SET, wordsStartingWith } from './words.js';

export const WORDS_TO_PLAY = 8;
export const TARGET_SCORE = 60;
export const ROUND_SECONDS = 90;
export const INVALID_TIME_PENALTY = 5;
export const HINT_COST = 3;
export const ECHO_BONUS = 4;

// Start words end in a common letter, so the first relay is friendly.
export const START_WORDS = [
  'PLANT', 'RIVER', 'GARDEN', 'SILVER', 'PLANET',
  'CANDLE', 'BRIDGE', 'FOREST', 'HARBOR', 'MEADOW',
];

// Letters a relay may mutate into: every one starts many dictionary
// words, so a mutation is a twist, never a dead end.
export const MUTATION_LETTERS = 'ABCDEFGHLMNPRSTW'.split('');

// Letter values: common letters 1, rarer letters worth more.
const LETTER_VALUES = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8,
  K: 5, L: 1, M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1,
  U: 1, V: 4, W: 4, X: 8, Y: 4, Z: 10,
};

export function letterValue(letter) {
  return LETTER_VALUES[letter] || 1;
}

// Small seeded generator so screenshot states and replays are stable.
export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function nextRandom() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// The twist: a word's last letter mutates into a different letter,
// and the next word must start with the mutated letter instead.
export function mutateLetter(lastLetter, rng) {
  const choices = MUTATION_LETTERS.filter((l) => l !== lastLetter);
  return choices[Math.floor(rng() * choices.length)];
}

// Points for an accepted word: letter values, plus the echo bonus
// when the relay letter it started with appears again inside it.
export function scoreWord(word, relayLetter) {
  let points = 0;
  for (const ch of word) points += letterValue(ch);
  const echo = word.slice(1).includes(relayLetter);
  if (echo) points += ECHO_BONUS;
  return { points, echo };
}

// Validate a typed word. Every rejection says exactly why.
export function validateWord(raw, requiredLetter, usedWords) {
  const word = String(raw || '').trim().toUpperCase();
  if (!word) return { ok: false, word, reason: 'Type a word first.' };
  if (!/^[A-Z]+$/.test(word)) {
    return { ok: false, word, reason: 'Letters only, please.' };
  }
  if (word.length < 3 || word.length > 7) {
    return {
      ok: false, word,
      reason: word + ' is ' + word.length + ' letters; play 3 to 7 letters.',
    };
  }
  if (word[0] !== requiredLetter) {
    return {
      ok: false, word,
      reason: 'Wrong start: the relay letter is ' + requiredLetter +
        ', so your word must start with ' + requiredLetter + '.',
    };
  }
  if (usedWords.has(word)) {
    return { ok: false, word, reason: word + ' was already used in this chain.' };
  }
  if (!WORD_SET.has(word)) {
    return { ok: false, word, reason: word + ' is not in the word list.' };
  }
  return { ok: true, word, reason: '' };
}

// A hint: one unused dictionary word for the relay letter, preferring
// a mid-length word so it helps without handing over the best play.
export function findHint(requiredLetter, usedWords, rng) {
  const options = wordsStartingWith(requiredLetter)
    .filter((w) => !usedWords.has(w) && w.length >= 4 && w.length <= 6);
  if (!options.length) return null;
  return options[Math.floor(rng() * options.length)];
}

// Did the finished round win? All words played and target reached.
export function roundResult(score, wordsPlayed) {
  const complete = wordsPlayed >= WORDS_TO_PLAY;
  return { complete, won: complete && score >= TARGET_SCORE };
}
