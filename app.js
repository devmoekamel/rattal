import { BASMALA, LAST_PAGE, ayahAudio, chapters, keyOf, loadPage, pageOf, rubStart } from './quran.js';
import { engineSaved, listen, prepareEngine } from './recite.js';
import { describe, kindOf, pronunciation } from './mistakes.js';
import { lang, number as digits, setLanguage, t } from './i18n.js';
import { drawWelcome, welcome } from './welcome.js';

const DWELL = 400;        // ms the reciter stays on a word before it shows
const QUIET = 4000;       // ms of silence before the next word peeks out
const QUIET_LEVEL = -50;  // dBFS

const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};
const store = {
  get: (key, fallback) => { try { return localStorage.getItem(`recite.${key}`) ?? fallback; } catch { return fallback; } },
  set: (key, value) => { try { localStorage.setItem(`recite.${key}`, value); } catch { /* storage is off */ } },
};

let page = null;             // the page on screen
let visit = 0;               // changes with every page asked for, so late answers are ignored
const seen = new Map();      // pages opened so far, by number
let start = 0;               // key of the first word recited from memory
let recall = false;          // text hidden

// What the reciter has done, by word key
const said = new Set();
const hinted = new Set();
const marks = new Map();     // word key -> Map(id -> mistake)
let now = 0;                 // the word being said
let take = null;             // the recitation in progress
let lastTake = 0;            // id of the latest recitation, whose wrong words show in red

/** Takes a function, so the message can be written again when the language changes. */
let message = () => t('opening');
const say = (write, bad = false) => {
  message = write;
  const text = write();
  if ($('status').textContent !== text) $('status').textContent = text;
  $('status').classList.toggle('bad', bad);
};
const surahName = (n) => chapters[n - 1][lang === 'ar' ? 'arabic' : 'name'];
const placeOf = ({ surah, ayah }) => ({ surah: surahName(surah), ayah });
const allWords = () => [...seen.values()].sort((a, b) => a.number - b.number).flatMap((p) => p.words);
const wordAt = (key) => allWords().find((w) => w.key === key);
const marksOf = (w) => [...(marks.get(w.key)?.values() ?? [])];

/* ---- Sound: one at a time; pressing the same button again stops it ---- */
const player = new Audio();
let playing = null;
function stopSound() {
  player.pause();
  playing?.button?.classList.remove('playing');
  playing?.words.forEach((w) => w.el?.classList.remove('playing'));
  playing = null;
}
async function play(url, button, words) {
  const again = playing && playing.url === url;
  stopSound();
  if (again) return;
  if (take) await stopTake(); // otherwise the microphone would hear the sheikh
  playing = { url, button, words };
  button?.classList.add('playing');
  words.forEach((w) => w.el?.classList.add('playing'));
  player.src = url;
  player.play().catch((error) => {
    if (error.name === 'AbortError') return;
    stopSound();
    say(() => t('soundFailed'), true);
  });
}
player.onended = stopSound;
const playAyah = ({ surah, ayah }, button) => play(ayahAudio($('reciter').value, surah, ayah), button,
  page.words.filter((w) => w.surah === surah && w.ayah === ayah));
const playWord = (w, button) => (w.audio ? play(w.audio, button, [w]) : playAyah(w, button));

/* ---- The page ---- */
async function openPage(number, { from, direction } = {}) {
  const id = ++visit;
  if (!page) $('page').replaceChildren(el('p', { className: 'message', lang, dir: document.dir, textContent: t('opening') }));
  let next;
  try {
    next = await loadPage(number);
  } catch {
    if (id !== visit) return false;
    const retry = el('button', { textContent: t('retry'), onclick: () => openPage(number, { from }) });
    page = null;
    $('page').replaceChildren(el('div', { className: 'message', lang, dir: document.dir }, t('pageFailed'), retry));
    return false;
  }
  if (id !== visit) return false;
  page = next;
  seen.set(number, page);
  if (from) start = from;
  draw(direction);
  store.set('place', JSON.stringify({ page: number, start }));
  for (const near of [number + 1, number - 1]) if (near >= 1 && near <= LAST_PAGE) loadPage(near).then((p) => seen.set(near, p), () => {});
  return true;
}

function draw(direction) {
  const rows = [];
  let block = null;
  for (const { surah, ayah, pieces } of page.ayahs) {
    if (ayah === 1) {
      rows.push(el('h2', { className: 'title', textContent: `سورة ${chapters[surah - 1].arabic}` }));
      if (surah !== 1 && surah !== 9) rows.push(el('p', { className: 'basmala', textContent: BASMALA }));
      block = null;
    }
    if (!block) rows.push(block = el('div', { className: 'text' }));
    let group = null; // a word and the marks after it stay on one line
    for (const piece of pieces) {
      if (piece.mark) {
        const mark = el('span', { className: 'mark', textContent: piece.mark });
        if (group) group.append(' ', mark);
        else block.append(mark, ' ');
        continue;
      }
      piece.el = el('button', { type: 'button', className: 'word', textContent: piece.text });
      piece.el.dataset.text = piece.text;
      piece.el.onclick = () => openMenu(piece);
      group = el('span', { className: 'group-of-word' }, piece.el);
      block.append(group, ' ');
    }
    block.append(el('span', { className: 'marker', textContent: `\u06DD${ayah.toLocaleString('ar-EG', { useGrouping: false })}` }), ' ');
  }
  $('page').replaceChildren(...rows);
  $('page').classList.remove('arrive-next', 'arrive-prev');
  void $('page').offsetWidth;
  if (direction) $('page').classList.add(`arrive-${direction}`);
  fit();

  namePlace();
  $('prevPage').disabled = page.number === 1;
  $('nextPage').disabled = page.number === LAST_PAGE;
  paint();
}

function namePlace() {
  $('placeName').textContent = surahName(page.words[0].surah);
  $('placeWhere').textContent = t('page', { n: page.number });
}

/** The largest text that shows the whole page without scrolling. */
function fit() {
  const box = $('page');
  const room = box.parentElement;
  const style = getComputedStyle(room);
  const height = room.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
  let low = 8;
  let high = 58;
  while (high - low > 0.25) {
    const size = (low + high) / 2;
    box.style.fontSize = `${size}px`;
    if (box.offsetHeight <= height) low = size;
    else high = size;
  }
  box.style.fontSize = `${low}px`;
}
new ResizeObserver(() => { if (page) fit(); }).observe($('page').parentElement);
document.fonts.ready.then(() => { if (page) fit(); });
document.fonts.onloadingdone = () => { if (page) fit(); };

/** Words between a reported skip and the place the reciter picked up again. */
function skippedKeys() {
  const keys = new Set();
  const words = allWords();
  for (const [key, byId] of marks) {
    if (![...byId.values()].some((m) => m.errorClass === 'skipped_passage')) continue;
    for (const w of words) {
      if (w.key < key) continue;
      if (w.key > key && (said.has(w.key) || w.key >= now)) break;
      keys.add(w.key);
    }
  }
  return keys;
}
const hiddenWord = (w) => recall && w.key >= start && !said.has(w.key) && !hinted.has(w.key);

function paint() {
  if (!page) return;
  const skipped = skippedKeys();
  for (const w of page.words) {
    const kinds = new Set(marksOf(w).map((m) => kindOf(m.errorClass)));
    if (skipped.has(w.key)) kinds.add('missed');
    // A word said wrong shows at once, in red. A missed word stays covered while reciting.
    const justWrong = marksOf(w).some((m) => m.take === lastTake && kindOf(m.errorClass) === 'wrong');
    const hidden = (hiddenWord(w) && !justWrong) || (recall && take && !hinted.has(w.key) && kinds.has('missed'));
    const flags = {
      hidden, start: w.key === start, hint: recall && hinted.has(w.key) && !said.has(w.key),
      now: !!take && now === w.key,
      wrong: kinds.has('wrong'), missed: kinds.has('missed'), added: kinds.has('added'), note: kinds.has('note'),
    };
    for (const [name, on] of Object.entries(flags)) w.el.classList.toggle(name, on);
    w.el.setAttribute('aria-label', hidden ? t('hidden') : w.text);
  }
  offerReview();
  $('help').hidden = !recall;
  $('toggleText').textContent = recall ? t('light') : t('cover');
  $('toggleText').classList.toggle('covered', recall);
}

/* ---- Help when stuck ---- */
/** Lets the first part of a covered word show. */
function peek(w) {
  document.querySelector('.peek')?.classList.remove('peek');
  w?.el.classList.add('peek');
}
const nextCovered = () => page?.words.find((w) => w.key > now && hiddenWord(w));

/** The lantern: press and hold, and the covered words near the finger light up until it lifts. */
let press = null;
let swallowClick = false;
function shine(x, y, touch) {
  const at = touch ? y - 56 : y; // keep the light clear of the finger
  $('lantern').style.translate = `${x}px ${at}px`;
  const reach = Math.max(70, parseFloat($('page').style.fontSize) * 2.2);
  for (const w of page.words) {
    const box = w.el.getBoundingClientRect();
    const dx = Math.max(box.left - x, 0, x - box.right);
    const dy = Math.max(box.top + box.height * 0.3 - at, 0, at - box.bottom + box.height * 0.3);
    w.el.classList.toggle('lit', Math.hypot(dx, dy * 1.6) < reach);
  }
}
function darken() {
  clearTimeout(press?.timer);
  $('lantern').classList.remove('on');
  document.querySelectorAll('.lit').forEach((node) => node.classList.remove('lit'));
  press = null;
}
$('page').addEventListener('pointerdown', (e) => {
  if (e.button || !page || press) return;
  swallowClick = false;
  press = { id: e.pointerId, x: e.clientX, y: e.clientY, touch: e.pointerType === 'touch', lit: false };
  press.timer = setTimeout(() => {
    if (!recall) return;
    press.lit = swallowClick = true;
    $('lantern').classList.add('on');
    shine(press.x, press.y, press.touch);
  }, 260);
});
addEventListener('pointermove', (e) => {
  if (e.pointerId !== press?.id) return;
  if (press.lit) shine(e.clientX, e.clientY, press.touch);
  else if (Math.hypot(e.clientX - press.x, e.clientY - press.y) > 12) clearTimeout(press.timer);
});
addEventListener('pointerup', (e) => {
  if (e.pointerId !== press?.id) return;
  const { x, y, touch, lit } = press;
  darken();
  const dx = e.clientX - x;
  // Swipe like a Mushaf: drag right for the next page.
  if (!lit && touch && Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(e.clientY - y)) {
    swallowClick = true;
    turn(dx > 0 ? 1 : -1);
  }
});
addEventListener('pointercancel', (e) => { if (e.pointerId === press?.id) darken(); });
$('page').addEventListener('click', (e) => {
  if (swallowClick) { e.stopPropagation(); e.preventDefault(); swallowClick = false; }
}, true);
$('page').addEventListener('contextmenu', (e) => { if (recall) e.preventDefault(); });

/* ---- Reciting ---- */
/** Covers the words from here again. Mistakes stay until they are read correctly. */
function forget(from) {
  for (const set of [said, hinted]) for (const key of set) if (key >= from) set.delete(key);
  now = 0;
  lastTake = 0;
}
function startFrom(w) {
  start = page.words.find((x) => x.surah === w.surah && x.ayah === w.ayah).key;
  forget(start);
  recall = true;
  showReview(false);
  store.set('place', JSON.stringify({ page: page.number, start }));
  say(() => t('tapAyah', { ayah: w.ayah }));
  paint();
}

async function startTake() {
  if (!page) return;
  stopSound();
  const words = page.words;
  if (start < words[0].key || start > words.at(-1).key) start = words[0].key;
  let first = words.find((w) => w.key >= start && !said.has(w.key));
  if (!first) { forget(start); first = words.find((w) => w.key >= start); }
  // Go back to the first mistake after the starting ayah, so it can be read again.
  const mistake = words.find((w) => w.key >= start && marksOf(w).length);
  if (mistake && mistake.key < first.key) first = mistake;
  // The engine is told an ayah, so a take always begins at an ayah's first word on this page.
  const from = { surah: first.surah, ayah: first.ayah };
  const last = [...seen.values()].filter((p) => p.number >= page.number && p.number <= page.number + 1)
    .sort((a, b) => a.number - b.number).at(-1).words.at(-1);

  const controller = new AbortController();
  const mine = take = { controller, stop: null, id: Date.now(), quietSince: performance.now(), following: false, timer: 0, read: new Map(), raised: new Map() };
  lastTake = mine.id;
  recall = true;
  now = 0;
  showReview(false);
  $('hearLast').hidden = true;
  $('record').classList.add('on', 'busy');
  $('record').setAttribute('aria-label', t('stop'));
  say(() => t('getting'));
  paint();
  try {
    const stop = await listen({
      from, to: { surah: last.surah, ayah: last.ayah },
      pronunciation: pronunciation[$('checks').value],
      signal: controller.signal,
      onEvent: (event) => { if (take === mine) onEvent(event, mine); },
      onLevel: (db) => { if (take === mine) onLevel(db, mine); },
      onError: (error) => { if (take === mine && error.name !== 'SessionEndedError') { console.error(error); stopTake(); } },
      onProgress: (percent) => {
        if (take !== mine || percent >= 100) { $('progress').hidden = true; return; }
        $('progress').hidden = false;
        $('progress').value = percent;
        say(() => t('downloading'));
      },
    });
    if (take !== mine) return void stop?.();
    mine.stop = stop;
    mine.quietSince = performance.now();
    $('record').classList.remove('busy');
    $('progress').hidden = true;
    say(() => t('listenFrom', placeOf(from)));
    mine.lock = await navigator.wakeLock?.request('screen').catch(() => null);
    if (take !== mine) mine.lock?.release();
  } catch (error) {
    if (take !== mine) return;
    console.error(error);
    endTake();
    say(() => t({ denied: 'denied', unavailable: 'noMic' }[error.reason] ?? 'noStart'), true);
  }
}

function endTake() {
  take?.lock?.release();
  clearTimeout(take?.timer);
  take = null;
  $('record').classList.remove('on', 'busy');
  $('record').style.setProperty('--level', 0);
  $('record').setAttribute('aria-label', t('recite'));
  $('progress').hidden = true;
  peek(null);
}

async function stopTake() {
  const mine = take;
  if (!mine || mine.stopping) return mine?.stopping;
  mine.controller.abort();
  mine.stopping = (async () => {
    // Stopping decides the last open mistakes, so events are still read until it finishes.
    await mine.stop?.().catch(console.error);
    if (take !== mine) return;
    if (now) said.add(now);
    settle(mine, true);
    markUnheard(mine);
    endTake();
    $('hearLast').hidden = true;
    review();
    paint();
  })();
  return mine.stopping;
}

/**
 * Marks the few words the reciter passed over that the engine neither heard nor reported.
 * Longer gaps are left to the engine: it reports skipped passages, and may briefly mistake the place.
 */
function markUnheard(mine) {
  if (!mine.first) return;
  const skipped = skippedKeys();
  let gap = [];
  for (const w of allWords()) {
    if (w.key < mine.first || w.key > mine.last) continue;
    const known = said.has(w.key) || hinted.has(w.key) || skipped.has(w.key) || marksOf(w).length;
    if (!known) { gap.push(w); continue; }
    if (gap.length <= 3) {
      for (const { key } of gap) marks.set(key, new Map([[`${mine.id}:unheard`, { errorClass: 'unheard', take: mine.id, raisedAt: 0 }]]));
    }
    gap = [];
  }
}

function onLevel(db, mine) {
  $('record').style.setProperty('--level', Math.max(0, Math.min(1, (db + 55) / 40)).toFixed(2));
  const time = performance.now();
  if (db > QUIET_LEVEL) {
    mine.quietSince = time;
    if (mine.quiet) {
      mine.quiet = false;
      peek(null);
      if (!mine.following) say(() => t('listeningNow'));
    }
  } else if (!mine.quiet && time - mine.quietSince > QUIET) {
    mine.quiet = true;
    if (mine.following) peek(nextCovered());
    else say(() => t('quiet'));
  }
}

function onEvent(event, mine) {
  if (event.type === 'position') onPosition(event, mine);
  if (event.type === 'checker') onChecker(event, mine);
}

function onPosition(event, mine) {
  for (const word of event.withdrawn ?? []) said.delete(keyOf(word));
  const best = event.observed[0];
  if (event.state !== 'locked' || !best) {
    if (event.state === 'ambiguous') say(() => t('ambiguous'));
    if (event.state === 'lost') say(() => t('lost'));
    return;
  }
  const key = keyOf(best.word);
  const target = wordAt(key);
  if (!target) return say(() => t('soundsLike', placeOf(best.word)));

  const before = now;
  mine.following = true;
  now = target.key;
  const from = keyOf(best.span.start);
  for (const w of allWords()) if (w.key >= from && w.key < now) said.add(w.key);
  mine.first = Math.min(mine.first ?? now, wordAt(from)?.key ?? now);
  mine.last = Math.max(mine.last ?? now, now);

  if (now !== before) noteRead(target, before, from, event.timeMs, mine);
  settle(mine);

  if (now !== before) {
    clearTimeout(mine.timer);
    mine.timer = setTimeout(() => { said.add(target.key); paint(); }, DWELL);
    if ($('hearLast').hidden) say(() => t('following', placeOf(target)));
  }
  if (!target.el?.isConnected) {
    const number = [...seen.values()].find((p) => p.words.includes(target)).number;
    if (number !== page.number) openPage(number, { direction: number > page.number ? 'next' : 'prev' });
  } else {
    paint();
  }
}

/**
 * Remembers when each word was last read in this take. The engine can move on by a few words at once,
 * and after a jump it may recognise the place a few words in, so what it heard there starts at `heardFrom`.
 */
function noteRead(target, before, heardFrom, timeMs, mine) {
  const words = allWords();
  const at = words.indexOf(target);
  const from = words.findIndex((w) => w.key === before);
  const passed = from >= 0 && at > from && at - from <= 3 ? words.slice(from + 1, at + 1)
    : words.slice(Math.max(0, at - 3), at + 1).filter((w) => w.key >= heardFrom || w === target);
  for (const w of passed) mine.read.set(w.key, timeMs);
}

/** Removes a word's earlier mistakes once it has been read again without a new one. */
function settle(mine, ended = false) {
  const words = allWords();
  const at = words.findIndex((w) => w.key === now);
  for (const [key, byId] of marks) {
    const readAt = mine.read.get(key);
    if (readAt === undefined) continue;
    // A new mistake is reported a word or so later, so wait until the reciter is two words past.
    const index = words.findIndex((w) => w.key === key);
    if (!ended && at < index + 2) continue;
    for (const [id, m] of byId) if (m.take !== mine.id || m.raisedAt < readAt) byId.delete(id);
    if (byId.size) continue;
    marks.delete(key);
    said.add(key);
    if ($('hearLast').dataset.key === String(key)) {
      $('hearLast').hidden = true;
      const { ayah } = words[index];
      say(() => t('corrected', { ayah }));
    }
  }
}

function onChecker(event, mine) {
  const key = keyOf(event.location);
  const id = `${mine.id}:${event.id}`;
  const byId = marks.get(key) ?? new Map();
  if (!mine.raised.has(id)) mine.raised.set(id, event.timeMs);
  if (event.state === 'confirmed' || (event.state === 'suspected' && event.due)) {
    byId.set(id, { ...event, take: mine.id, raisedAt: mine.raised.get(id) });
    marks.set(key, byId);
    const w = wordAt(key);
    if (w && event.state === 'confirmed') {
      say(() => t('mistakeAt', { mistake: describe(event), ayah: w.ayah }), true);
      $('hearLast').hidden = false;
      $('hearLast').dataset.key = w.key;
      $('hearLast').onclick = () => playWord(w, null);
    }
  } else if (event.state !== 'suspected') {
    byId.delete(id);
    if (!byId.size) marks.delete(key);
  }
  paint();
}

/* ---- After a take: every mistake, ayah by ayah ---- */
function review() {
  const groups = new Map();
  let count = 0;
  for (const w of allWords()) {
    const found = marksOf(w);
    if (!found.length) continue;
    const name = `${w.surah}:${w.ayah}`;
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name).push({ w, notes: [...new Set(found.map(describe))] });
    count++;
  }
  const box = $('review');
  if (!count) {
    const heard = said.size;
    say(() => t(heard ? 'clean' : 'nothing'));
    return;
  }
  say(() => t('toGoOver', { n: count }));
  const firstWord = [...groups.values()][0][0].w;
  const again = el('button', { type: 'button', className: 'solid', textContent: t('again') });
  again.onclick = async () => {
    const home = [...seen.values()].find((p) => p.words.includes(firstWord));
    if (home.number !== page.number && !(await openPage(home.number))) return;
    startFrom(firstWord);
  };
  box.replaceChildren(
    el('div', { className: 'bar' }, el('h2', { textContent: t('toGoOver', { n: count }) }), el('span', {},
      el('button', { type: 'button', className: 'quiet', textContent: t('clear'), onclick: () => { marks.clear(); showReview(false); say(() => t('tapOn')); paint(); } }),
      el('button', { type: 'button', className: 'quiet', textContent: t('close'), onclick: () => showReview(false) }))),
    again,
    ...[...groups.values()].map((items) => {
      const { w } = items[0];
      const ayah = el('button', { type: 'button', className: 'play', textContent: t('hearAyah') });
      ayah.onclick = () => playAyah(w, ayah);
      return el('section', { className: 'group' },
        el('div', { className: 'bar' }, el('h3', { textContent: t('place', placeOf(w)) }), ayah),
        el('ul', {}, ...items.map((item) => {
          const button = el('button', { type: 'button', className: 'play', textContent: t('hearWord') });
          button.onclick = () => playWord(item.w, button);
          return el('li', {}, el('b', { lang: 'ar', dir: 'rtl', textContent: item.w.text }), el('span', { textContent: item.notes.join('. ') }), button);
        })));
    }));
  showReview(true);
}

/** A way back to the list whenever it is closed and there are still words in it. */
function offerReview() {
  const count = allWords().filter((w) => marksOf(w).length).length;
  $('openReview').hidden = !count || !!take || !$('review').hidden;
  $('openReview').textContent = t('showMistakes', { n: count });
}
function showReview(open) {
  $('review').hidden = !open;
  offerReview();
  document.querySelector('main').classList.toggle('reviewing', open);
  if (page) fit();
}

/* ---- Tapping a word ---- */
function openMenu(w) {
  const notes = [...new Set(marksOf(w).map(describe))];
  const covered = w.el.classList.contains('hidden') && !notes.length;
  $('menuShow').hidden = !covered;
  $('menuShow').onclick = () => { hinted.add(w.key); $('menu').hidePopover(); paint(); };
  $('menuWord').textContent = covered ? '' : w.text;
  $('menuWord').hidden = covered;
  $('menuNote').textContent = notes.join('. ');
  $('menuHearWord').onclick = () => playWord(w, $('menuHearWord'));
  $('menuHearAyah').onclick = () => playAyah(w, $('menuHearAyah'));
  $('menuStart').onclick = async () => { $('menu').hidePopover(); if (take) await stopTake(); startFrom(w); };
  const menu = $('menu');
  menu.showPopover();
  const word = w.el.getBoundingClientRect();
  const { width, height } = menu.getBoundingClientRect();
  const below = word.bottom + 6 + height < innerHeight;
  menu.style.top = `${Math.max(8, below ? word.bottom + 6 : word.top - height - 6)}px`;
  menu.style.left = `${Math.max(8, Math.min(innerWidth - width - 8, word.left + word.width / 2 - width / 2))}px`;
}

/* ---- Moving around ---- */
async function turn(step) {
  const number = (page?.number ?? 1) + step;
  if (number < 1 || number > LAST_PAGE) return;
  if (take) await stopTake();
  stopSound();
  showReview(false);
  if (await openPage(number, { direction: step > 0 ? 'next' : 'prev' })) {
    say(() => t('tapPage'));
  }
}
async function goTo(surah, ayah) {
  $('picker').close();
  if (take) await stopTake();
  stopSound();
  showReview(false);
  try {
    const from = keyOf({ surah, ayah, word: 1 });
    if (await openPage(pageOf(surah, ayah), { from })) {
      recall = false;
      forget(from);
      paint();
      say(() => t('tapAyah', { ayah }));
    }
  } catch {
    say(() => t('placeFailed'), true);
  }
}

let tab = 'surah';
const plain = (text) => text.toLowerCase().normalize('NFD').replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 0x660)
  .replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[^a-z0-9\u0621-\u064a:]/g, '');
const item = (n, title, note, arabic, go) => {
  const button = el('button', { type: 'button', onclick: go }, el('span', { className: 'n', textContent: digits(n) }),
    el('span', {}, title, el('small', { textContent: note })));
  if (arabic) button.append(el('span', { lang: 'ar', dir: 'rtl', textContent: arabic }));
  return button;
};
const surahItem = (c) => {
  const count = t('ayahs', { n: c.ayahs });
  return lang === 'ar' ? item(c.id, c.arabic, count, '', () => goTo(c.id, 1))
    : item(c.id, c.name, `${c.english}, ${count}`, c.arabic, () => goTo(c.id, 1));
};
const openRub = (rub) => {
  const { surah, ayah } = rubStart(rub);
  goTo(surah, ayah);
};
function list() {
  const text = plain($('search').value);
  let items;
  if (text) {
    items = [];
    const [, surah, ayah] = text.match(/^(\d+):(\d+)$/) ?? [];
    const chapter = chapters[surah - 1];
    if (chapter && ayah >= 1 && ayah <= chapter.ayahs) {
      items.push(item(surah, t('place', placeOf({ surah: chapter.id, ayah: Number(ayah) })), t('openAyah'), '', () => goTo(+surah, +ayah)));
    }
    if (/^\d+$/.test(text) && text >= 1 && text <= LAST_PAGE) {
      items.push(item(text, t('page', { n: Number(text) }), t('openPage'), '', () => { $('picker').close(); turn(text - (page?.number ?? 1)); }));
    }
    items.push(...chapters.filter((c) => String(c.id) === text
      || [c.name, c.arabic, c.english].some((name) => plain(name).includes(text))).map(surahItem));
    if (!items.length) items = [el('p', { textContent: t('noMatch') })];
  } else if (tab === 'surah') items = chapters.map(surahItem);
  else if (tab === 'juz') items = Array.from({ length: 30 }, (_, i) => item(i + 1, t('juz', { n: i + 1 }), '', '', () => openRub(i * 8 + 1)));
  else {
    items = Array.from({ length: 240 }, (_, i) =>
      item(i + 1, t('rub', { hizb: Math.floor(i / 4) + 1, n: (i % 4) + 1 }), t('juz', { n: Math.floor(i / 8) + 1 }), '', () => openRub(i + 1)));
  }
  $('list').replaceChildren(...items);
}

/* ---- Wiring ---- */
$('record').onclick = () => (take ? stopTake() : startTake());
$('toggleText').onclick = () => {
  if (!page) return;
  recall = !recall;
  if (recall && !page.words.some((w) => w.key === start)) start = page.words[0].key;
  paint();
};
$('openReview').onclick = review;
$('nextPage').onclick = () => turn(1);
$('prevPage').onclick = () => turn(-1);
$('openPicker').onclick = () => { $('search').value = ''; list(); $('picker').showModal(); };
$('openSettings').onclick = () => $('settings').showModal();
$('search').oninput = list;
document.querySelectorAll('[data-tab]').forEach((button) => {
  button.onclick = () => {
    tab = button.dataset.tab;
    $('search').value = '';
    document.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-pressed', b === button));
    list();
    $('list').scrollTop = 0;
  };
});
for (const [id, fallback] of [['checks', 'letters'], ['reciter', 'alafasy']]) {
  $(id).value = store.get(id, fallback);
  if (!$(id).value) $(id).value = fallback;
  $(id).onchange = () => store.set(id, $(id).value);
}
addEventListener('keydown', (e) => {
  if (document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'ArrowLeft') turn(1);
  if (e.key === 'ArrowRight') turn(-1);
});
document.addEventListener('visibilitychange', () => { if (document.hidden && take) stopTake(); });

/** Writes the whole interface in the chosen language, keeping the page and the recitation as they are. */
function speak(next) {
  setLanguage(next);
  // The button offers the other language, written in that language.
  const other = lang === 'ar' ? 'en' : 'ar';
  for (const button of document.querySelectorAll('.language')) {
    Object.assign(button, { textContent: other === 'ar' ? 'العربية' : 'English', lang: other });
  }
  drawWelcome();
  $('record').setAttribute('aria-label', t(take ? 'stop' : 'recite'));
  say(message, $('status').classList.contains('bad'));
  if (!page) return;
  namePlace();
  if (!$('review').hidden) review();
  paint();
  fit();
}
for (const button of document.querySelectorAll('.language')) {
  button.onclick = () => {
    speak(lang === 'ar' ? 'en' : 'ar');
    store.set('language', lang);
  };
}

async function begin() {
  let place = {};
  try { place = JSON.parse(store.get('place', '{}')); } catch { /* unreadable: start at page 1 */ }
  const number = Number.isInteger(place.page) && place.page >= 1 && place.page <= LAST_PAGE ? place.page : 1;
  if (await openPage(number, { from: Number(place.start) || undefined })) {
    if (!page.words.some((w) => w.key === start)) start = page.words[0].key;
    paint();
    say(() => t('tapPage'));
  }
}
speak(store.get('language', 'ar'));
begin();
engineSaved().then((saved) => (saved ? setTimeout(() => prepareEngine().catch(console.error), 1500) : welcome()));
