'use strict';
/* Memoria Relámpago · Juano Labs · @diegx_xd_gl */
const $ = id => document.getElementById(id);
const COLORES = ['#ff3d81', '#2de2e6', '#ffd76a', '#8b5cff', '#3ef0a1', '#ffa53b'];
const NOTAS = [329.63, 261.63, 392, 196, 440, 523.25];
const MODOS = {
  'Clásico': { pads: 4, inverso: false, desc: 'Repite la secuencia' },
  'Difícil': { pads: 6, inverso: false, desc: '6 botones, más notas' },
  'Inverso': { pads: 4, inverso: true, desc: 'Repítela al revés' }
};
let modo = 'Clásico', seq = [], paso = 0, turno = false, ac, nivel = 0;

const tablero = $('tablero');
function crearTablero() {
  const m = MODOS[modo];
  tablero.classList.toggle('six', m.pads === 6);
  tablero.replaceChildren(...Array.from({ length: m.pads }, (_, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'pad'; b.style.setProperty('--c', COLORES[i]);
    b.textContent = i + 1; b.disabled = true; b.setAttribute('aria-label', 'Botón ' + (i + 1));
    b.addEventListener('pointerdown', e => { e.preventDefault(); pulsar(i); });
    return b;
  }));
  $('record').textContent = record();
}
$('modos').replaceChildren(...Object.keys(MODOS).map(k => {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = k; b.title = MODOS[k].desc;
  b.setAttribute('aria-pressed', String(k === modo));
  b.onclick = () => { if (seq.length && $('fin').hidden) return JL.toast('Termina la partida para cambiar de modo'); modo = k; $('modos').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); reiniciarVista(); };
  return b;
}));

const record = () => Number(localStorage.getItem('memoria-' + modo) || 0);
function tono(i, dur = .32) {
  try {
    ac ||= new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
    o.type = 'triangle'; o.frequency.value = NOTAS[i];
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.35, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + .02);
  } catch {}
}
function error() {
  try { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = 'sawtooth'; o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(60, t + .5); g.gain.setValueAtTime(.25, t); g.gain.exponentialRampToValueAtTime(.0001, t + .55); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .6); } catch {}
}
const esperar = ms => new Promise(r => setTimeout(r, ms));
async function iluminar(i, ms) { const p = tablero.children[i]; p.classList.add('on'); tono(i, ms / 1000 + .05); await esperar(ms); p.classList.remove('on'); }

function velocidad() { return Math.max(180, 560 - nivel * 28); }
async function mostrar() {
  turno = false; [...tablero.children].forEach(b => (b.disabled = true));
  $('estado').textContent = '👀 Mira…';
  $('vel').textContent = (560 / velocidad()).toFixed(1) + 'x';
  await esperar(550);
  for (const i of seq) { await iluminar(i, velocidad()); await esperar(velocidad() * .35); }
  paso = 0; turno = true; [...tablero.children].forEach(b => (b.disabled = false));
  $('estado').textContent = MODOS[modo].inverso ? '🔁 Tu turno: ¡al revés!' : '👉 Tu turno';
}
function siguienteNivel() {
  nivel++; $('nivel').textContent = nivel;
  seq.push((Math.random() * MODOS[modo].pads) | 0);
  if (nivel > 1 && nivel % 5 === 0) JL.confetti(50);
  mostrar();
}
async function pulsar(i) {
  if (!turno) return;
  iluminar(i, 200);
  const esperado = MODOS[modo].inverso ? seq[seq.length - 1 - paso] : seq[paso];
  if (i !== esperado) return perder();
  paso++;
  if (paso === seq.length) { turno = false; $('estado').textContent = ['¡Bien! ✨', '¡Perfecto! 🔥', '¡Crack! ⚡', '¡Sigue así! 💪'][nivel % 4]; await esperar(650); siguienteNivel(); }
}
function perder() {
  turno = false; error();
  [...tablero.children].forEach(b => (b.disabled = true));
  tablero.classList.add('shake'); setTimeout(() => tablero.classList.remove('shake'), 500);
  const logrado = nivel - 1, previo = record(), nuevo = logrado > previo;
  if (nuevo) localStorage.setItem('memoria-' + modo, String(logrado));
  $('record').textContent = record();
  $('estado').textContent = '💥 ¡Fallaste!';
  $('controles').hidden = true; $('fin').hidden = false;
  $('finNivel').textContent = 'Nivel ' + logrado;
  $('finTxt').textContent = 'Modo ' + modo + (nuevo ? ' · ¡NUEVO RÉCORD! 🏆' : ' · Tu récord: ' + previo) + ' · ' + rango(logrado);
  if (nuevo && logrado > 3) JL.confetti();
  $('historia').focus();
}
const rango = n => (n >= 20 ? 'Memoria fotográfica 🧠' : n >= 14 ? 'Cerebro relámpago ⚡' : n >= 9 ? 'Muy buena memoria 🔥' : n >= 5 ? 'Nada mal 🙂' : 'Calentando motores 🐣');

function empezar() {
  seq = []; nivel = 0; $('nivel').textContent = 0; $('fin').hidden = true; $('controles').hidden = false;
  $('empezar').hidden = true; siguienteNivel();
}
function reiniciarVista() { turno = false; seq = []; nivel = 0; $('nivel').textContent = 0; $('fin').hidden = true; $('controles').hidden = false; $('empezar').hidden = false; $('estado').textContent = 'Pulsa Empezar'; crearTablero(); }

$('empezar').onclick = empezar;
$('otra').onclick = empezar;
$('retar').onclick = () => {
  const u = new URL(JL.here); u.searchParams.set('reto', String(nivel - 1)); u.searchParams.set('modo', modo);
  JL.share({ title: 'Memoria Relámpago', text: 'Llegué al nivel ' + (nivel - 1) + ' en Memoria Relámpago (' + modo + ') ⚡ ¿Me superas? by @' + JL.HANDLE, url: u.href });
};
$('historia').onclick = () => {
  const n = nivel - 1;
  const c = JL.storyCard({
    kicker: 'Memoria Relámpago · ' + modo, emoji: '⚡', title: rango(n), value: 'Nivel ' + n, valueSize: 190, sub: '¿Puedes recordar más que yo? 👀'
  });
  JL.shareImage(c, 'memoria-nivel-' + n + '.png', 'Llegué al nivel ' + n);
};
document.addEventListener('keydown', e => {
  if (e.repeat || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
  const n = Number(e.key);
  if (n >= 1 && n <= MODOS[modo].pads) pulsar(n - 1);
  if (e.key === 'Enter' && !turno && !$('empezar').hidden) empezar();
});

const q = new URLSearchParams(location.search), retoN = Number(q.get('reto'));
if (MODOS[q.get('modo')]) { modo = q.get('modo'); $('modos').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x.textContent === modo))); }
if (Number.isFinite(retoN) && retoN > 0 && retoN < 500) { $('reto').hidden = false; $('reto').textContent = '⚔️ Te retaron: tu amigo llegó al nivel ' + Math.round(retoN) + ' en modo ' + modo + '. ¿Lo superas?'; }
crearTablero();
