const $=id=>document.getElementById(id);
const state={scene:"room",sound:false,started:false,found:new Set(JSON.parse(localStorage.getItem("mwFound")||"[]")),daisies:Number(localStorage.getItem("mwDaisies")||0),weather:"sun",line:0,audio:null,toastTimer:null,visited:new Set(["room"]),guitarSequence:[]};
const story={
 start:{speaker:"Рассказчик",chapter:"Глава 1 · Тихий вечер",text:"В комнате тихо. Солнечный свет медленно ползёт по полу, а на столе остывает чай.",choices:[["Осмотреться","look"],["Подойти к окну","window"],["Пожалуй, сначала чай","tea"]]},
 look:{speaker:"Рассказчик",text:"Кажется, здесь можно провести целый день и всё равно находить что-то новое. Интересно, с чего начать?",choices:[["Посмотреть в окно","window"],["Заглянуть к книгам","books"],["Найти что-нибудь вкусное","tea"]]},
 window:{speaker:"Аля?",text:"У окна особенно хорошо. За стеклом тихий двор, деревья чуть покачиваются от ветра. Кажется, погода сегодня располагает к прогулке.",choices:[["Посмотреть на улицу поближе","windowView"],["Солнечно — можно выйти","garden"],["Остаться дома и включить дождь","rain"],["Вернуться в комнату","room"]]},
 windowView:{speaker:"Рассказчик",text:"Вдалеке виднеются крыши домов. На подоконнике лежит маленькая открытка с нарисованной Францией.",choices:[["Взять открытку","travel"],["Ещё немного посмотреть","windowStay"],["Назад","window"]]},
 windowStay:{speaker:"Рассказчик",text:"Можно просто постоять здесь ещё минутку. Иногда это и есть лучший план.",choices:[["Вернуться","room"],["Открыть окно","garden"]]},
 tea:{speaker:"Рассказчик",text:"На столе две кружки. Одна для чая, другая — для горячего шоколада. Сложнейший выбор дня.",choices:[["Заварить чай 🍵","makeTea"],["Горячий шоколад 🍫","makeChoco"],["Вернуться","room"]]},
 books:{speaker:"Рассказчик",text:"На полке стоят книги, несколько старых журналов и блокнот с загнутым уголком. Между страниц спрятана закладка.",choices:[["Достать закладку","bookmark"],["Полистать блокнот","notebook"],["Назад","room"]]},
 flowers:{speaker:"Рассказчик",text:"На столе стоят ромашки. Некоторые уже раскрылись, а одна будто повернулась к солнечному свету.",choices:[["Собрать ромашку","pickFlower"],["Поставить букет в вазу","vase"],["Назад","room"]]},
 guitar:{speaker:"Рассказчик",text:"Гитара прислонена к книжному шкафу. На корпусе видны небольшие царапинки — похоже, на ней уже играли.",choices:[["Попробовать струны","guitarPlay"],["Сыграть короткую мелодию","guitarTune"],["Пока оставить","room"]]},
 travel:{speaker:"Рассказчик",text:"На открытке написано: «Однажды обязательно». Кажется, это хорошее направление для маленького путешествия.",choices:[["Улочки Парижа","cafe"],["Цветочный Прованс","garden"],["Положить открытку обратно","room"]]},
 garden:{speaker:"Рассказчик",chapter:"Глава 2 · Немного свежего воздуха",text:"На улице тепло. Воздух пахнет травой и цветами, а неподалёку виднеется маленькая полянка ромашек.",choices:[["Собрать ромашки","pickGarden"],["Пройтись ещё немного","gardenWalk"],["Зайти в кафе","cafe"],["Вернуться домой","room"]]},
 gardenWalk:{speaker:"Рассказчик",text:"Дорожка ведёт к небольшому саду. Кажется, здесь можно задержаться надолго.",choices:[["К полянке ромашек","pickGarden"],["В уютное кафе","cafe"],["Назад","garden"]]},
 cafe:{speaker:"Рассказчик",chapter:"Глава 3 · Маленькое кафе",text:"Небольшое кафе на тихой улочке. За окном неспешно проходят люди, а внутри пахнет выпечкой и кофе.",choices:[["Посмотреть меню","cafeMenu"],["Взять столик у окна","cafeWindow"],["Вернуться домой","room"]]},
 cafeMenu:{speaker:"Бариста",text:"Сегодня есть чай, горячий шоколад и кое-что вкусное к ним. Десерты, правда, не всем нужны — можно просто взять напиток.",choices:[["Чай, пожалуйста","cafeTea"],["Горячий шоколад","cafeChoco"],["Спасибо, я просто посмотрю","cafe"]]},
 cafeWindow:{speaker:"Рассказчик",text:"За окном город живёт своей жизнью. На столике лежит маленькая карточка с ромашкой.",choices:[["Забрать карточку","cafeCard"],["Посидеть ещё","cafeSit"],["Вернуться","cafe"]]},
 cafeSit:{speaker:"Рассказчик",text:"Музыка негромко играет на фоне. Никуда не нужно торопиться. Хороший план.",choices:[["Вернуться к меню","cafeMenu"],["Пойти гулять","garden"],["Домой","room"]]}
};
const actionToStory={window:"window",tea:"tea",books:"books",flowers:"flowers",guitar:"guitar",travel:"travel"};
function updateFound(id){if(!state.found.has(id)){state.found.add(id);localStorage.setItem("mwFound",JSON.stringify([...state.found]));toast("Новая находка сохранена ✧");}}
function toast(t){const el=$("toast");el.textContent=t;el.classList.add("show");clearTimeout(state.toastTimer);state.toastTimer=setTimeout(()=>el.classList.remove("show"),1900);}
function setLine(key){const item=story[key];if(!item)return;state.line=key;$("speakerName").textContent=item.speaker;$("sceneProgress").textContent=item.chapter||({window:"Глава 1 · У окна",garden:"Глава 2 · Сад",cafe:"Глава 3 · Кафе"}[state.scene]||"Глава 1 · Тихий вечер");typeText(item.text);renderChoices(item.choices||[]);}
function typeText(text){const el=$("subtitleText");el.textContent="";let i=0;const tick=()=>{if(i<text.length){el.textContent+=text[i++];state.typeTimer=setTimeout(tick,13);}};clearTimeout(state.typeTimer);tick();}
function renderChoices(choices){const layer=$("choiceLayer");layer.innerHTML="";choices.forEach(([label,action],i)=>{const b=document.createElement("button");b.className="choice-bubble"+(i===choices.length-1?" secondary":"");b.textContent=label;b.addEventListener("click",()=>choose(action));layer.appendChild(b);});}
function moveCharacter(position){const c=$("character");c.classList.add("walking");c.classList.remove("at-window","at-tea","at-books","at-flowers","at-guitar","at-suitcase");if(position)c.classList.add("at-"+position);setTimeout(()=>c.classList.remove("walking"),720);}
function setScene(name){state.scene=name;state.visited.add(name);const sc=$("scene");sc.className="scene scene-"+name;$("locationLabel").textContent=({room:"КОМНАТА · 16:40",window:"ЗА ОКНОМ · ТЁПЛЫЙ ВЕЧЕР",garden:"САД · СОЛНЕЧНЫЙ ДЕНЬ",cafe:"МАЛЕНЬКОЕ КАФЕ · ПАРИЖ"}[name]||"МАЛЕНЬКИЙ МИР");document.querySelectorAll(".menu-pill").forEach(b=>b.classList.toggle("active",b.dataset.go===name));const isRoom=name==="room";document.querySelectorAll(".scene-hotspot").forEach(b=>b.hidden=!isRoom);$("returnRoom").hidden=isRoom;moveCharacter(name==="window"?"window":name==="garden"?"flowers":name==="cafe"?"tea":null);}
function choose(action){
  if(action==="room"){setScene("room");setLine("look");return;}
  if(action==="window"){setScene("window");moveCharacter("window");setLine("window");return;}
  if(action==="windowView"){setLine("windowView");return;}
  if(action==="windowStay"){setLine("windowStay");return;}
  if(action==="rain"){const sc=$("scene");sc.classList.add("rainy");$("subtitleText").textContent="За окном начинается тихий дождь. Кажется, теперь самое время остаться дома, устроиться поудобнее и заварить чай.";renderChoices([["Приготовить чай","tea"],["Послушать дождь","windowStay"],["Вернуться","room"]]);return;}
  if(action==="garden"){setScene("garden");setLine("garden");return;}
  if(action==="gardenWalk"){setLine("gardenWalk");return;}
  if(action==="cafe"){setScene("cafe");setLine("cafe");return;}
  if(action==="cafeMenu"){setLine("cafeMenu");return;}
  if(action==="cafeWindow"){setLine("cafeWindow");return;}
  if(action==="cafeSit"){setLine("cafeSit");return;}
  if(action==="travel"){updateFound("travel");setLine("travel");return;}
  if(action==="look"){setScene("room");setLine("look");return;}
  if(action==="tea"){moveCharacter("tea");setLine("tea");updateFound("tea");return;}
  if(action==="books"){moveCharacter("books");setLine("books");updateFound("books");return;}
  if(action==="flowers"){moveCharacter("flowers");setLine("flowers");updateFound("flowers");return;}
  if(action==="guitar"){moveCharacter("guitar");setLine("guitar");updateFound("guitar");return;}
  if(action==="makeTea"||action==="cafeTea"){playCup();setLine("teaDone");$("subtitleText").textContent="Чай готов. Тёплая кружка в ладонях, лёгкий аромат и ощущение, что вечер удался. 🍵";renderChoices([["Посидеть ещё","tea"],["Вернуться в комнату","room"]]);return;}
  if(action==="makeChoco"||action==="cafeChoco"){playCup();$("subtitleText").textContent="Горячий шоколад готов. Густой, ароматный и очень уютный. 🍫";renderChoices([["Насладиться напитком","tea"],["Вернуться","room"]]);return;}
  if(action==="bookmark"){updateFound("books");$("subtitleText").textContent="На закладке написано: «Ещё одна серия — и точно спать». Мы оба знаем, насколько это обещание ненадёжно 😄";renderChoices([["Улыбнуться и убрать закладку","books"],["Назад","room"]]);return;}
  if(action==="notebook"){$("subtitleText").textContent="В блокноте несколько пустых страниц и одна запись: «Не забыть научиться играть на гитаре». Похоже, у этой мечты есть место в истории.";renderChoices([["Закрыть блокнот","books"],["Назад","room"]]);return;}
  if(action==="pickFlower"||action==="pickGarden"){state.daisies++;localStorage.setItem("mwDaisies",state.daisies);updateFound("flowers");playTone(740,.12);$("subtitleText").textContent="Одна ромашка отправляется в букет. Теперь в нём "+state.daisies+" "+(state.daisies===1?"цветок":"цветка")+". 🌼";renderChoices([["Собрать ещё","pickFlower"],["Поставить в вазу","vase"],["Достаточно на сегодня","room"]]);return;}
  if(action==="vase"){$("subtitleText").textContent="Букет занял своё место на столе. Комната стала чуточку уютнее.";renderChoices([["Полюбоваться","flowers"],["Вернуться","room"]]);return;}
  if(action==="guitarPlay"){renderGuitarChoices();$("subtitleText").textContent="Коснись струны. Каждая звучит по-своему — попробуй несколько.";return;}
  if(action==="guitarTune"){state.guitarSequence=[];renderTuneChoices();$("subtitleText").textContent="Попробуй повторить простую последовательность: ми — соль — си. Нажимай на струны в нужном порядке.";return;}
  if(action.startsWith("string")){const n=Number(action.slice(6));pluckString(n);state.guitarSequence.push(n);if(state.guitarSequence.length>=3){const ok=state.guitarSequence.slice(-3).join(",")==="1,4,5";$("subtitleText").textContent=ok?"Получилось! Маленькая мелодия прозвучала очень даже мило. 🎶":"Неплохо! Это уже похоже на собственную мелодию. Попробуем ещё раз?";renderChoices([["Повторить мелодию","guitarTune"],["Просто поиграть","guitarPlay"],["Положить гитару","room"]]);}return;}
  if(action==="cafeCard"){updateFound("postcard");$("subtitleText").textContent="На карточке нарисована ромашка и написано: «Пусть в каждом дне будет что-то хорошее».";renderChoices([["Оставить себе","cafeSit"],["Пойти дальше","garden"]]);return;}
  if(action==="dream"){$("subtitleText").textContent="Пока это только открытка. Но иногда именно с таких мелочей начинаются большие планы.";renderChoices([["Вернуться","room"]]);return;}
}
function renderGuitarChoices(){renderChoices([["Струна 1","string1"],["Струна 2","string2"],["Струна 3","string3"],["Струна 4","string4"],["Струна 5","string5"],["Струна 6","string6"],["Назад","room"]]);}
function renderTuneChoices(){renderChoices([["Ми","string1"],["Соль","string4"],["Си","string5"],["Начать заново","guitarTune"],["Назад","room"]]);}
function ensureAudio(){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;state.audio=state.audio||new AC();if(state.audio.state==="suspended")state.audio.resume();return state.audio;}
function pluckString(n){if(!state.sound)return;const ctx=ensureAudio();if(!ctx)return;const freqs=[82.41,110,146.83,196,246.94,329.63];const freq=freqs[n-1]||196;const period=Math.max(2,Math.floor(ctx.sampleRate/freq));const buffer=ctx.createBuffer(1,period,ctx.sampleRate);const data=buffer.getChannelData(0);for(let i=0;i<period;i++)data[i]=(Math.random()*2-1)*(0.65+0.35*Math.random());const source=ctx.createBufferSource();source.buffer=buffer;source.loop=true;const damping=ctx.createBiquadFilter();damping.type="lowpass";damping.frequency.value=1050;damping.Q.value=.25;const delay=ctx.createDelay(.05);delay.delayTime.value=1/freq;const feedback=ctx.createGain();feedback.gain.value=.72;const body=ctx.createBiquadFilter();body.type="peaking";body.frequency.value=180;body.Q.value=.7;body.gain.value=1;const envelope=ctx.createGain();const now=ctx.currentTime;envelope.gain.setValueAtTime(.0001,now);envelope.gain.exponentialRampToValueAtTime(.075,now+.012);envelope.gain.exponentialRampToValueAtTime(.0001,now+.85);feedback.gain.setValueAtTime(.72,now);feedback.gain.setTargetAtTime(.01,now+.45,.07);source.connect(damping);damping.connect(delay);delay.connect(feedback);feedback.connect(damping);delay.connect(body);body.connect(envelope);envelope.connect(ctx.destination);source.start(now);source.stop(now+.9);setTimeout(()=>{try{source.disconnect();damping.disconnect();delay.disconnect();feedback.disconnect();body.disconnect();envelope.disconnect();}catch(e){}},1100);}
function playTone(freq,duration=.18){if(!state.sound)return;const ctx=ensureAudio();if(!ctx)return;const osc=ctx.createOscillator(),gain=ctx.createGain();osc.type="triangle";osc.frequency.value=freq;gain.gain.setValueAtTime(.0001,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.06,ctx.currentTime+.015);gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+duration);osc.connect(gain);gain.connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+duration+.02);}
function playCup(){playTone(560,.12);setTimeout(()=>playTone(720,.1),130);}
function openGift(){ $("gameScreen").hidden=true;$("giftScene").hidden=false;}
function closeGift(){ $("giftScene").hidden=true;$("gameScreen").hidden=false;}
function toggleFullscreen(){const el=$("game");if(!document.fullscreenElement){el.requestFullscreen?.().catch(()=>{});}else document.exitFullscreen?.();}
$("startGame").addEventListener("click",()=>{$("titleScreen").hidden=true;$("gameScreen").hidden=false;state.started=true;setScene("room");setLine("start");});
document.querySelectorAll(".scene-hotspot").forEach(b=>b.addEventListener("click",()=>choose(b.dataset.action)));
document.querySelectorAll(".menu-pill").forEach(b=>b.addEventListener("click",()=>choose(b.dataset.go)));
$("returnRoom").addEventListener("click",()=>choose("room"));
$("nextLine").addEventListener("click",()=>{if(state.line==="start")setLine("look");else if(state.line==="look")setLine("window");else setLine("look");});
$("soundButton").addEventListener("click",()=>{state.sound=!state.sound;$("soundButton").textContent=state.sound?"♫":"♪";if(state.sound){playTone(523);toast("Звук включён");}else toast("Звук выключен");});
$("fullscreenButton").addEventListener("click",toggleFullscreen);
$("giftButton").addEventListener("click",openGift);$("closeGift").addEventListener("click",closeGift);
document.addEventListener("keydown",e=>{if(e.key==="Escape"&& !$("giftScene").hidden)closeGift();if(e.key===" "&&state.started&&!$("giftScene").hidden){e.preventDefault();}});
let lastTouchEnd=0;document.addEventListener("touchend",e=>{const now=Date.now();if(now-lastTouchEnd<=300)e.preventDefault();lastTouchEnd=now;},{passive:false});
document.addEventListener("gesturestart",e=>e.preventDefault(),{passive:false});
setLine("start");
