const screens = [...document.querySelectorAll('.screen')];
function showScreen(id) {
  screens.forEach(screen => screen.classList.toggle('active', screen.id === id));
  window.scrollTo({top: 0, behavior: 'smooth'});
}
document.querySelectorAll('[data-go]').forEach(button => {
  button.addEventListener('click', () => showScreen(button.dataset.go));
});
document.querySelectorAll('[data-home]').forEach(link => {
  link.addEventListener('click', event => { event.preventDefault(); showScreen('welcome'); });
});

const music = document.getElementById('backgroundMusic');
const musicBtn = document.getElementById('musicBtn');
const musicIcon = document.getElementById('musicIcon');
const musicText = document.getElementById('musicText');
const roomPlayBtn = document.getElementById('roomPlayBtn');
async function toggleMusic() {
  if (music.paused) {
    try { await music.play(); } catch (e) { musicText.textContent = 'Tambahkan musik.mp3'; return; }
  } else music.pause();
  const playing = !music.paused;
  musicBtn.classList.toggle('active', playing);
  musicIcon.textContent = playing ? 'Ⅱ' : '▶';
  musicText.textContent = playing ? 'Pause music' : 'Play music';
  if (roomPlayBtn) roomPlayBtn.textContent = playing ? 'Ⅱ' : '▶';
}
musicBtn.addEventListener('click', toggleMusic);
roomPlayBtn.addEventListener('click', toggleMusic);
music.addEventListener('ended', () => { musicBtn.classList.remove('active'); musicIcon.textContent='▶'; musicText.textContent='Play music'; roomPlayBtn.textContent='▶'; });

const target = new Date('2027-01-01T00:00:00+07:00').getTime();
const pad = n => String(n).padStart(2,'0');
function countdown() {
  let ms = target - Date.now();
  if (ms <= 0) {
    ['days','hours','minutes','seconds'].forEach(id => document.getElementById(id).textContent='00');
    document.getElementById('yearGreeting').textContent='Happy New Year 2027, Dea! ♡';
    const surprise = document.getElementById('midnightSurprise');
    if (!surprise.classList.contains('show')) {
      surprise.classList.add('show');
      startFireworks();
    }
    return;
  }
  document.getElementById('days').textContent=pad(Math.floor(ms/86400000));
  document.getElementById('hours').textContent=pad(Math.floor(ms%86400000/3600000));
  document.getElementById('minutes').textContent=pad(Math.floor(ms%3600000/60000));
  document.getElementById('seconds').textContent=pad(Math.floor(ms%60000/1000));
}
let fireworksStarted = false
countdown(); setInterval(countdown,1000);

document.getElementById('openLetter').addEventListener('click', function() {
  const paper = document.getElementById('letterPaper');
  const opening = paper.hidden;
  paper.hidden = !opening;
  this.setAttribute('aria-expanded', String(opening));
  this.querySelector('.envelope-label').textContent = opening ? 'Letter opened' : 'Tap to open';
});

// Fireworks canvas behind the floating New Year message.

function startFireworks(){
 if(fireworksStarted)return; fireworksStarted=true;
 const canvas=document.getElementById('fireworksCanvas');
 const host=document.getElementById('midnightSurprise');
 if(!canvas||!host)return;
 const ctx=canvas.getContext('2d'); if(!ctx)return;
 let w=0,h=0,particles=[],rockets=[];
 const colors=['#f5b6d8','#d9b8ff','#ffe1a8','#ffffff','#bda9ff'];
 function resize(){const r=host.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);w=r.width;h=r.height;canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0)}
 function burst(x,y,color){for(let i=0,n=48+Math.random()*24;i<n;i++){let a=Math.PI*2*i/n,v=1+Math.random()*3;particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:65+Math.random()*20,color,size:1+Math.random()*1.5})}}
 function launch(){rockets.push({x:w*(.12+Math.random()*.76),y:h+5,vx:(Math.random()-.5)*1.1,vy:-(3.5+Math.random()*2),target:h*(.16+Math.random()*.4),color:colors[Math.floor(Math.random()*colors.length)]})}
 function frame(){
  ctx.fillStyle='rgba(13,9,24,.20)';ctx.fillRect(0,0,w,h);if(Math.random()<.06)launch();
  rockets=rockets.filter(r=>r.y>r.target);
  rockets.forEach(r=>{r.x+=r.vx;r.y+=r.vy;r.vy+=.025;ctx.beginPath();ctx.arc(r.x,r.y,2,0,Math.PI*2);ctx.fillStyle=r.color;ctx.fill();if(r.y<=r.target)burst(r.x,r.y,r.color)});
  particles=particles.filter(p=>p.life>0);
  particles.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.025;p.vx*=.985;p.life--;ctx.globalAlpha=Math.max(0,p.life/85);ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,Math.PI*2);ctx.fillStyle=p.color;ctx.fill()});
  ctx.globalAlpha=1;requestAnimationFrame(frame);
 }
 resize();window.addEventListener('resize',resize);for(let i=0;i<4;i++)setTimeout(launch,i*350);frame();
}

// Interactive scratch card
(function(){
 const canvas=document.getElementById('scratchCanvas'),card=document.getElementById('scratchCard'),hint=document.getElementById('scratchHint'),reset=document.getElementById('resetScratch');
 if(!canvas||!card)return; const ctx=canvas.getContext('2d'); let drawing=false,revealed=false,lastCheck=0;
 function paint(){const r=card.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(r.width*d);canvas.height=Math.round(r.height*d);ctx.setTransform(d,0,0,d,0,0);const g=ctx.createLinearGradient(0,0,r.width,r.height);g.addColorStop(0,'#b58bbd');g.addColorStop(.5,'#e9c5df');g.addColorStop(1,'#9875aa');ctx.globalCompositeOperation='source-over';ctx.fillStyle=g;ctx.fillRect(0,0,r.width,r.height);ctx.fillStyle='#fff8ff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='600 15px DM Sans, sans-serif';ctx.fillText('SCRATCH TO REVEAL',r.width/2,r.height/2-10);ctx.font='24px Georgia,serif';ctx.fillText('✧',r.width/2,r.height/2+23);canvas.style.opacity='1';canvas.style.pointerEvents='auto';canvas.style.transition='none';revealed=false;hint.textContent='Sentuh dan geser untuk menghapus lapisan kartu ✨';}
 function erase(e){const r=canvas.getBoundingClientRect();ctx.globalCompositeOperation='destination-out';ctx.beginPath();ctx.arc(e.clientX-r.left,e.clientY-r.top,22,0,Math.PI*2);ctx.fill();}
 function check(){if(revealed||Date.now()-lastCheck<250)return;lastCheck=Date.now();const data=ctx.getImageData(0,0,canvas.width,canvas.height).data;let clear=0,total=0;for(let i=3;i<data.length;i+=32){total++;if(data[i]<30)clear++;}if(clear/total>.45){revealed=true;canvas.style.transition='opacity .6s';canvas.style.opacity='0';hint.textContent='Surprise unlocked. Semoga harapan kecil ini jadi nyata, Dea! ♡';setTimeout(()=>canvas.style.pointerEvents='none',650);}}
 canvas.addEventListener('pointerdown',e=>{if(revealed)return;drawing=true;canvas.setPointerCapture(e.pointerId);erase(e)});canvas.addEventListener('pointermove',e=>{if(drawing&&!revealed){erase(e);check()}});['pointerup','pointercancel'].forEach(ev=>canvas.addEventListener(ev,()=>{drawing=false;check()}));reset.addEventListener('click',paint);if('ResizeObserver'in window)new ResizeObserver(()=>{if(!revealed)paint()}).observe(card);paint();
})();
