const $ = (id) => document.getElementById(id);
let audioContext = null, musicOn = false, musicTimer = null, noteIndex = 0;
const melody = [523.25,659.25,783.99,659.25,587.33,698.46,880,698.46,523.25,659.25,783.99,1046.5];
function playNote(freq, start, duration=.42) {
  if (!audioContext) return;
  const osc = audioContext.createOscillator(), gain = audioContext.createGain();
  osc.type = "sine"; osc.frequency.value = freq;
  gain.gain.setValueAtTime(.0001, start);
  gain.gain.exponentialRampToValueAtTime(.045, start+.035);
  gain.gain.exponentialRampToValueAtTime(.0001, start+duration);
  osc.connect(gain); gain.connect(audioContext.destination);
  osc.start(start); osc.stop(start+duration+.03);
}
function startMusic() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) { $("soundLabel").textContent = "Недоступно"; return; }
  audioContext = audioContext || new AudioCtx();
  audioContext.resume();
  musicOn = true; $("soundLabel").textContent = "Музыка вкл.";
  $("soundToggle").setAttribute("aria-label","Выключить музыку");
  const playPhrase = () => {
    if (!musicOn) return;
    const now = audioContext.currentTime + .05;
    melody.forEach((n,i)=>playNote(n,now+i*.31,.38));
    noteIndex++;
  };
  playPhrase(); musicTimer = setInterval(playPhrase, 3900);
}
function stopMusic() {
  musicOn = false; clearInterval(musicTimer);
  $("soundLabel").textContent = "Музыка выкл.";
  $("soundToggle").setAttribute("aria-label","Включить музыку");
}
$("soundToggle").addEventListener("click",()=>musicOn?stopMusic():startMusic());

async function logChoice(choice, detail="") {
  const event = {choice, detail, page:"Danya Premium", createdAt:new Date().toISOString()};
  try {
    const response = await fetch("/api/log", {
      method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(event)
    });
    if (!response.ok) throw new Error("Log endpoint unavailable");
    return true;
  } catch (error) {
    // Offline fallback: remains on this device only, not visible to Dania remotely.
    const key="danyaPremiumLocalLog";
    const current=JSON.parse(localStorage.getItem(key)||"[]");
    current.push(event); localStorage.setItem(key,JSON.stringify(current));
    return false;
  }
}
function showModal(){ $("thinkModal").hidden=false; $("closeModal").focus(); }
function hideModal(){ $("thinkModal").hidden=true; }
function showSuccess(){
  hideModal();
  $("successScreen").hidden=false;
  document.body.style.overflow="hidden";
  for(let i=0;i<32;i++){
    const bit=document.createElement("span");
    bit.className="confetti-bit";
    bit.style.cssText=`position:absolute;left:${Math.random()*100}%;top:-12px;width:6px;height:10px;background:${["#e2bd72","#f5eee0","#a9b9cf"][i%3]};transform:rotate(${Math.random()*180}deg);animation:fall ${2+Math.random()*2}s linear ${Math.random()}s forwards`;
    $("successScreen").appendChild(bit);
  }
  const style=document.createElement("style");
  style.textContent="@keyframes fall{to{top:105%;transform:translateY(0) rotate(650deg);opacity:.1}}";
  document.head.appendChild(style);
}
$("yesBtn").addEventListener("click",async()=>{await logChoice("yes","Нажала «Да, продлеваем!»");showSuccess();});
$("thinkBtn").addEventListener("click",async()=>{await logChoice("think","Нажала «Мне нужно подумать»");showModal();});
$("modalYes").addEventListener("click",async()=>{await logChoice("yes_after_prompt","Согласилась после шуточного окна");showSuccess();});
$("stillThink").addEventListener("click",async()=>{await logChoice("still_thinking","После окна решила пока подумать");hideModal();});
$("closeModal").addEventListener("click",hideModal);
$("thinkModal").addEventListener("click",(e)=>{if(e.target===$("thinkModal"))hideModal();});
document.addEventListener("keydown",(e)=>{if(e.key==="Escape")hideModal();});
$("backBtn").addEventListener("click",()=>{ $("successScreen").hidden=true; document.body.style.overflow=""; window.scrollTo({top:0,behavior:"smooth"}); });