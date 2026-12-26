// The opening screen, shown only while the files the app needs are not in this browser yet.
import { sentences, t } from './i18n.js';
import { prepareEngine } from './recite.js';

const $ = (id) => document.getElementById(id);
const LINE_TIME = 4200; // ms each sentence stays

let state = 'idle'; // idle, loading, ready or failed
let line = Math.floor(Math.random() * 100); // starts at a different sentence each time
let timer = 0;

/** Draws the star's gold line while everything is prepared, then opens the app by itself. */
export async function welcome() {
  document.querySelector('.app').inert = true;
  $('welcome').hidden = false;
  $('welcomeGo').onclick = welcome;
  state = 'loading';
  drawWelcome();
  clearInterval(timer);
  timer = setInterval(() => { line++; drawWelcome(); }, LINE_TIME);
  try {
    await prepareEngine((percent) => $('welcomeStar').style.setProperty('--filled', Math.min(percent, 94)));
    state = 'ready';
    $('welcomeStar').style.setProperty('--filled', 101);
    $('welcomeStar').classList.add('ready');
    setTimeout(leave, 2400);
  } catch (error) {
    console.error(error);
    state = 'failed';
  }
  clearInterval(timer);
  drawWelcome();
}

function leave() {
  $('welcome').classList.add('leaving');
  document.querySelector('.app').inert = false;
  setTimeout(() => { $('welcome').hidden = true; }, 800);
}

export function drawWelcome() {
  if (state === 'idle') return;
  const lines = sentences('welcomeLines');
  const text = { loading: lines[line % lines.length], ready: t('welcomeReady'), failed: t('welcomeFailed') }[state];
  $('welcomeGo').hidden = state !== 'failed';
  if ($('welcomeLine').textContent === text) return;
  $('welcomeLine').textContent = text;
  $('welcomeLine').getAnimations().forEach((a) => a.cancel());
  $('welcomeLine').animate({ opacity: [0, 1] }, { duration: 1000, easing: 'ease-out' });
}
