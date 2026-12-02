// MUTANT RELAY rendering: chain tiles with mutation badges, the HUD,
// and the cover / play / end screens. Reads state, never changes it.
import { ROUND_SECONDS, TARGET_SCORE, WORDS_TO_PLAY } from './rules.js';

function el(id) { return document.getElementById(id); }

// One word tile: relay letter in teal, mutated-away last letter
// struck through in coral, points (and echo tag) underneath.
function wordTile(entry, isStart) {
  const tile = document.createElement('div');
  tile.className = 'tile' + (isStart ? ' start' : '');
  const letters = document.createElement('div');
  letters.className = 'letters';
  [...entry.word].forEach((ch, i) => {
    const span = document.createElement('span');
    span.textContent = ch;
    if (i === 0 && !isStart) span.className = 'relay';
    if (i === entry.word.length - 1 && entry.mutatedTo) {
      span.className = 'mutated-from';
    }
    letters.appendChild(span);
  });
  tile.appendChild(letters);
  const points = document.createElement('div');
  points.className = 'points';
  if (isStart) {
    points.textContent = 'start word';
  } else {
    points.textContent = '+' + entry.points + ' pts';
    if (entry.echo) {
      const echo = document.createElement('span');
      echo.className = 'echo';
      echo.textContent = ' echo +4';
      points.appendChild(echo);
    }
  }
  tile.appendChild(points);
  return tile;
}

// The full chain: start word, then each played word with the badge
// showing how its last letter mutated into the next relay letter.
export function renderChain(container, state) {
  container.textContent = '';
  container.appendChild(wordTile(
    { word: state.startWord, mutatedTo: null }, true));
  for (const entry of state.chain) {
    const arrow = document.createElement('div');
    arrow.className = 'chain-arrow';
    arrow.textContent = '\u2192';
    container.appendChild(arrow);
    container.appendChild(wordTile(entry, false));
    if (entry.mutatedTo) {
      const badge = document.createElement('div');
      badge.className = 'mutation-badge';
      badge.textContent = entry.word[entry.word.length - 1] +
        ' \u2192 ' + entry.mutatedTo;
      container.appendChild(badge);
    }
  }
}

export function renderHud(state) {
  el('hud-score').innerHTML =
    'Score <strong>' + state.score + ' / ' + TARGET_SCORE + '</strong>';
  el('hud-words').innerHTML =
    'Words <strong>' + state.chain.length + ' / ' + WORDS_TO_PLAY + '</strong>';
  el('hud-time').innerHTML =
    'Time <strong>' + Math.max(0, Math.ceil(state.secondsLeft)) + 's</strong>';
  const bar = el('timer-bar');
  const fraction = Math.max(0, state.secondsLeft / ROUND_SECONDS);
  bar.style.width = (fraction * 100).toFixed(1) + '%';
  bar.classList.toggle('low', state.secondsLeft <= 15);
}

export function renderPlay(state) {
  renderChain(el('chain'), state);
  el('relay-letter').textContent = state.requiredLetter;
  el('relay-note').textContent = state.relayNote;
  const input = el('word-input');
  input.placeholder = state.requiredLetter + '\u2026';
  const feedback = el('feedback');
  feedback.textContent = state.feedback;
  feedback.className = state.feedbackKind || '';
  renderHud(state);
}

export function renderEnd(state, result) {
  el('end-title').textContent = result.won ? 'You win!' : 'Round over';
  const played = state.chain.length;
  el('end-summary').textContent = result.won
    ? 'Final score ' + state.score + ' / ' + TARGET_SCORE +
      ' with all ' + WORDS_TO_PLAY + ' words played.'
    : 'Final score ' + state.score + ' / ' + TARGET_SCORE + ' with ' +
      played + ' of ' + WORDS_TO_PLAY + ' words played. Target missed.';
  renderChain(el('end-chain'), state);
  let best = null;
  for (const entry of state.chain) {
    if (!best || entry.points > best.points) best = entry;
  }
  el('end-best').textContent = best
    ? 'Best word: ' + best.word + ' (+' + best.points + ')' +
      (best.echo ? ' with echo bonus' : '')
    : 'No words played this round.';
  renderHud(state);
}

export function showScreen(name) {
  for (const screen of ['cover', 'play', 'end']) {
    el('screen-' + screen).hidden = screen !== name;
  }
}
