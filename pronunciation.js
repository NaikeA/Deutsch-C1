(()=>{'use strict';
const KEY='deutsch-c1-pronunciation-coach-v1';
const plans=[
['Klang-Grundlagen','Vokale und Konsonanten bewusst wahrnehmen.','Höre Gegensätze, bilde Laute langsam und achte auf die Mundstellung.'],
['Vokale und Kontraste','Lange/kurze Vokale und klare Vokalqualität.','Vergleiche ähnliche Wörter und halte die Vokallänge bewusst stabil.'],
['Konsonanten','Reibelaute, Verschlusslaute und Konsonantenfolgen.','Übe schwierige Lautverbindungen in Wörtern und kurzen Sätzen.'],
['Wortakzent','Betonte Silben und verständliche Wortformen.','Markiere die betonte Silbe und sprich den Rest leichter.'],
['Satzakzent','Wichtige Wörter hervorheben.','Betone die Information, die für deine Aussage entscheidend ist.'],
['Satzmelodie','Aussage, Frage und Hervorhebung.','Achte auf den Verlauf der Stimme und sinnvolle Pausen.'],
['Verbundenes Sprechen','Wortgruppen flüssig verbinden.','Sprich in Sinnabschnitten statt Wort für Wort.'],
['Tempo und Pausen','Kontrolliertes, gut verständliches Sprechtempo.','Halte kurze Pausen an Gedanken- und Satzgrenzen.'],
['Spontanes Sprechen','Freies Sprechen ohne Ablesen.','Erkläre einen vertrauten Sachverhalt in eigenen Worten.'],
['Berufliche Kommunikation','Meetings und technische Erklärungen.','Fasse ein technisches Problem strukturiert und verständlich zusammen.'],
['Präsentation und Interview','Längere Beiträge klar gliedern.','Übe Einleitung, Kernbotschaft, Begründung und Abschluss.'],
['Transfer und Stabilisierung','Verständlichkeit im Alltag und Beruf.','Vergleiche neue Aufnahmen mit deinem Ausgangspunkt und wiederhole deine persönlichen Schwerpunkte.']
];
const samples={
de:[
['Guten Morgen. Wie geht es Ihnen?','Sprich die Wörter in Sinnabschnitten und artikuliere die Endungen deutlich.'],
['Ich möchte den technischen Hintergrund kurz erläutern.','Betone den Informationskern und vermeide gleichmäßige Betonung jedes Wortes.'],
['Die Messungen zeigen eine deutliche Abweichung vom erwarteten Verhalten.','Setze eine kleine Pause nach „zeigen“ und halte den Satzfluss ruhig.'],
['Wir müssen die Randbedingungen zunächst genauer überprüfen.','Sprich „zunächst“ und „überprüfen“ deutlich, ohne die Silben zu verschlucken.'],
['Könnten Sie bitte die letzte Aussage etwas genauer erklären?','Lass die Frageintonation natürlich steigen, ohne jedes Wort gleich stark zu betonen.']
],
en:[
['Good morning. How are you today?','Keep the sentence in two natural thought groups; avoid stressing every word.'],
['I would like to briefly explain the technical background.','Give the main information words more prominence than the small grammatical words.'],
['The measurements show a significant deviation from the expected behaviour.','Pause lightly after „show“ and keep the rhythm steady.'],
['We need to review the boundary conditions before proceeding.','Keep the consonants clear and group the sentence around its meaning.'],
['Could you clarify the last point for me, please?','Use a natural question contour without making every syllable equally prominent.']
]};
const pairs={de:[['bieten','bitten'],['Ofen','offen'],['fühlen','füllen'],['Kirche','Kirsche'],['Wahl','Wall']],en:[['ship','sheep'],['live','leave'],['think','this'],['full','fool'],['west','vest']]};
const $=id=>document.getElementById(id);
let data={lang:'de',startDate:new Date().toISOString().slice(0,10),history:[],notes:{de:'',en:''},week:1};
try{data={...data,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch(e){}
let recorder=null,recordedUrl=null,recordedBlob=null,stream=null,recognition=null,recording=false,voices=[];
const today=()=>new Date().toISOString().slice(0,10);
const weekNow=()=>Math.min(12,Math.max(1,Math.floor((Date.now()-new Date(data.startDate+'T12:00:00').getTime())/604800000)+1));
const save=()=>localStorage.setItem(KEY,JSON.stringify(data));
const langCode=()=>data.lang==='de'?'de-DE':'en-US';
const sample=()=>samples[data.lang][(weekNow()-1)%samples[data.lang].length];
const safeText=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function render(){
 const w=weekNow(),p=plans[w-1],s=sample();
 $('pronStreak').textContent=new Set(data.history.map(x=>x.date)).size;
 $('pronPhaseTitle').textContent='Woche '+w+' · '+p[0];$('pronWeekLabel').textContent='Woche '+w+' / 12';$('pronWeekProgress').style.width=(w/12*100)+'%';$('pronPhaseText').textContent=p[1];
 $('pronTodayTitle').textContent='Deine 30-Minuten-Einheit';$('pronTodayFocus').textContent=p[2];
 $('pronExerciseTitle').textContent=p[0];$('pronExerciseIntro').textContent=p[2];$('pronTarget').textContent=s[0];$('pronTargetTip').textContent=s[1];
 $('pronTarget').lang=langCode();$('pronSessions').textContent=data.history.filter(x=>x.lang===data.lang).length;
 $('pronMinutes').textContent=data.history.filter(x=>x.lang===data.lang).reduce((a,x)=>a+(x.minutes||30),0);
 const ratings=data.history.filter(x=>x.lang===data.lang&&x.rating).map(x=>x.rating);$('pronScore').textContent=ratings.length?(ratings.reduce((a,b)=>a+b,0)/ratings.length).toFixed(1)+'/5':'–';
 $('pronNotes').value=data.notes[data.lang]||'';
 document.querySelectorAll('[data-pron-lang]').forEach(b=>b.classList.toggle('active',b.dataset.pronLang===data.lang));
 $('pronPairs').innerHTML=pairs[data.lang].map((pair,i)=>'<div class="pron-pair"><strong>'+pair.map(safeText).join(' · ')+'</strong><span><button type="button" data-pair="'+i+'" data-word="0">▶ 1</button> <button type="button" data-pair="'+i+'" data-word="1">▶ 2</button></span></div>').join('');
 $('pronRoadmap').innerHTML=plans.map((plan,i)=>'<div class="pron-week '+(i+1===w?'current':'')+'"><strong>Woche '+(i+1)+'</strong><span>'+safeText(plan[0])+'</span><span>'+safeText(plan[1])+'</span></div>').join('');
 const rows=[...data.history].reverse().slice(0,8);
 $('pronHistory').innerHTML=rows.length?rows.map(x=>'<div class="pron-history-row"><strong>'+safeText(x.date)+'</strong><span>'+(x.lang==='de'?'Deutsch':'English')+' · '+safeText(x.title||'Übung')+'</span><b>'+(x.rating?x.rating+'/5':'–')+'</b></div>').join(''):'<p class="pron-muted">Noch keine Einheiten gespeichert.</p>';
}
function setLang(lang){data.lang=lang;save();$('pronTranscript').value='';document.querySelectorAll('[data-pron-check]').forEach(x=>x.checked=false);render();populateVoices()}
function speak(text,rate=1){
 if(!('speechSynthesis'in window)){$('pronRecordStatus').textContent='Sprachausgabe ist in diesem Browser nicht verfügbar.';return}
 speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=langCode();u.rate=rate;
 const selected=$('pronVoice').value;const v=voices.find(x=>x.name===selected);if(v)u.voice=v;
 u.onstart=()=>$('pronRecordStatus').textContent='Referenz wird abgespielt …';u.onend=()=>$('pronRecordStatus').textContent='Referenz beendet.';u.onerror=()=>$('pronRecordStatus').textContent='Die ausgewählte Stimme konnte nicht abgespielt werden.';
 speechSynthesis.speak(u)
}
function populateVoices(){
 if(!('speechSynthesis'in window))return;
 voices=speechSynthesis.getVoices();const matches=voices.filter(v=>(v.lang||'').toLowerCase().startsWith(data.lang==='de'?'de':'en'));
 $('pronVoice').innerHTML='<option value="">Systemstandard ('+(data.lang==='de'?'Deutsch':'English')+')</option>'+matches.map(v=>'<option value="'+safeText(v.name)+'">'+safeText(v.name)+' · '+safeText(v.lang)+'</option>').join('');
}
function cleanup(){if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}}
async function startRecording(){
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){$('pronRecordStatus').textContent='Audioaufnahme wird auf diesem Gerät/Browser nicht unterstützt. Nutze HTTPS oder die installierte App.';return}
 try{
  stream=await navigator.mediaDevices.getUserMedia({audio:true});const types=['audio/webm;codecs=opus','audio/webm','audio/mp4'];const mime=types.find(t=>MediaRecorder.isTypeSupported?.(t));
  recorder=new MediaRecorder(stream,mime?{mimeType:mime}:undefined);const chunks=[];
  recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
  recorder.onstop=()=>{recordedBlob=new Blob(chunks,{type:recorder.mimeType||'audio/webm'});if(recordedUrl)URL.revokeObjectURL(recordedUrl);recordedUrl=URL.createObjectURL(recordedBlob);$('pronPlayRecording').disabled=false;$('pronRecordStatus').textContent='Aufnahme bereit. Höre sie an und vergleiche sie mit dem Referenzbeispiel.';cleanup()};
  recorder.start();recording=true;$('pronRecord').textContent='■ Aufnahme beenden';$('pronRecordStatus').textContent='Aufnahme läuft …';
 }catch(e){$('pronRecordStatus').textContent='Mikrofonzugriff verweigert oder nicht verfügbar. Bitte Browserberechtigung prüfen.';cleanup()}
}
function stopRecording(){if(recorder&&recording){recorder.stop();recording=false;$('pronRecord').textContent='● Aufnahme starten'}}
function startRecognition(){
 const API=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!API){$('pronRecordStatus').textContent='Spracherkennung wird in diesem Browser nicht unterstützt. Du kannst deinen Text manuell eintragen.';return}
 recognition=new API();recognition.lang=langCode();recognition.interimResults=false;recognition.maxAlternatives=1;
 recognition.onresult=e=>{$('pronTranscript').value=e.results[0][0].transcript;$('pronRecordStatus').textContent='Erkannter Text eingefügt. Bitte kontrolliere ihn selbst.'};
 recognition.onerror=()=>{$('pronRecordStatus').textContent='Spracherkennung fehlgeschlagen oder nicht verfügbar.'};
 recognition.start();$('pronRecordStatus').textContent='Spracherkennung hört zu …'
}
function complete(){
 const checks=[...document.querySelectorAll('[data-pron-check]')].filter(x=>x.checked).length;
 data.history.push({date:today(),lang:data.lang,title:plans[weekNow()-1][0],rating:+$('pronRating').value,checks,minutes:30,transcript:$('pronTranscript').value.trim()});
 save();$('pronSaveStatus').textContent='Einheit gespeichert ✓';render();
}
document.querySelectorAll('[data-pron-lang]').forEach(b=>b.addEventListener('click',()=>setLang(b.dataset.pronLang)));
$('pronListen').addEventListener('click',()=>speak($('pronTarget').textContent,+$('pronRate').value));
$('pronStop').addEventListener('click',()=>{speechSynthesis?.cancel?.();$('pronRecordStatus').textContent='Wiedergabe gestoppt.'});
$('pronRecord').addEventListener('click',()=>recording?stopRecording():startRecording());
$('pronPlayRecording').addEventListener('click',()=>{if(recordedUrl){const a=new Audio(recordedUrl);a.play()}});
$('pronRecognize').addEventListener('click',startRecognition);
$('pronComplete').addEventListener('click',complete);
$('pronRating').addEventListener('input',()=>{$('pronRatingValue').textContent=$('pronRating').value+' / 5'});
$('pronSaveNotes').addEventListener('click',()=>{data.notes[data.lang]=$('pronNotes').value;save();$('pronNotesStatus').textContent='Notiz gespeichert ✓'});
$('pronExport').addEventListener('click',()=>{const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='pronunciation-coach-progress.json';a.click();URL.revokeObjectURL(url)});
$('pronPairs').addEventListener('click',e=>{const b=e.target.closest('[data-pair]');if(!b)return;const word=pairs[data.lang][+b.dataset.pair][+b.dataset.word];speak(word,1)});
if('speechSynthesis'in window){populateVoices();speechSynthesis.onvoiceschanged=populateVoices}
render();window.addEventListener('pagehide',()=>{stopRecording();cleanup();speechSynthesis?.cancel?.()});
})();