// Deterministic screenshot states (?shot=cover|play|mid|end).
// Each preset is a real chain of dictionary words; main.js plays it
// through the same scoring and mutation display as a live round,
// with the mutation letters fixed so the renders never change.
// Chain: PLANT, then TIGER (R mutates to S), SASSY (Y to B, echo),
// BRIDGE (E to C), CLOUD (D to M), MEADOW (W to P), PAPER (R to L,
// echo), LANTERN (N to F), FOREST. Total 77 points, target 60.
export const SHOT_CHAIN = [
  { word: 'TIGER', mutatedTo: 'S' },
  { word: 'SASSY', mutatedTo: 'B' },
  { word: 'BRIDGE', mutatedTo: 'C' },
  { word: 'CLOUD', mutatedTo: 'M' },
  { word: 'MEADOW', mutatedTo: 'P' },
  { word: 'PAPER', mutatedTo: 'L' },
  { word: 'LANTERN', mutatedTo: 'F' },
  { word: 'FOREST', mutatedTo: null },
];

export const SHOT_STATES = {
  // Cover / how to play, before the round starts.
  cover: { screen: 'cover', wordsPlayed: 0, secondsLeft: 90, typed: '' },
  // Early round: two words in, next must start with B.
  play: {
    screen: 'play', wordsPlayed: 2, secondsLeft: 74, typed: 'BRID',
    feedback: 'SASSY +12 — echo bonus! Y mutated to B.',
    feedbackKind: 'good',
  },
  // Later round: five words in, next must start with P.
  mid: {
    screen: 'play', wordsPlayed: 5, secondsLeft: 41, typed: 'PAP',
    feedback: 'MEADOW +12 — W mutated to P. 3 words to go!',
    feedbackKind: 'good',
  },
  // Finished round: all 8 words, 77 points, a win.
  end: { screen: 'end', wordsPlayed: 8, secondsLeft: 18, typed: '' },
};

export function shotStateFromQuery(search) {
  const params = new URLSearchParams(search);
  const name = params.get('shot');
  if (!name || !SHOT_STATES[name]) return null;
  const seed = Number(params.get('seed')) || 1;
  return { name, seed, preset: SHOT_STATES[name] };
}
