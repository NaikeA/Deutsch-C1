(()=>{
'use strict';
const KEY='deutsch-c1-pronunciation-coach-v1';
const DAILY_PAIR_COUNT=5;
const pairs={
 de:[
 ['bieten','bitten'],['Ofen','offen'],['fühlen','füllen'],['Kirche','Kirsche'],['Wahl','Wall'],
 ['Miete','Mitte'],['Hüte','Hütte'],['Beet','Bett'],['Staat','Stadt'],['Bahn','Bann'],
 ['Kamm','kam'],['Stahl','Stall'],['Höhle','Hölle'],['Düne','dünne'],['Kiste','Küste'],
 ['Biss','Bass'],['Bus','Boss'],['Suppe','Sippe'],['Tisch','Tusch'],['Hut','hat'],
 ['Rot','Rat'],['Weg','Weck'],['Sehne','Söhne'],['Segen','Sägen'],['Lehnen','Löhnen'],
 ['Söhne','Sühne'],['Kern','Korn'],['Mitte','Motte'],['Schloss','Schluss'],['Brot','Brut'],
 ['Buch','Bauch'],['Dach','Doch'],['Beeren','Bären'],['kennen','können'],['schon','schön'],
 ['stellen','stillen'],['Schaf','Schiff'],['Hahn','Hohn'],['Sohle','Säule'],['Kohle','Kuhle'],
 ['Rolle','Rille'],['Sack','Sock'],['Riss','Ross'],['Mund','Mond'],['Rost','Rast'],
 ['Sitz','Satz'],['Fluss','Floß'],['Kamm','komm'],['Mann','Mohn'],['Stiel','Stuhl'],
 ['Wand','Wind'],['Vase','Phase'],['Suppe','Puppe'],['Tasse','Tasche'],['Kasse','Gasse'],
 ['Kamm','Lamm'],['Kanne','Tanne'],['Keller','Teller'],['Bier','Tier'],['Hut','Mut'],
 ['Hase','Nase'],['Maus','Haus'],['Buch','Tuch'],['Korn','Horn'],['Kamm','Damm'],
 ['Kern','Gern'],['Kleid','Leid'],['Miete','Niete'],['Wand','Land'],['Wein','Bein'],
 ['Wahl','Mahl'],['Reise','Leise'],['Lippe','Rippe'],['Kuh','Schuh'],['Wissen','Wischen'],
 ['Bahn','Zahn'],['Zahl','Schal'],['Säle','Seele'],['Stühle','Stiele'],['Bühne','Biene'],
 ['Kühl','Kiel'],['Füße','Süße'],['Reisen','Reißen'],['Dose','Rose'],['Seil','Keil'],
 ['Reim','Leim'],['Sinn','Sohn'],['Fisch','Tisch']
 ],
 en:[
 ['ship','sheep'],['bit','beat'],['sit','seat'],['lip','leap'],['fill','feel'],
 ['slip','sleep'],['chip','cheap'],['lick','leak'],['hill','heel'],['fit','feet'],
 ['pull','pool'],['full','fool'],['look','Luke'],['food','foot'],['boot','book'],
 ['cap','cup'],['cat','cut'],['hat','hut'],['bat','but'],['bad','bed'],
 ['man','men'],['pan','pen'],['sat','set'],['bag','beg'],['back','buck'],
 ['match','much'],['hot','hat'],['not','net'],['bet','bat'],['mass','mess'],
 ['pack','peck'],['lack','lick'],['rag','rug'],['fan','fun'],['ran','run'],
 ['bin','bean'],['bid','bead'],['mill','meal'],['list','least'],['wet','wait'],
 ['pen','pain'],['cut','cute'],['bit','bite'],['late','let'],['mate','met'],
 ['seed','said'],['peel','pail'],['pool','pole'],['road','rod'],['fool','fall'],
 ['coat','cot'],['fan','van'],['fine','vine'],['vest','west'],['berry','very'],
 ['wine','vine'],['thin','tin'],['think','sink'],['three','tree'],['thank','tank'],
 ['they','day'],['then','den'],['those','doze'],['thigh','tie'],['seal','zeal'],
 ['sip','zip'],['Sue','zoo'],['price','prize'],['rice','rise'],['safe','save'],
 ['leaf','leave'],['bet','bed'],['coat','code'],['right','light'],['rock','lock'],
 ['pray','play'],['clown','crown'],['fly','fry'],['choke','joke'],['chop','shop'],
 ['batch','bash'],['watch','wash'],['yet','get'],['jeep','cheap'],['goat','coat'],
 ['gate','date'],['came','game'],['pat','bat'],['tie','die'],['pin','bin'],
 ['park','bark'],['cold','gold'],['tall','call'],['lake','rake'],['load','road'],
 ['rice','lice'],['worse','verse'],['veil','wail'],['few','view'],['peace','peas'],
 ['loose','lose'],['bus','buzz'],['thin','sin'],['thick','sick'],['three','free'],
 ['bath','bass'],['math','mass'],['faith','face'],['teeth','tease'],['clue','glue'],
 ['back','pack'],['cap','cab'],['year','gear'],['yet','jet']
 ]
};
const $=id=>document.getElementById(id);
const container=$('pronPairs');
const status=$('pronPairStatus');
const progress=$('pronPairProgress');
const dateInput=$('pronDate');
const todayButton=$('pronToday');
let lang='de';
let voices=[];
const today=()=>new Date().toLocaleDateString('sv-SE');
let selectedDate=today();
let dateManuallySelected=false;
let practiced={};
try{
 const saved=JSON.parse(localStorage.getItem(KEY)||'{}');
 if(saved.lang==='en'||saved.lang==='de')lang=saved.lang;
 if(saved.practiced&&typeof saved.practiced==='object')practiced=saved.practiced;
}catch(error){}
const locale=()=>lang==='de'?'de-DE':'en-US';
const escapeHtml=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
function persist(){
 try{localStorage.setItem(KEY,JSON.stringify({lang,date:selectedDate,practiced}))}catch(error){}
}
function dateOffset(dateString){
 const [year,month,day]=dateString.split('-').map(Number);
 const selected=Date.UTC(year,month-1,day);
 const origin=Date.UTC(2026,0,1);
 return Math.floor((selected-origin)/86400000);
}
function getDailyPairs(){
 const list=pairs[lang];
 const offset=((dateOffset(selectedDate)*DAILY_PAIR_COUNT)%list.length+list.length)%list.length;
 const selected=[],usedWords=new Set();
 for(let step=0;step<list.length&&selected.length<DAILY_PAIR_COUNT;step++){
  const index=(offset+step)%list.length;
  const pair=list[index];
  const wordKeys=pair.map(word=>word.toLocaleLowerCase());
  if(wordKeys.some(word=>usedWords.has(word)))continue;
  wordKeys.forEach(word=>usedWords.add(word));
  selected.push({pair,index});
 }
 return selected;
}
function currentPractised(){
 const key=lang+'|'+selectedDate;
 if(!Array.isArray(practiced[key]))practiced[key]=[];
 return practiced[key];
}
function updateLanguageButtons(){
 document.querySelectorAll('[data-pron-lang]').forEach(button=>{
  const active=button.dataset.pronLang===lang;
  button.classList.toggle('active',active);
  button.setAttribute('aria-pressed',String(active));
 });
}
function render(){
 const daily=getDailyPairs();
 const done=currentPractised();
 if(dateInput)dateInput.value=selectedDate;
 container.innerHTML=daily.map(({pair,index})=>{
  const isDone=done.includes(index);
  return '<div class="pron-pair'+(isDone?' practised':'')+'">'+
   '<strong>'+pair.map(escapeHtml).join(' · ')+'</strong>'+
   '<span class="pron-pair-buttons">'+
    '<button type="button" data-pair="'+index+'" data-word="0" aria-label="Wort 1: '+escapeHtml(pair[0])+' anhören">▶ <span>1</span></button>'+
    '<button type="button" data-pair="'+index+'" data-word="1" aria-label="Wort 2: '+escapeHtml(pair[1])+' anhören">▶ <span>2</span></button>'+
    '<button type="button" class="pron-done-button" data-practised="'+index+'" aria-pressed="'+String(isDone)+'">'+(isDone?'✓ Geübt':'Geübt?')+'</button>'+
   '</span>'+
  '</div>';
 }).join('');
 updateLanguageButtons();
 const uniqueWords=new Set(daily.flatMap(item=>item.pair)).size;
 const countElement=$('pronPairCount');
 if(countElement)countElement.textContent=DAILY_PAIR_COUNT+' Wortpaare · '+uniqueWords+' Wörter heute';
 const completed=daily.filter(item=>done.includes(item.index)).length;
 if(progress)progress.textContent=completed+' von '+DAILY_PAIR_COUNT+' Paaren geübt';
 if(completed===DAILY_PAIR_COUNT){
  status.textContent=lang==='de'?'Alle fünf Minimalpaare für diesen Tag sind geübt. Sehr gut!':'All five minimal pairs for this day are practised. Well done!';
 }else{
  status.textContent=lang==='de'
   ?'Höre beide Wörter an und markiere das Paar anschließend als geübt.'
   :'Listen to both words, then mark the pair as practised.';
 }
}
function populateVoices(){
 if(!('speechSynthesis'in window))return;
 voices=window.speechSynthesis.getVoices();
}
function speak(word){
 if(!('speechSynthesis'in window)||!window.SpeechSynthesisUtterance){
  status.textContent='Audio playback is not available in this browser.';
  return;
 }
 window.speechSynthesis.cancel();
 const utterance=new window.SpeechSynthesisUtterance(word);
 utterance.lang=locale();
 utterance.rate=0.88;
 const matching=voices.filter(voice=>(voice.lang||'').toLowerCase().startsWith(lang));
 if(matching.length)utterance.voice=matching[0];
 utterance.onstart=()=>{status.textContent='Playing: '+word};
 utterance.onend=()=>{status.textContent='Played: '+word+'. Now repeat it aloud.'};
 utterance.onerror=()=>{status.textContent='Playback failed. Please check the browser audio settings.'};
 window.speechSynthesis.speak(utterance);
}
document.querySelectorAll('[data-pron-lang]').forEach(button=>{
 button.addEventListener('click',()=>{
  lang=button.dataset.pronLang;
  persist();
  if('speechSynthesis'in window)window.speechSynthesis.cancel();
  render();
 });
});
if(dateInput){
 dateInput.addEventListener('change',()=>{
  if(!dateInput.value)return;
  selectedDate=dateInput.value;
  dateManuallySelected=selectedDate!==today();
  persist();
  render();
 });
}
if(todayButton){
 todayButton.addEventListener('click',()=>{
  selectedDate=today();
  dateManuallySelected=false;
  persist();
  render();
 });
}
container.addEventListener('click',event=>{
 const practiseButton=event.target.closest('button[data-practised]');
 if(practiseButton){
  const index=Number(practiseButton.dataset.practised);
  const done=currentPractised();
  practiced[lang+'|'+selectedDate]=done.includes(index)?done.filter(value=>value!==index):[...done,index];
  persist();
  render();
  return;
 }
 const button=event.target.closest('button[data-pair][data-word]');
 if(!button)return;
 const pair=pairs[lang][Number(button.dataset.pair)];
 const word=pair?.[Number(button.dataset.word)];
 if(word)speak(word);
});
if('speechSynthesis'in window){
 populateVoices();
 window.speechSynthesis.onvoiceschanged=populateVoices;
}
function syncDailyDate(){
 const current=today();
 if(dateManuallySelected||selectedDate===current)return;
 selectedDate=current;persist();render()
}
window.addEventListener('focus',syncDailyDate);
window.addEventListener('pageshow',syncDailyDate);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncDailyDate()});
setInterval(syncDailyDate,60000);
render();
window.addEventListener('pagehide',()=>{
 if('speechSynthesis'in window)window.speechSynthesis.cancel();
});
})();