const $ = (id) => document.getElementById(id);
let audioContext = null, musicOn = false, musicTimer = null, musicStarted = false;
const activeOscillators = new Set();
let musicStartToken = 0;
let snowFrame = 0, fireworkFrame = 0, fireworkParticles = [];
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxyEk10YIAZscB6ce0nZ4n4rrC-pWfq31C7vGTJZzQAVFLQhjgHB6ctyHV_i9EL-p0N/exec";

// Jingle Bells — традиционная мелодия в общественном достоянии.
const jingle = [
  [659, .28],[659,.28],[659,.56],[659,.28],[659,.28],[659,.56],
  [659,.28],[784,.28],[523,.42],[587,.14],[659,.8],
  [698,.28],[698,.28],[698,.42],[698,.14],[698,.28],[659,.28],[659,.28],[659,.14],[659,.14],
  [659,.28],[587,.28],[587,.28],[659,.28],[587,.56],[784,.56],
  [659,.28],[659,.28],[659,.56],[659,.28],[659,.28],[659,.56],
  [659,.28],[784,.28],[523,.42],[587,.14],[659,.8],
  [698,.28],[698,.28],[698,.42],[698,.14],[698,.28],[659,.28],[659,.28],[659,.14],[659,.14],
  [784,.28],[784,.28],[698,.28],[587,.28],[523,.8]
];
function tone(freq, when, duration, volume=.045, type="sine") {
  if (!audioContext) return;
  const osc=audioContext.createOscillator(), gain=audioContext.createGain();
  osc.type=type; osc.frequency.setValueAtTime(freq,when);
  gain.gain.setValueAtTime(.0001,when);
  gain.gain.exponentialRampToValueAtTime(volume,when+.025);
  gain.gain.exponentialRampToValueAtTime(.0001,when+duration);
  osc.connect(gain);gain.connect(audioContext.destination);
  activeOscillators.add(osc);
  osc.addEventListener("ended",()=>activeOscillators.delete(osc),{once:true});
  osc.start(when);osc.stop(when+duration+.03);
}
function playJinglePhrase(){
  if(!musicOn||!audioContext)return;
  let t=audioContext.currentTime+.08;
  jingle.forEach(([freq,dur],i)=>{
    const length=dur*.82;
    tone(freq,t,length,.052,"triangle");
    if(i%3===0) tone(freq/2,t,.16,.018,"sine");
    t+=dur;
  });
  const total=jingle.reduce((s,n)=>s+n[1],0)*1000;
  musicTimer=setTimeout(playJinglePhrase,total+500);
}
async function startMusic(){
  if(musicOn)return;
  const AudioCtx=window.AudioContext||window.webkitAudioContext;
  if(!AudioCtx){$("soundLabel").textContent="Звук недоступен";return;}
  const token=++musicStartToken;
  try{
    audioContext=audioContext||new AudioCtx();
    await audioContext.resume();
    if(token!==musicStartToken)return;
    // На всякий случай завершаем все старые ноты перед новым запуском.
    activeOscillators.forEach(osc=>{try{osc.stop();}catch(e){}});
    activeOscillators.clear();
    musicOn=true;musicStarted=true;
    $("soundLabel").textContent="Jingle Bells ♪";
    $("soundToggle").setAttribute("aria-label","Выключить музыку");
    clearTimeout(musicTimer);playJinglePhrase();
  }catch(error){if(token===musicStartToken)$("soundLabel").textContent="Нажми для музыки";}
}
function stopMusic(){
  musicOn=false;musicStartToken++;clearTimeout(musicTimer);musicTimer=null;
  activeOscillators.forEach(osc=>{try{osc.stop();}catch(e){}});
  activeOscillators.clear();
  if(audioContext&&audioContext.state==="running")audioContext.suspend();
  $("soundLabel").textContent="Музыка выкл.";
  $("soundToggle").setAttribute("aria-label","Включить музыку");
}
$("soundToggle").addEventListener("click",()=>musicOn?stopMusic():startMusic());

// Браузеры обычно запрещают звук до первого действия пользователя.
// Пробуем включить музыку при загрузке, а при блокировке запускаем при первом касании/клике.
window.addEventListener("load",()=>{
  startMusic();
  if(!musicOn){
    const unlock=()=>{if(!musicStarted)startMusic();};
    ["pointerdown","touchstart","keydown"].forEach(type=>document.addEventListener(type,unlock,{once:true,passive:true}));
    $("soundLabel").textContent="Нажми для музыки ♫";
  }
});

// Google Sheets event logging.
async function logChoice(choice, detail="") {
  const event={choice,detail,page:"Danya Premium",createdAt:new Date().toISOString()};
  if(!GOOGLE_SCRIPT_URL.startsWith("https://script.google.com/")){saveLocalEvent(event);return false;}
  try{
    const params=new URLSearchParams(event);
    await fetch(`${GOOGLE_SCRIPT_URL}?${params.toString()}`,{method:"GET",mode:"no-cors",cache:"no-store"});
    return true;
  }catch(error){console.error("Не удалось отправить событие в Google Sheets:",error);saveLocalEvent(event);return false;}
}
function saveLocalEvent(event){
  const key="danyaPremiumLocalLog";
  const current=JSON.parse(localStorage.getItem(key)||"[]");
  current.push(event);localStorage.setItem(key,JSON.stringify(current));
}

function showModal(){$("thinkModal").hidden=false;$("closeModal").focus();}
function hideModal(){$("thinkModal").hidden=true;}
function launchConfetti(){
  const screen=$("successScreen");
  screen.querySelectorAll(".confetti-bit").forEach(el=>el.remove());
  for(let i=0;i<100;i++){
    const bit=document.createElement("span");
    bit.className="confetti-bit";
    const colors=["#e2bd72","#f5eee0","#a9b9cf","#f3d48b","#ffffff"];
    const size=4+Math.random()*7;
    bit.style.cssText=`position:absolute;z-index:3;left:${Math.random()*100}%;top:-15px;width:${size}px;height:${size*1.7}px;border-radius:${Math.random()>.5?"50%":"2px"};background:${colors[i%colors.length]};transform:rotate(${Math.random()*360}deg);animation:fall ${2.5+Math.random()*3}s linear ${Math.random()*1.8}s forwards`;
    screen.appendChild(bit);
  }
}
function fireworks(){
  const canvas=$("fireworksCanvas");if(!canvas)return;
  const ctx=canvas.getContext("2d");
  const pixelRatio=Math.min(window.devicePixelRatio||1,1.25);
  const resize=()=>{canvas.width=Math.round(innerWidth*pixelRatio);canvas.height=Math.round(innerHeight*pixelRatio);ctx.setTransform(pixelRatio,0,0,pixelRatio,0,0);};
  resize();window.addEventListener("resize",resize);
  let last=0;
  const burst=(x,y)=>{
    const hue=[38,44,205,350][Math.floor(Math.random()*4)];
    const particleCount=innerWidth<700?28:45;
    for(let i=0;i<particleCount;i++){
      const angle=Math.PI*2*i/55, speed=1.1+Math.random()*3.5;
      fireworkParticles.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,life:55+Math.random()*35,max:90,hue,size:1+Math.random()*2});
    }
  };
  let lastFrame=0;
  const frame=(time)=>{
    if(document.hidden){fireworkFrame=0;return;}
    if(time-lastFrame<33){fireworkFrame=requestAnimationFrame(frame);return;}
    lastFrame=time;
    ctx.clearRect(0,0,innerWidth,innerHeight);
    if(time-last>900){burst(innerWidth*(.15+Math.random()*.7),innerHeight*(.12+Math.random()*.43));last=time;}
    fireworkParticles=fireworkParticles.filter(p=>p.life>0);
    fireworkParticles.forEach(p=>{
      p.x+=p.vx;p.y+=p.vy;p.vy+=.018;p.vx*=.99;p.vy*=.99;p.life--;
      ctx.beginPath();ctx.fillStyle=`hsla(${p.hue},85%,${70+p.life/8}%,${Math.max(0,p.life/p.max)})`;
      ctx.shadowBlur=innerWidth<700?3:7;ctx.shadowColor=ctx.fillStyle;ctx.arc(p.x,p.y,p.size,0,Math.PI*2);ctx.fill();
    });
    fireworkFrame=requestAnimationFrame(frame);
  };
  fireworkFrame=requestAnimationFrame(frame);
}
function showSuccess(){
  hideModal();
  $("successScreen").hidden=false;
  document.body.style.overflow="hidden";
  launchConfetti();fireworks();
}
$("yesBtn").addEventListener("click",()=>{showSuccess();void logChoice("yes","Нажала «Да, продлеваем!»");});
$("thinkBtn").addEventListener("click",()=>{showModal();void logChoice("think","Нажала «Мне нужно подумать»");});
$("modalYes").addEventListener("click",()=>{showSuccess();void logChoice("yes_after_prompt","Согласилась после шуточного окна");});
$("stillThink").addEventListener("click",()=>{hideModal();void logChoice("still_thinking","После окна решила пока подумать");});
$("closeModal").addEventListener("click",hideModal);
$("thinkModal").addEventListener("click",(e)=>{if(e.target===$("thinkModal"))hideModal();});
document.addEventListener("keydown",(e)=>{if(e.key==="Escape")hideModal();});
$("backBtn").addEventListener("click",()=>{
  $("successScreen").hidden=true;document.body.style.overflow="";
  if(fireworkFrame)cancelAnimationFrame(fireworkFrame);fireworkParticles=[];
  window.scrollTo({top:0,behavior:"smooth"});
});
$("finalReplay").addEventListener("click",()=>{
  launchConfetti();
  fireworkParticles=[];
  if(fireworkFrame)cancelAnimationFrame(fireworkFrame);
  fireworks();
  if(!musicOn)startMusic();
});

// Snowfall, scroll reveals, progress and subtle card tilt.
(function(){
  const canvas=$("snowCanvas");if(!canvas)return;
  const ctx=canvas.getContext("2d",{alpha:true});let flakes=[];
  const mobile=matchMedia("(max-width: 700px)").matches;
  const pixelRatio=Math.min(window.devicePixelRatio||1,mobile?1:1.25);
  const resize=()=>{
    canvas.width=Math.round(innerWidth*pixelRatio);canvas.height=Math.round(innerHeight*pixelRatio);
    ctx.setTransform(pixelRatio,0,0,pixelRatio,0,0);
    const count=mobile?24:Math.min(65,Math.floor(innerWidth/16));
    flakes=Array.from({length:count},()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:.7+Math.random()*(mobile?1.2:1.8),s:.3+Math.random()*(mobile ? .55 : .8),d:Math.random()*1.2}));
  };
  resize();window.addEventListener("resize",resize,{passive:true});
  let lastFrame=0;
  const draw=(time)=>{
    if(document.hidden){snowFrame=0;return;}
    if(time-lastFrame<33){snowFrame=requestAnimationFrame(draw);return;}
    lastFrame=time;
    ctx.clearRect(0,0,innerWidth,innerHeight);
    flakes.forEach(f=>{
      f.y+=f.s;f.x+=Math.sin(f.y*.009+f.d)*.22;
      if(f.y>innerHeight+5){f.y=-5;f.x=Math.random()*innerWidth;}
      ctx.beginPath();ctx.fillStyle="rgba(245,231,197,.58)";ctx.arc(f.x,f.y,f.r,0,Math.PI*2);ctx.fill();
    });
    snowFrame=requestAnimationFrame(draw);
  };
  if(!matchMedia("(prefers-reduced-motion: reduce)").matches)draw(0);
  document.addEventListener("visibilitychange",()=>{
    if(document.hidden){if(snowFrame)cancelAnimationFrame(snowFrame);snowFrame=0;}
    else if(!snowFrame&&!matchMedia("(prefers-reduced-motion: reduce)").matches)draw(0);
  });
})();
const revealTargets=document.querySelectorAll(".plan-section,.stats-section .section-kicker,.stats-section h2,.stat,.decision-section");
revealTargets.forEach(el=>el.classList.add("reveal-ready"));
if("IntersectionObserver"in window){
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting){entry.target.classList.add("is-visible");observer.unobserve(entry.target);}
  }),{threshold:.12});
  revealTargets.forEach(el=>observer.observe(el));
}else revealTargets.forEach(el=>el.classList.add("is-visible"));
window.addEventListener("scroll",()=>{
  const max=document.documentElement.scrollHeight-innerHeight;
  $("scrollProgress").style.width=(max>0?scrollY/max*100:0)+"%";
},{passive:true});
const card=document.querySelector(".plan-card");
if(card&&matchMedia("(pointer:fine)").matches){
  card.addEventListener("pointermove",e=>{
    const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    card.style.transform=`perspective(900px) rotateY(${x*4}deg) rotateX(${-y*4}deg) translateY(-2px)`;
  });
  card.addEventListener("pointerleave",()=>card.style.transform="");
}
window.addEventListener("beforeunload",()=>{
  if(snowFrame)cancelAnimationFrame(snowFrame);
  if(fireworkFrame)cancelAnimationFrame(fireworkFrame);
});
