// MUTANT RELAY main: round flow, typing, timer and hints.
// Rules live in rules.js, the dictionary in words.js, drawing in
// render.js, deterministic screenshot states in shots.js.
import {
  HINT_COST, INVALID_TIME_PENALTY, ROUND_SECONDS, START_WORDS,
  TARGET_SCORE, WORDS_TO_PLAY, findHint, makeRng, mutateLetter,
  roundResult, scoreWord, validateWord,
} from './rules.js';
import { renderEnd, renderHud, renderPlay, showScreen } from './render.js';
import { SHOT_CHAIN, shotStateFromQuery } from './shots.js';

const state = {
  screen: 'cover',
  startWord: 'PLANT',
  chain: [],           // { word, points, echo, mutatedTo }
  used: new Set(),
  requiredLetter: 'T',
  relayNote: 'PLANT ends in T',
  score: 0,
  secondsLeft: ROUND_SECONDS,
  feedback: 'Start with the relay letter.',
  feedbackKind: '',
  hintUsedThisTurn: false,
  timerId: null,
  rng: makeRng(Date.now() % 2147483647),
};

function inputEl() { return document.getElementById('word-input'); }

function stopTimer() {
  if (state.timerId !== null) {
    clearInterval(state.timerId);
    state.timerId = null;
  }
}

function startTimer() {
  stopTimer();
  state.timerId = setInterval(() => {
    state.secondsLeft -= 0.25;
    if (state.secondsLeft <= 0) {
      state.secondsLeft = 0;
      finishRound();
      return;
    }
    renderHud(state);
  }, 250);
}

// Begin a fresh round: new start word, empty chain, full timer.
function startRound(seed) {
  state.rng = makeRng(seed);
  state.startWord = START_WORDS[Math.floor(state.rng() * START_WORDS.length)];
  state.chain = [];
  state.used = new Set([state.startWord]);
  state.requiredLetter = state.startWord[state.startWord.length - 1];
  state.relayNote = state.startWord + ' ends in ' + state.requiredLetter;
  state.score = 0;
  state.secondsLeft = ROUND_SECONDS;
  state.feedback = 'First relay letter: ' + state.requiredLetter +
    ' (from ' + state.startWord + '). Play ' + WORDS_TO_PLAY +
    ' words for ' + TARGET_SCORE + ' points!';
  state.feedbackKind = 'good';
  state.hintUsedThisTurn = false;
  state.screen = 'play';
  showScreen('play');
  inputEl().value = '';
  renderPlay(state);
  startTimer();
  inputEl().focus();
}

// Accept a word: score it, mutate its last letter, set the next relay.
function acceptWord(word, forcedMutation) {
  const relay = state.requiredLetter;
  const { points, echo } = scoreWord(word, relay);
  const last = word[word.length - 1];
  const isFinalWord = state.chain.length + 1 >= WORDS_TO_PLAY;
  const mutatedTo = isFinalWord
    ? null
    : (forcedMutation || mutateLetter(last, state.rng));
  state.chain.push({ word, points, echo, mutatedTo });
  state.used.add(word);
  state.score += points;
  state.hintUsedThisTurn = false;
  if (mutatedTo) {
    state.requiredLetter = mutatedTo;
    state.relayNote = last + ' mutated to ' + mutatedTo;
    state.feedback = word + ' +' + points +
      (echo ? ' — echo bonus!' : '') +
      ' ' + last + ' mutated to ' + mutatedTo + '.';
  } else {
    state.feedback = word + ' +' + points + (echo ? ' — echo bonus!' : '');
  }
  state.feedbackKind = 'good';
  return points;
}

function submitWord() {
  if (state.screen !== 'play') return;
  const check = validateWord(inputEl().value, state.requiredLetter, state.used);
  if (!check.ok) {
    state.secondsLeft = Math.max(0, state.secondsLeft - INVALID_TIME_PENALTY);
    state.feedback = check.reason + ' (−' + INVALID_TIME_PENALTY + 's)';
    state.feedbackKind = 'bad';
    renderPlay(state);
    if (state.secondsLeft <= 0) finishRound();
    inputEl().select();
    return;
  }
  acceptWord(check.word, null);
  inputEl().value = '';
  if (state.chain.length >= WORDS_TO_PLAY) {
    finishRound();
    return;
  }
  renderPlay(state);
  inputEl().focus();
}

function useHint() {
  if (state.screen !== 'play') return;
  if (state.hintUsedThisTurn) {
    state.feedback = 'One hint per turn — play a word first.';
    state.feedbackKind = 'bad';
    renderPlay(state);
    return;
  }
  const hint = findHint(state.requiredLetter, state.used, state.rng);
  if (!hint) {
    state.feedback = 'No hint available for ' + state.requiredLetter + '.';
    state.feedbackKind = 'bad';
    renderPlay(state);
    return;
  }
  state.hintUsedThisTurn = true;
  state.score -= HINT_COST;
  state.feedback = 'Hint (−' + HINT_COST + '): try ' + hint + '.';
  state.feedbackKind = '';
  renderPlay(state);
  inputEl().focus();
}

function finishRound() {
  stopTimer();
  state.screen = 'end';
  showScreen('end');
  renderEnd(state, roundResult(state.score, state.chain.length));
}

// Screenshot states: replay the preset chain through acceptWord so
// tiles, badges and score are the real game's, then freeze the timer.
function applyShot(shot) {
  const { preset } = shot;
  state.rng = makeRng(shot.seed);
  state.startWord = 'PLANT';
  state.chain = [];
  state.used = new Set([state.startWord]);
  state.requiredLetter = 'T';
  state.relayNote = 'PLANT ends in T';
  state.score = 0;
  state.secondsLeft = preset.secondsLeft;
  state.hintUsedThisTurn = false;
  for (let i = 0; i < preset.wordsPlayed; i++) {
    acceptWord(SHOT_CHAIN[i].word, SHOT_CHAIN[i].mutatedTo);
  }
  if (preset.feedback) {
    state.feedback = preset.feedback;
    state.feedbackKind = preset.feedbackKind || 'good';
  }
  state.screen = preset.screen;
  showScreen(preset.screen);
  if (preset.screen === 'play') {
    renderPlay(state);
    inputEl().value = preset.typed || '';
  } else if (preset.screen === 'end') {
    renderEnd(state, roundResult(state.score, state.chain.length));
  } else {
    renderHud(state);
  }
}

function boot() {
  document.getElementById('btn-start').addEventListener('click', () => {
    startRound(Date.now() % 2147483647);
  });
  document.getElementById('btn-again').addEventListener('click', () => {
    startRound(Date.now() % 2147483647);
  });
  document.getElementById('btn-play').addEventListener('click', submitWord);
  document.getElementById('btn-hint').addEventListener('click', useHint);
  inputEl().addEventListener('keydown', (event) => {
    if (event.key === 'Enter') submitWord();
  });
  const shot = shotStateFromQuery(window.location.search);
  if (shot) {
    applyShot(shot);
  } else {
    showScreen('cover');
    renderHud(state);
  }
}

boot();
