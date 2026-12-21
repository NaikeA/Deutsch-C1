(()=>{
'use strict';
const KEY='deutsch-c1-pronunciation-coach-v1';
const pairs={
 de:[
  ['bieten','bitten'],
  ['Ofen','offen'],
  ['fühlen','füllen'],
  ['Kirche','Kirsche'],
  ['Wahl','Wall']
 ],
 en:[
  ['ship','sheep'],
  ['live','leave'],
  ['full','fool'],
  ['fan','van'],
  ['west','vest']
 ]
};
const $=id=>document.getElementById(id);
const container=$('pronPairs');
const status=$('pronPairStatus');
let lang='de';
let voices=[];
try{
 const saved=JSON.parse(localStorage.getItem(KEY)||'{}');
 if(saved.lang==='en'||saved.lang==='de')lang=saved.lang;
}catch(error){}
const locale=()=>lang==='de'?'de-DE':'en-US';
const escapeHtml=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
function updateLanguageButtons(){
 document.querySelectorAll('[data-pron-lang]').forEach(button=>{
  const active=button.dataset.pronLang===lang;
  button.classList.toggle('active',active);
  button.setAttribute('aria-pressed',String(active));
 });
}
function render(){
 container.innerHTML=pairs[lang].map((pair,index)=>(
  '<div class="pron-pair">'+
   '<strong>'+pair.map(escapeHtml).join(' · ')+'</strong>'+
   '<span class="pron-pair-buttons">'+
    '<button type="button" data-pair="'+index+'" data-word="0" aria-label="Wort 1: '+escapeHtml(pair[0])+' anhören">▶ <span>1</span></button>'+
    '<button type="button" data-pair="'+index+'" data-word="1" aria-label="Wort 2: '+escapeHtml(pair[1])+' anhören">▶ <span>2</span></button>'+
   '</span>'+
  '</div>'
 )).join('');
 updateLanguageButtons();
 status.textContent=lang==='de'
  ?'Wähle die Wiedergabe für Wort 1 oder Wort 2 und sprich beide anschließend selbst aus.'
  :'Choose word 1 or word 2 to listen, then practise saying both words yourself.';
}
function populateVoices(){
 if(!('speechSynthesis'in window))return;
 voices=window.speechSynthesis.getVoices();
}
function speak(word,button){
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
  try{localStorage.setItem(KEY,JSON.stringify({lang}))}catch(error){}
  if('speechSynthesis'in window)window.speechSynthesis.cancel();
  render();
 });
});
container.addEventListener('click',event=>{
 const button=event.target.closest('button[data-pair][data-word]');
 if(!button)return;
 const pair=pairs[lang][Number(button.dataset.pair)];
 const word=pair?.[Number(button.dataset.word)];
 if(word)speak(word,button);
});
if('speechSynthesis'in window){
 populateVoices();
 window.speechSynthesis.onvoiceschanged=populateVoices;
}
render();
window.addEventListener('pagehide',()=>{
 if('speechSynthesis'in window)window.speechSynthesis.cancel();
});
})();