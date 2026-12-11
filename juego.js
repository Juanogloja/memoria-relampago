'use strict';

const $=id=>document.getElementById(id);
const el=Object.fromEntries(['ronda','puntos','inicio','reinicio','lento','estado','tablero','resumen','copiar','copia','texto'].map(id=>[id,$(id)]));
const tiles=[...el.tablero.querySelectorAll('button')];
const names=['Estrella','Luna','Onda','Diamante'];
let run=0,ronda=1,puntos=0, paso=0, secuencia=[], phase='idle', timer=new Set(), pulseTimer=0;
const maxRondas=8;
function later(ms,fn){
 const t=setTimeout(()=>{timer.delete(t);fn();},ms);timer.add(t);return t;
}
function clear(){
 timer.forEach(clearTimeout);timer.clear();clearTimeout(pulseTimer);
 tiles.forEach(b=>b.classList.remove('flash'));
}
function phaseTo(val){
 phase=val;tiles.forEach(b=>b.setAttribute('aria-disabled',String(val!=='play')));
}
function update(){
 el.ronda.textContent='Ronda '+ronda+' de '+maxRondas;
 el.puntos.textContent='Puntuación: '+puntos;
}
function newTile(){return Math.floor(Math.random()*tiles.length);}
function flash(i){
 tiles.forEach(b=>b.classList.remove('flash'));tiles[i].classList.add('flash');
}
function show(){
 clear();phaseTo('watch');paso=0;const thisRun=run;
 const hold=el.lento.checked?980:650,gap=el.lento.checked?430:250;
 el.estado.textContent='Observa. Empieza en un momento.';
 secuencia.forEach((n,j)=>{
  later(580+j*(hold+gap),()=>{
   if(thisRun!==run)return;
   flash(n);el.estado.textContent=(j+1)+' de '+secuencia.length+': '+names[n]+'.';
  });
  later(580+j*(hold+gap)+hold,()=>{tiles[n].classList.remove('flash');});
 });
 later(580+secuencia.length*(hold+gap),()=>{
  if(thisRun!==run)return;
  phaseTo('play');el.estado.textContent='Tu turno. Repite los '+secuencia.length+' símbolos.';tiles[0].focus();
 });
}
function start(){
 ++run;clear();ronda=1;puntos=0;secuencia=[newTile(),newTile()];
 el.inicio.hidden=true;el.reinicio.hidden=false;el.resumen.hidden=true;el.texto.hidden=true;el.copia.textContent='';
 update();show();el.reinicio.focus();
}
function end(won){
 clear();phaseTo('end');el.resumen.hidden=false;
 const total=puntos===1?'1 ronda completada':puntos+' rondas completadas';
 el.estado.textContent=won?'¡Memoria impecable! '+total+'.':'Fin del juego: '+total+'.';
 el.reinicio.focus();
}
function pick(i){
 if(phase!=='play')return;
 clearTimeout(pulseTimer);flash(i);pulseTimer=setTimeout(()=>tiles[i].classList.remove('flash'),150);
 if(i!==secuencia[paso]){end(false);return;}
 paso++;
 if(paso<secuencia.length){el.estado.textContent='Correcto: '+paso+' de '+secuencia.length+' símbolos.';return;}
 puntos++;update();
 if(ronda>=maxRondas){end(true);return;}
 phaseTo('pause');el.estado.textContent='¡Ronda completa! Date un momento antes de la siguiente.';
 later(1000,()=>{ronda++;secuencia.push(newTile());update();show();});
}
async function share(){
 const text='Memoria relámpago · Juano Labs. Completé '+puntos+' de '+maxRondas+' rondas. ¿Puedes superarme? @diegx_xd_gl';
 try{await navigator.clipboard.writeText(text);el.copia.textContent='Resultado copiado.';}
 catch{el.texto.hidden=false;el.texto.value=text;el.texto.select();el.copia.textContent='Seleccioné el resultado para que puedas copiarlo.';}
}
el.inicio.addEventListener('click',start);el.reinicio.addEventListener('click',start);el.copiar.addEventListener('click',share);
tiles.forEach((b,i)=>b.addEventListener('click',()=>pick(i)));
document.addEventListener('keydown',e=>{
 if(!/^[1234]$/.test(e.key)||e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.target.tagName==='TEXTAREA')return;
 e.preventDefault();pick(Number(e.key)-1);
});
