const movie=document.querySelector('#film');
const start=document.querySelector('#start');
const nav=document.querySelector('nav');
function playFrom(time) {
  if (typeof time==='number') movie.currentTime=time;
  start.hidden=true;
  movie.play().catch(()=>{start.hidden=false;});
}
if (movie.canPlayType('video/mp4')) {
  start.hidden=false;
  nav.hidden=false;
  start.addEventListener('click',()=>playFrom());
  movie.addEventListener('play',()=>{start.hidden=true;});
  movie.addEventListener('ended',()=>{start.hidden=false;});
  movie.addEventListener('error',()=>{start.hidden=true;});
  nav.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>playFrom(Number(b.dataset.time))));
}
