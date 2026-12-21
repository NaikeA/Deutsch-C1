const KEY='deutsch-c1-tracker-v1';
const WRITING_KEY='deutsch-c1-writing-v1';
const MEMORY_CORRECTED_HEIGHT_KEY='deutsch-c1-memory-corrected-height-v1';
const MEMORY_ORIGINAL_HEIGHT_KEY='deutsch-c1-memory-original-height-v1';
const VERB_KEY='deutsch-c1-verbs-v1';
const VERB_BOOKMARKS_KEY='deutsch-c1-verb-bookmarks-v1';
const VERB_BOOKMARK_COUNT_KEY='deutsch-c1-verb-bookmark-count-v1';
const VERB_COUNT_KEY='deutsch-c1-verb-count-v1';
const ARTICLE_KEY='deutsch-c1-articles-v1';
const ARTICLE_MISTAKES_KEY='deutsch-c1-article-mistakes-v1';
const CASE_KEY='deutsch-c1-cases-v1';
const CASE_COUNT_KEY='deutsch-c1-case-count-v1';
const CORRECTION_KEY='deutsch-c1-corrections-v1';
const ERROR_LOG_KEY='deutsch-c1-error-log-v1';
const LAB_KEY='deutsch-c1-error-lab-v1';
const NOTES_KEY='deutsch-c1-notes-v1';
const VIEW_KEY='deutsch-c1-active-view-v1';
const LISTENING_KEY='deutsch-c1-listening-v2';
const LISTENING_VOICE_KEY='deutsch-c1-listening-voice-v1';
const PRONUNCIATION_MODE_KEY='deutsch-c1-pronunciation-mode-v1';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const defaults={skills:{Grammatik:0,Sprechen:0,Schreiben:0,Hören:0,Wortschatz:0},tasks:{},minutes:0,date:'',dailyProgress:{}};
const now=new Date();const day=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
let state={...defaults,...JSON.parse(localStorage.getItem(KEY)||'{}')};state.dailyProgress=state.dailyProgress||{};
if(state.date!==day){state.minutes=0;state.tasks={};state.date=day}
const save=()=>{localStorage.setItem(KEY,JSON.stringify(state));render()};
const skills=document.querySelector('#skills');
Object.keys(defaults.skills).forEach(name=>{const row=document.createElement('div');row.className='skill';row.innerHTML=`<label>${name}</label><input aria-label="${name} Tagesfortschritt" type="range" min="0" max="100" value="0" disabled><output>0%</output>`;skills.append(row)});
document.querySelectorAll('[data-task]').forEach(box=>{box.disabled=true;box.title='Wird automatisch aus den heutigen Übungen berechnet'});
document.querySelectorAll('[data-minutes]').forEach(btn=>btn.addEventListener('click',()=>{state.minutes+=+btn.dataset.minutes;save()}));
document.querySelector('#resetDay').addEventListener('click',()=>{state.minutes=0;state.tasks={};delete state.dailyProgress[day];save()});
function progressEvents(){
  if(!state.dailyProgress||typeof state.dailyProgress!=='object'||Array.isArray(state.dailyProgress))state.dailyProgress={};
  if(!state.dailyProgress[day]||typeof state.dailyProgress[day]!=='object')state.dailyProgress[day]={events:{}};
  if(!state.dailyProgress[day].events||typeof state.dailyProgress[day].events!=='object'||Array.isArray(state.dailyProgress[day].events))state.dailyProgress[day].events={};
  return state.dailyProgress[day].events
}
function recordDailyProgress(area,id,units=1,minutes=1){
  const events=progressEvents();if(!events[id])events[id]={area,units,minutes};save()
}
function dailyProgressSummary(){
  const totals={Grammatik:0,Sprechen:0,Schreiben:0,Hören:0,Wortschatz:0};let autoMinutes=0;
  Object.values(progressEvents()).forEach(event=>{if(event&&totals[event.area]!=null)totals[event.area]+=event.units||0;autoMinutes+=event?.minutes||0});
  const grammarTarget=(+document.querySelector('#caseCount')?.value||5)+(+document.querySelector('#declensionCount')?.value||5)+(+document.querySelector('#nDeclensionCount')?.value||5)+(+document.querySelector('#prepositionCount')?.value||5);const targets={Grammatik:grammarTarget,Sprechen:+document.querySelector('#verbCount')?.value||2,Schreiben:4,Hören:2,Wortschatz:10};
  const percentages=Object.fromEntries(Object.keys(totals).map(name=>[name,Math.min(100,Math.round(totals[name]/targets[name]*100))]));
  return{totals,percentages,autoMinutes}
}
document.querySelector('#copyPhrase').addEventListener('click',async e=>{await navigator.clipboard.writeText(document.querySelector('blockquote').textContent.replace(/[„“]/g,''));e.currentTarget.textContent='Kopiert ✓';setTimeout(()=>e.currentTarget.textContent='Satz kopieren',1400)});
function render(){const summary=dailyProgressSummary();document.querySelectorAll('.skill').forEach(row=>{const value=summary.percentages[row.querySelector('label').textContent]||0,input=row.querySelector('input');input.value=value;row.querySelector('output').textContent=value+'%'});const taskStatus={articles:summary.percentages.Wortschatz>=100,speaking:summary.percentages.Sprechen>=100,grammar:summary.percentages.Grammatik>=100,writing:summary.percentages.Schreiben>=100,listening:summary.percentages.Hören>=100};document.querySelectorAll('[data-task]').forEach(box=>box.checked=!!taskStatus[box.dataset.task]);const checked=Object.values(taskStatus).filter(Boolean).length;document.querySelector('#weekText').textContent=`${checked} von 5 erledigt`;document.querySelector('#weekBar').style.width=(checked*20)+'%';const minutes=state.minutes+summary.autoMinutes;document.querySelector('#minutes').textContent=minutes;document.querySelector('#minuteBar').style.width=Math.min(100,minutes/50*100)+'%';const total=Math.round(Object.values(summary.percentages).reduce((a,b)=>a+b,0)/5);document.querySelector('#totalPercent').textContent=total+'%';document.querySelector('#ring').style.strokeDashoffset=320.44*(1-total/100)}
document.querySelector('#today').textContent=new Intl.DateTimeFormat('de-DE',{weekday:'long',day:'numeric',month:'long'}).format(new Date());
const prompts=window.GERMAN_WRITING_PROMPTS||['Was hat dich heute beschäftigt – und warum?'];
const writing=JSON.parse(localStorage.getItem(WRITING_KEY)||'{}');
const entryDate=document.querySelector('#entryDate');
const paragraph=document.querySelector('#dailyParagraph');
const status=document.querySelector('#saveStatus');
const correctedText=document.querySelector('#correctedText');
const correctedStatus=document.querySelector('#correctedStatus');
const comparisonPairs=document.querySelector('#comparisonPairs');
const comparisonStatus=document.querySelector('#comparisonStatus');
const memoryRewrite=document.querySelector('#memoryRewrite');
const memoryStatus=document.querySelector('#memoryStatus');
const memoryReference=document.querySelector('#memoryReference');
const memorySourceSelect=document.querySelector('#memorySourceSelect');
const memoryCorrectedArticle=document.querySelector('#memoryCorrectedArticle');
const memorySizeStatus=document.querySelector('#memoryCorrectedSizeStatus');
const clampMemoryHeight=value=>Math.max(180,Math.min(900,Math.round(value)));
function setMemoryCorrectedHeight(value,persist=true){
 const height=clampMemoryHeight(value);
 memoryCorrectedArticle.style.height=height+'px';
 if(persist)localStorage.setItem(MEMORY_CORRECTED_HEIGHT_KEY,String(height));
 memorySizeStatus.textContent=height+' px'
}
const savedMemoryHeight=Number(localStorage.getItem(MEMORY_CORRECTED_HEIGHT_KEY));
if(savedMemoryHeight)setMemoryCorrectedHeight(savedMemoryHeight,false);
document.querySelectorAll('[data-memory-corrected-size]').forEach(button=>button.addEventListener('click',()=>{
 const action=button.dataset.memoryCorrectedSize;
 if(action==='reset'){
  memoryCorrectedArticle.style.height='';
  localStorage.removeItem(MEMORY_CORRECTED_HEIGHT_KEY);
  memorySizeStatus.textContent='Automatisch';
  return
 }
 const current=memoryCorrectedArticle.getBoundingClientRect().height||savedMemoryHeight||280;
 setMemoryCorrectedHeight(current+Number(action))
}));
if('ResizeObserver'in window){
 let previousHeight=0;
 new ResizeObserver(entries=>{
  const height=Math.round(entries[0]?.contentRect.height||0);
  if(memoryCorrectedArticle.hidden||height<180||Math.abs(height-previousHeight)<2)return;
  previousHeight=height;
  localStorage.setItem(MEMORY_CORRECTED_HEIGHT_KEY,String(clampMemoryHeight(height)));
  memorySizeStatus.textContent=clampMemoryHeight(height)+' px'
 }).observe(memoryCorrectedArticle)
}
const memoryOriginalArticle=document.querySelector('#memoryOriginalArticle');
const memoryOriginalSizeStatus=document.querySelector('#memoryOriginalSizeStatus');
function setMemoryOriginalHeight(value,persist=true){
 const height=clampMemoryHeight(value);
 memoryOriginalArticle.style.height=height+'px';
 if(persist)localStorage.setItem(MEMORY_ORIGINAL_HEIGHT_KEY,String(height));
 memoryOriginalSizeStatus.textContent=height+' px'
}
const savedMemoryOriginalHeight=Number(localStorage.getItem(MEMORY_ORIGINAL_HEIGHT_KEY));
if(savedMemoryOriginalHeight)setMemoryOriginalHeight(savedMemoryOriginalHeight,false);
document.querySelectorAll('[data-memory-original-size]').forEach(button=>button.addEventListener('click',()=>{
 const action=button.dataset.memoryOriginalSize;
 if(action==='reset'){
  memoryOriginalArticle.style.height='';
  localStorage.removeItem(MEMORY_ORIGINAL_HEIGHT_KEY);
  memoryOriginalSizeStatus.textContent='Automatisch';
  return
 }
 const current=memoryOriginalArticle.getBoundingClientRect().height||savedMemoryOriginalHeight||280;
 setMemoryOriginalHeight(current+Number(action))
}));
if('ResizeObserver'in window){
 let previousOriginalHeight=0;
 new ResizeObserver(entries=>{
  const height=Math.round(entries[0]?.contentRect.height||0);
  if(memoryOriginalArticle.hidden||height<180||Math.abs(height-previousOriginalHeight)<2)return;
  previousOriginalHeight=height;
  localStorage.setItem(MEMORY_ORIGINAL_HEIGHT_KEY,String(clampMemoryHeight(height)));
  memoryOriginalSizeStatus.textContent=clampMemoryHeight(height)+' px'
 }).observe(memoryOriginalArticle)
}
const previousDate=date=>{const value=new Date(date+'T12:00:00Z');value.setUTCDate(value.getUTCDate()-1);return value.toISOString().slice(0,10)};
const formatEntryDate=date=>new Intl.DateTimeFormat('de-DE',{day:'2-digit',month:'2-digit',year:'numeric',timeZone:'UTC'}).format(new Date(date+'T12:00:00Z'));
const promptIndexForDate=date=>{let hash=2166136261;for(const char of date){hash^=char.charCodeAt(0);hash=Math.imul(hash,16777619)}return(hash>>>0)%prompts.length};
let promptIndex=promptIndexForDate(day);
entryDate.value=day;
function showPrompt(){document.querySelector('#promptText').textContent=prompts[promptIndex]}
function setWritingMode(mode,persist=false){
  const selected=mode==='revision'?'revision':'writing';
  document.querySelector('#writingModePanel').hidden=selected!=='writing';
  document.querySelector('#revisionModePanel').hidden=selected!=='revision';
  document.querySelector('#writingReviewPanel').hidden=selected!=='writing';
  document.querySelector('.writing-layout').classList.toggle('revision-active',selected==='revision');
  document.querySelectorAll('[data-writing-mode]').forEach(button=>{const active=button.dataset.writingMode===selected;button.classList.toggle('active',active);button.setAttribute('aria-pressed',active)});
  if(persist){writing[entryDate.value]={...(writing[entryDate.value]||{}),mode:selected};localStorage.setItem(WRITING_KEY,JSON.stringify(writing));renderWritingCalendar()}
}
document.querySelectorAll('[data-writing-mode]').forEach(button=>button.addEventListener('click',()=>setWritingMode(button.dataset.writingMode,true)));

function writingActivity(entry={}){
 const hasText=value=>String(value||'').replace(/<[^>]*>/g,'').replace(/&nbsp;/g,' ').trim().length>0;
 return {
  fresh:hasText(entry.text)||hasText(entry.correctedHtml)||(entry.comparisonPairs||[]).some(pair=>hasText(pair.originalHtml)||hasText(pair.correctedHtml)),
  repeated:hasText(entry.memoryRewrite)
 }
}
function renderWritingCalendar(){
 const calendar=document.querySelector('#writingCalendar');
 const month=calendar.dataset.month||entryDate.value.slice(0,7);
 calendar.dataset.month=month;
 const [year,monthNumber]=month.split('-').map(Number);
 const first=new Date(year,monthNumber-1,1),days=new Date(year,monthNumber,0).getDate();
 calendar.querySelector('#writingCalendarMonth').textContent=first.toLocaleDateString('de-DE',{month:'long',year:'numeric'});
 const grid=calendar.querySelector('#writingCalendarDays');
 grid.innerHTML='<span aria-hidden="true"></span>'.repeat((first.getDay()+6)%7);
 for(let number=1;number<=days;number++){
  const date=month+'-'+String(number).padStart(2,'0');
  const activity=writingActivity(writing[date]);
  const button=document.createElement('button');
  button.type='button';
  button.className='writing-calendar-day'+(date===entryDate.value?' selected':'');
  button.setAttribute('aria-pressed',String(date===entryDate.value));
  button.setAttribute('aria-label',date+(activity.fresh?' · Neuer Text':'')+(activity.repeated?' · Wiederholung':''));
  button.innerHTML='<span>'+number+'</span><span class="writing-calendar-dots">'+(activity.fresh?'<i class="writing-dot new-text"></i>':'')+(activity.repeated?'<i class="writing-dot repeated-text"></i>':'')+'</span>';
  button.addEventListener('click',()=>{
   entryDate.value=date;
   loadEntry();
  });
  grid.append(button)
 }
}
document.querySelectorAll('[data-writing-month]').forEach(button=>button.addEventListener('click',()=>{
 const calendar=document.querySelector('#writingCalendar');
 const [year,month]=calendar.dataset.month.split('-').map(Number);
 const next=new Date(year,month-1+Number(button.dataset.writingMonth),1);
 calendar.dataset.month=next.getFullYear()+'-'+String(next.getMonth()+1).padStart(2,'0');
 renderWritingCalendar()
}));

function loadEntry(){document.querySelector('#writingCalendar').dataset.month=entryDate.value.slice(0,7);renderWritingCalendar();const entry=writing[entryDate.value]||{text:'',review:{},correctedHtml:'',comparisonPairs:[]};promptIndex=Number.isInteger(entry.promptIndex)?entry.promptIndex%prompts.length:promptIndexForDate(entryDate.value);showPrompt();paragraph.value=entry.text||'';correctedText.innerHTML=entry.correctedHtml||'';renderComparisonPairs(entry.comparisonPairs||[]);document.querySelectorAll('[data-review]').forEach(x=>x.checked=!!entry.review?.[x.dataset.review]);status.textContent=entry.text?'Gespeicherter Eintrag':'Noch nicht gespeichert';correctedStatus.textContent=entry.correctedHtml?'Gespeicherte Korrektur':'Noch nicht gespeichert';comparisonStatus.textContent=entry.comparisonPairs?.length?'Gespeicherte Absatzpaare':'Noch nicht gespeichert';updateCounts(false);loadMemoryReview();setWritingMode(entry.mode||'writing')}
function updateCounts(markUnsaved=true){const clean=paragraph.value.trim();document.querySelector('#wordCount').textContent=clean?clean.split(/\s+/).length:0;document.querySelector('#charCount').textContent=paragraph.value.length;if(markUnsaved)status.textContent='Änderungen nicht gespeichert'}
function memoryReferenceHtml(entry,type){
  if(type==='original'){
    if(entry.text?.trim())return '<p>'+esc(entry.text).replace(/\n/g,'<br>')+'</p>';
    const values=(entry.comparisonPairs||[]).map(pair=>pair.originalHtml).filter(Boolean);
    return values.length?values.join('<hr>'):'<p class="memory-empty">Keine ursprüngliche Fassung gespeichert.</p>'
  }
  if(entry.correctedHtml?.replace(/<[^>]*>/g,'').trim())return entry.correctedHtml;
  const values=(entry.comparisonPairs||[]).map(pair=>pair.correctedHtml).filter(Boolean);
  return values.length?values.join('<hr>'):'<p class="memory-empty">Keine korrigierte Fassung gespeichert.</p>'
}
function updateMemoryCount(markUnsaved=true){
  const clean=memoryRewrite.value.trim();
  document.querySelector('#memoryWordCount').textContent=clean?clean.split(/\s+/).length:0;
  document.querySelectorAll('[data-memory-reference]').forEach(button=>button.disabled=!clean);
  if(markUnsaved)memoryStatus.textContent='Änderungen nicht gespeichert'
}
function renderMemorySource(sourceDate){
  const source=writing[sourceDate];
  const available=!!(source&&(source.text?.trim()||(source.comparisonPairs||[]).some(pair=>(pair.originalHtml||'').replace(/<[^>]*>/g,'').trim())));
  document.querySelector('#memorySourceDate').textContent=sourceDate?'Text vom '+formatEntryDate(sourceDate):'Kein Datum ausgewählt';
  document.querySelector('#memoryUnavailable').hidden=available;
  document.querySelector('#memoryUnavailable').textContent=sourceDate?'Für dieses Datum gibt es noch keinen gespeicherten Schreibtext.':'Wähle zuerst ein Datum mit einem gespeicherten Schreibtext.';
  document.querySelector('#memoryExercise').hidden=!available;
  memoryReference.hidden=true;
  document.querySelector('#memoryOriginalArticle').hidden=true;
  document.querySelector('#memoryCorrectedArticle').hidden=true;
  document.querySelectorAll('[data-memory-reference]').forEach(button=>{
    button.classList.remove('active');
    button.setAttribute('aria-expanded','false');
    button.textContent=button.dataset.memoryReference==='original'?'Meine frühere Fassung anzeigen':'Frühere korrigierte Fassung anzeigen'
  });
  if(!available)return;
  const sourcePromptIndex=Number.isInteger(source.promptIndex)?source.promptIndex%prompts.length:promptIndexForDate(sourceDate);
  document.querySelector('#memoryTopic').textContent=prompts[sourcePromptIndex];
  document.querySelector('#memoryOriginalReference').innerHTML=memoryReferenceHtml(source,'original');
  document.querySelector('#memoryCorrectedReference').innerHTML=memoryReferenceHtml(source,'corrected')
}
function loadMemoryReview(){
  const current=writing[entryDate.value]||{};
  const requestedSource=current.memorySourceDate||previousDate(entryDate.value);
  const sourceDate=requestedSource<entryDate.value?requestedSource:previousDate(entryDate.value);
  memorySourceSelect.max=previousDate(entryDate.value);
  const savedDates=Object.keys(writing).filter(date=>date<entryDate.value&&(writing[date]?.text?.trim()||(writing[date]?.comparisonPairs||[]).some(pair=>(pair.originalHtml||'').replace(/<[^>]*>/g,'').trim()))).sort();
  memorySourceSelect.min=savedDates[0]||'';
  memorySourceSelect.value=sourceDate;
  memoryRewrite.value=current.memoryRewrite||'';
  updateMemoryCount(false);
  memoryStatus.textContent=current.memoryRewrite?'Gespeicherte Wiederholung':'Noch nicht gespeichert';
  renderMemorySource(sourceDate)
}
memorySourceSelect.addEventListener('change',()=>{
  const sourceDate=memorySourceSelect.value;
  writing[entryDate.value]={...(writing[entryDate.value]||{}),memorySourceDate:sourceDate};
  localStorage.setItem(WRITING_KEY,JSON.stringify(writing));renderWritingCalendar();
  renderMemorySource(sourceDate);
  if(memoryRewrite.value.trim())memoryStatus.textContent='Quelltext geändert – Wiederholung erneut prüfen'
});
memoryRewrite.addEventListener('input',()=>updateMemoryCount());
document.querySelector('#saveMemoryRewrite').addEventListener('click',()=>{
  writing[entryDate.value]={...(writing[entryDate.value]||{}),memoryRewrite:memoryRewrite.value.trim(),memorySourceDate:memorySourceSelect.value,memorySavedAt:new Date().toISOString()};
  localStorage.setItem(WRITING_KEY,JSON.stringify(writing));renderWritingCalendar();
  if(memoryRewrite.value.trim())recordDailyProgress('Schreiben',`writing-memory:${entryDate.value}`,2,10);
  memoryStatus.textContent='Gespeichert ✓'
});
document.querySelector('#clearMemoryRewrite').addEventListener('click',()=>{
  memoryRewrite.value='';updateMemoryCount();
});
document.querySelectorAll('[data-memory-reference]').forEach(button=>button.addEventListener('click',()=>{
  const original=button.dataset.memoryReference==='original';
  const article=document.querySelector(original?'#memoryOriginalArticle':'#memoryCorrectedArticle');
  article.hidden=!article.hidden;
  button.classList.toggle('active',!article.hidden);
  button.setAttribute('aria-expanded',String(!article.hidden));
  button.textContent=article.hidden
    ?(original?'Meine frühere Fassung anzeigen':'Frühere korrigierte Fassung anzeigen')
    :(original?'Meine frühere Fassung ausblenden':'Frühere korrigierte Fassung ausblenden');
  const originalHidden=document.querySelector('#memoryOriginalArticle').hidden;
  const correctedHidden=document.querySelector('#memoryCorrectedArticle').hidden;
  memoryReference.hidden=originalHidden&&correctedHidden
}));

paragraph.addEventListener('input',()=>updateCounts());
entryDate.addEventListener('change',loadEntry);
document.querySelector('#newPrompt').addEventListener('click',()=>{promptIndex=(promptIndex+1)%prompts.length;writing[entryDate.value]={...(writing[entryDate.value]||{}),promptIndex};localStorage.setItem(WRITING_KEY,JSON.stringify(writing));renderWritingCalendar();showPrompt()});
document.querySelector('#saveEntry').addEventListener('click',()=>{const review={};document.querySelectorAll('[data-review]').forEach(x=>review[x.dataset.review]=x.checked);writing[entryDate.value]={...(writing[entryDate.value]||{}),text:paragraph.value.trim(),topic:prompts[promptIndex],promptIndex,review,comparisonPairs:collectComparisonPairs(),savedAt:new Date().toISOString()};localStorage.setItem(WRITING_KEY,JSON.stringify(writing));renderWritingCalendar();if(paragraph.value.trim()||collectComparisonPairs().some(pair=>pair.originalHtml||pair.correctedHtml))recordDailyProgress('Schreiben',`writing:${entryDate.value}`,2,10);status.textContent='Gespeichert ✓';comparisonStatus.textContent='Gespeichert ✓'});

function addComparisonPair(originalHtml='',correctedHtml=''){
  const pair=document.createElement('article');pair.className='comparison-pair';
  pair.innerHTML=`<div class="comparison-pair-head"><strong>Absatz <span></span></strong><button type="button" class="remove-comparison text-btn">Entfernen</button></div><label>Mein ursprünglicher Absatz</label><div class="pair-toolbar format-toolbar" role="toolbar" aria-label="Text formatieren"><button type="button" data-pair-format="bold" title="Fett"><b>B</b></button><button type="button" data-pair-format="italic" title="Kursiv"><i>I</i></button><button type="button" data-pair-format="underline" title="Unterstrichen"><u>U</u></button><button type="button" data-pair-format="strikeThrough" title="Durchgestrichen"><s>S</s></button><button type="button" data-pair-format="insertUnorderedList" title="Aufzählung">• Liste</button></div><div class="pair-editor original-editor" contenteditable="true" role="textbox" aria-multiline="true" lang="de" spellcheck="true" data-placeholder="Ursprünglichen Absatz hier schreiben …"></div><div class="correction-arrow">↓ Korrigierte Fassung</div><label>Korrigierter Absatz / korrigierte Sätze</label><div class="pair-toolbar format-toolbar" role="toolbar" aria-label="Text formatieren"><button type="button" data-pair-format="bold" title="Fett"><b>B</b></button><button type="button" data-pair-format="italic" title="Kursiv"><i>I</i></button><button type="button" data-pair-format="underline" title="Unterstrichen"><u>U</u></button><button type="button" data-pair-format="strikeThrough" title="Durchgestrichen"><s>S</s></button><button type="button" data-pair-format="insertUnorderedList" title="Aufzählung">• Liste</button></div><div class="pair-editor correction-editor" contenteditable="true" role="textbox" aria-multiline="true" lang="de" spellcheck="true" data-placeholder="Korrigierte Fassung hier einfügen …"></div><div class="comparison-pair-save-row"><span class="comparison-pair-status">Noch nicht gespeichert</span><button class="save-btn save-comparison-pair" type="button">Abschnitt speichern</button></div>`;
  pair.querySelector('.original-editor').innerHTML=originalHtml;pair.querySelector('.correction-editor').innerHTML=correctedHtml;comparisonPairs.append(pair);numberComparisonPairs()
}
function numberComparisonPairs(){comparisonPairs.querySelectorAll('.comparison-pair').forEach((pair,index)=>pair.querySelector('.comparison-pair-head span').textContent=index+1)}
function collectComparisonPairs(){return [...comparisonPairs.querySelectorAll('.comparison-pair')].map(pair=>({originalHtml:pair.querySelector('.original-editor').innerHTML,correctedHtml:pair.querySelector('.correction-editor').innerHTML})).filter(pair=>pair.originalHtml.replace(/<[^>]*>/g,'').trim()||pair.correctedHtml.replace(/<[^>]*>/g,'').trim())}
function renderComparisonPairs(pairs){comparisonPairs.innerHTML='';(pairs.length?pairs:[{originalHtml:'',correctedHtml:''}]).forEach(pair=>addComparisonPair(pair.originalHtml||'',pair.correctedHtml||''))}
function saveComparisonPairs(){writing[entryDate.value]={...(writing[entryDate.value]||{}),text:paragraph.value.trim(),topic:prompts[promptIndex],promptIndex,comparisonPairs:collectComparisonPairs(),comparisonSavedAt:new Date().toISOString()};localStorage.setItem(WRITING_KEY,JSON.stringify(writing));renderWritingCalendar();if(collectComparisonPairs().some(pair=>pair.originalHtml||pair.correctedHtml))recordDailyProgress('Schreiben',`writing-pairs:${entryDate.value}`,2,10);comparisonStatus.textContent='Gespeichert ✓';comparisonPairs.querySelectorAll('.comparison-pair-status').forEach(status=>status.textContent='Gespeichert ✓')}
document.querySelector('#addComparisonPair').addEventListener('click',()=>{addComparisonPair();comparisonPairs.lastElementChild.scrollIntoView({behavior:'smooth',block:'center'});comparisonStatus.textContent='Änderungen nicht gespeichert'});
document.querySelector('#saveComparisons').addEventListener('click',saveComparisonPairs);
comparisonPairs.addEventListener('input',event=>{comparisonStatus.textContent='Änderungen nicht gespeichert';event.target.closest('.comparison-pair')?.querySelector('.comparison-pair-status')?.replaceChildren('Änderungen nicht gespeichert')});
comparisonPairs.addEventListener('click',event=>{
  const saveButton=event.target.closest('.save-comparison-pair');
  if(saveButton){saveComparisonPairs();saveButton.closest('.comparison-pair').querySelector('.comparison-pair-status').textContent='Gespeichert ✓';return}
  const formatButton=event.target.closest('[data-pair-format]');
  if(formatButton){const editor=formatButton.closest('.pair-toolbar').nextElementSibling;editor.focus();document.execCommand(formatButton.dataset.pairFormat,false,null);comparisonStatus.textContent='Änderungen nicht gespeichert';formatButton.closest('.comparison-pair').querySelector('.comparison-pair-status').textContent='Änderungen nicht gespeichert';return}
  const removeButton=event.target.closest('.remove-comparison');
  if(removeButton){removeButton.closest('.comparison-pair').remove();if(!comparisonPairs.children.length)addComparisonPair();numberComparisonPairs();comparisonStatus.textContent='Änderungen nicht gespeichert'}
});
document.querySelectorAll('[data-format]').forEach(button=>button.addEventListener('click',()=>{correctedText.focus();document.execCommand(button.dataset.format,false,button.dataset.value||null);correctedStatus.textContent='Änderungen nicht gespeichert'}));
correctedText.addEventListener('input',()=>{correctedStatus.textContent='Änderungen nicht gespeichert'});
document.querySelector('#saveCorrected').addEventListener('click',()=>{writing[entryDate.value]={...(writing[entryDate.value]||{}),text:paragraph.value.trim(),topic:prompts[promptIndex],promptIndex,correctedHtml:correctedText.innerHTML,correctedSavedAt:new Date().toISOString()};localStorage.setItem(WRITING_KEY,JSON.stringify(writing));renderWritingCalendar();if(correctedText.textContent.trim())recordDailyProgress('Schreiben',`writing-corrected:${entryDate.value}`,1,5);correctedStatus.textContent='Gespeichert ✓'});
document.querySelector('#clearCorrected').addEventListener('click',()=>{correctedText.innerHTML='';if(writing[entryDate.value]){writing[entryDate.value].correctedHtml='';localStorage.setItem(WRITING_KEY,JSON.stringify(writing));renderWritingCalendar()}correctedStatus.textContent='Noch nicht gespeichert'});
document.querySelector('#copyForCorrection').addEventListener('click',async()=>{const text=paragraph.value.trim();const note=document.querySelector('#copyCorrectionStatus');if(!text){note.textContent='Schreibe zuerst einen Absatz.';return}const prompt='Bitte korrigiere meinen deutschen Text. Zeige mir: 1. eine korrigierte natürliche Version, 2. meine Fehler nach Kategorien (Rechtschreibung, Artikel/Endungen, Plural, Satzbau, Wortwahl), 3. drei kurze Übungen zu meinen häufigsten Fehlern. Text:\n\n'+text;await navigator.clipboard.writeText(prompt);note.textContent='Korrekturauftrag kopiert ✓'});
showPrompt();loadEntry();
const notes=JSON.parse(localStorage.getItem(NOTES_KEY)||'{}');
let notesMigrated=false;
Object.keys(notes).forEach(date=>{
 const entry=notes[date];
 if(entry&&!Array.isArray(entry.blocks)&&(entry.title||entry.text)){
  notes[date]={blocks:[{id:'legacy-'+date,title:entry.title||'',text:entry.text||'',savedAt:entry.savedAt||''}],savedAt:entry.savedAt||''};
  notesMigrated=true
 }
});
if(notesMigrated)localStorage.setItem(NOTES_KEY,JSON.stringify(notes));
const notesDate=document.querySelector('#notesDate');
const notesBlocks=document.querySelector('#notesBlocks');
const notesStatus=document.querySelector('#notesStatus');
let notesTimer;
notesDate.value=day;
const makeNoteBlock=()=>({id:'note-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7),title:'',text:'',savedAt:''});
const getNoteDay=(date,create=false)=>{
 let entry=notes[date];
 if(!entry&&create)entry=notes[date]={blocks:[],savedAt:''};
 if(entry&&!Array.isArray(entry.blocks))entry.blocks=[];
 return entry||{blocks:[],savedAt:''}
};
const saveNotesStorage=()=>localStorage.setItem(NOTES_KEY,JSON.stringify(notes));
function formatNoteDate(date){return new Intl.DateTimeFormat('de-DE',{day:'2-digit',month:'short',year:'numeric'}).format(new Date(date+'T12:00:00'))}
function changeSavedNoteDate(oldDate){
 const proposed=window.prompt('Neues Datum im Format JJJJ-MM-TT:',oldDate);
 if(proposed===null)return;
 const newDate=proposed.trim();
 const valid=/^\d{4}-\d{2}-\d{2}$/.test(newDate)&&!Number.isNaN(new Date(newDate+'T12:00:00Z').getTime())&&new Date(newDate+'T12:00:00Z').toISOString().slice(0,10)===newDate;
 if(!valid){window.alert('Bitte gib ein gültiges Datum im Format JJJJ-MM-TT ein.');return}
 if(newDate===oldDate)return;
 const source=getNoteDay(oldDate);
 const target=getNoteDay(newDate);
 if(target.blocks.length){
  if(!window.confirm('Für dieses Datum sind bereits Notizen gespeichert. Möchtest du beide Einträge zusammenführen?'))return;
  target.blocks=[...target.blocks,...source.blocks];
  target.savedAt=new Date().toISOString();
  if(!target.listTitle?.trim()&&source.listTitle?.trim())target.listTitle=source.listTitle;
 }else{
  notes[newDate]=source;
 }
 delete notes[oldDate];
 if(notesDate.value===oldDate)notesDate.value=newDate;
 saveNotesStorage();
 notesStatus.textContent='Datum geändert ✓';
 loadNote()
}
function renderNotesList(){
 const box=document.querySelector('#notesList');
 const dates=Object.keys(notes).filter(date=>getNoteDay(date).blocks.length).sort().reverse();
 box.innerHTML=dates.length?dates.map(date=>{
  const entry=getNoteDay(date);
  const blocks=entry.blocks;
  const firstTitle=blocks.map(block=>block.title?.trim()).find(Boolean);
  const label=entry.listTitle?.trim()||firstTitle||`${blocks.length} Notizblock${blocks.length===1?'':'blöcke'}`;
  return `<article class="note-history-row${date===notesDate.value?' active':''}">
   <button type="button" data-note-date="${date}" class="note-history-item" title="${esc(label)}"><b>${esc(label)}</b><span>${formatNoteDate(date)} · ${blocks.length} Block${blocks.length===1?'':'blöcke'}</span></button>
   <button type="button" data-change-note-date="${date}" class="note-history-date" aria-label="Datum der gespeicherten Notiz ändern" title="Datum ändern">▣</button>
   <button type="button" data-rename-note="${date}" class="note-history-rename" aria-label="Gespeicherte Notiz umbenennen" title="Umbenennen">✎</button>
  </article>`
 }).join(''):'<p class="notes-empty">Noch keine Notizen gespeichert.</p>';
 box.querySelectorAll('[data-note-date]').forEach(btn=>btn.addEventListener('click',()=>{saveNotesStorage();notesDate.value=btn.dataset.noteDate;loadNote()}));
 box.querySelectorAll('[data-change-note-date]').forEach(btn=>btn.addEventListener('click',()=>changeSavedNoteDate(btn.dataset.changeNoteDate)));
 box.querySelectorAll('[data-rename-note]').forEach(btn=>btn.addEventListener('click',()=>{
  const date=btn.dataset.renameNote;
  const entry=getNoteDay(date);
  const firstTitle=entry.blocks.map(block=>block.title?.trim()).find(Boolean);
  const current=entry.listTitle?.trim()||firstTitle||'';
  const renamed=window.prompt('Neuer Name für diese gespeicherte Notiz:',current);
  if(renamed===null)return;
  entry.listTitle=renamed.trim();
  saveNotesStorage();
  renderNotesList()
 }))
}
function renderNoteBlocks(){
 const entry=getNoteDay(notesDate.value);
 if(!entry.blocks.length){
  notesBlocks.innerHTML='<div class="notes-blocks-empty"><b>Noch kein Notizblock für diesen Tag</b><span>Klicke auf „+ Neuer Notizblock“, um zu beginnen.</span></div>';
  return
 }
 notesBlocks.innerHTML=entry.blocks.map((block,index)=>`
  <article class="note-block comparison-pair" data-note-id="${block.id}">
   <div class="comparison-pair-head note-block-head"><strong>Notizblock <span>${index+1}</span></strong><div class="note-block-order" role="group" aria-label="Notizblock ${index+1} verschieben"><button class="text-btn move-note-block" data-note-move="-1" type="button" aria-label="Notizblock ${index+1} nach oben verschieben" title="Nach oben" ${index===0?'disabled':''}>↑</button><button class="text-btn move-note-block" data-note-move="1" type="button" aria-label="Notizblock ${index+1} nach unten verschieben" title="Nach unten" ${index===entry.blocks.length-1?'disabled':''}>↓</button><button class="text-btn remove-note-block" type="button" aria-label="Notizblock ${index+1} entfernen">Entfernen</button></div></div>
   <label>Titel <small>(optional)</small></label>
   <input class="note-title-input" data-note-field="title" type="text" maxlength="100" value="${esc(block.title||'')}" placeholder="Zum Beispiel: Neue Wörter aus dem Gespräch">
   <label>Meine Notiz</label>
   <div class="note-toolbar pair-toolbar format-toolbar" role="toolbar" aria-label="Notiz formatieren">
    <button type="button" data-note-format="bold" title="Fett"><b>B</b></button>
    <button type="button" data-note-format="italic" title="Kursiv"><i>I</i></button>
    <button type="button" data-note-format="underline" title="Unterstrichen"><u>U</u></button>
    <button type="button" data-note-format="strikeThrough" title="Durchgestrichen"><s>S</s></button>
    <button type="button" data-note-format="insertUnorderedList" title="Aufzählung">• Liste</button>
   </div>
   <div class="note-editor-content pair-editor" contenteditable="true" role="textbox" aria-multiline="true" lang="de" spellcheck="true" data-placeholder="Was möchtest du festhalten?"></div>
   <div class="note-block-save-row"><span class="note-block-status">${block.savedAt?'Gespeichert':'Noch nicht gespeichert'}</span><button class="save-btn save-note-block" type="button">Notizblock speichern</button></div>
  </article>`).join('');
 notesBlocks.querySelectorAll('.note-block').forEach(card=>{
  const block=entry.blocks.find(item=>item.id===card.dataset.noteId);
  const titleInput=card.querySelector('[data-note-field="title"]');
  const editor=card.querySelector('.note-editor-content');
  editor.innerHTML=block.html||esc(block.text||'').replace(/\n/g,'<br>');
  titleInput.addEventListener('input',()=>{
   block.title=titleInput.value;
   card.querySelector('.note-block-status').textContent='Wird gespeichert …';
   queueNoteSave()
  });
  editor.addEventListener('input',()=>{
   block.html=editor.innerHTML;
   block.text=editor.innerText;
   card.querySelector('.note-block-status').textContent='Wird gespeichert …';
   queueNoteSave()
  });
  card.querySelectorAll('[data-note-format]').forEach(button=>button.addEventListener('click',()=>{
   editor.focus();
   document.execCommand(button.dataset.noteFormat,false,null);
   block.html=editor.innerHTML;
   block.text=editor.innerText;
   card.querySelector('.note-block-status').textContent='Wird gespeichert …';
   queueNoteSave()
  }));
  card.querySelector('.save-note-block').addEventListener('click',()=>{
   clearTimeout(notesTimer);
   block.title=titleInput.value;
   block.html=editor.innerHTML;
   block.text=editor.innerText;
   const savedAt=new Date().toISOString();
   block.savedAt=savedAt;
   entry.savedAt=savedAt;
   saveNotesStorage();
   card.querySelector('.note-block-status').textContent='Gespeichert ✓';
   notesStatus.textContent='Notizblock gespeichert ✓';
   renderNotesList()
  });
  card.querySelectorAll('.move-note-block').forEach(button=>button.addEventListener('click',()=>{
   const currentIndex=entry.blocks.findIndex(item=>item.id===block.id);
   const nextIndex=currentIndex+Number(button.dataset.noteMove);
   if(currentIndex<0||nextIndex<0||nextIndex>=entry.blocks.length)return;
   [entry.blocks[currentIndex],entry.blocks[nextIndex]]=[entry.blocks[nextIndex],entry.blocks[currentIndex]];
   entry.savedAt=new Date().toISOString();
   saveNotesStorage();
   notesStatus.textContent='Reihenfolge gespeichert ✓';
   renderNoteBlocks();renderNotesList()
  }));
  card.querySelector('.remove-note-block').addEventListener('click',()=>{
   if((block.title?.trim()||block.text?.trim())&&!window.confirm('Möchtest du diesen Notizblock wirklich entfernen?'))return;
   entry.blocks=entry.blocks.filter(item=>item.id!==block.id);
   entry.savedAt=new Date().toISOString();
   saveNotesStorage();notesStatus.textContent='Notizblock entfernt';renderNoteBlocks();renderNotesList()
  })
 })
}
function loadNote(){
 clearTimeout(notesTimer);
 const entry=getNoteDay(notesDate.value);
 notesStatus.textContent=entry.savedAt?'Gespeichert':'Noch nicht gespeichert';
 renderNoteBlocks();renderNotesList()
}
function saveNote(auto=false){
 clearTimeout(notesTimer);
 const entry=getNoteDay(notesDate.value);
 if(!entry.blocks.length){notesStatus.textContent='Noch nichts zu speichern';return}
 const savedAt=new Date().toISOString();
 entry.savedAt=savedAt;
 entry.blocks.forEach(block=>block.savedAt=savedAt);
 saveNotesStorage();
 notesStatus.textContent=auto?'Automatisch gespeichert ✓':'Alle Notizblöcke gespeichert ✓';
 notesBlocks.querySelectorAll('.note-block-status').forEach(status=>status.textContent='Gespeichert');
 renderNotesList()
}
function queueNoteSave(){
 notesStatus.textContent='Wird gespeichert …';
 clearTimeout(notesTimer);
 notesTimer=setTimeout(()=>saveNote(true),700)
}
document.querySelector('#addNoteBlock').addEventListener('click',()=>{
 const entry=getNoteDay(notesDate.value,true);
 entry.blocks.push(makeNoteBlock());
 saveNotesStorage();
 notesStatus.textContent='Neuer Notizblock hinzugefügt';
 renderNoteBlocks();renderNotesList();
 notesBlocks.lastElementChild?.querySelector('input')?.focus()
});
notesDate.addEventListener('change',()=>{saveNotesStorage();loadNote()});
document.querySelector('#saveNote').addEventListener('click',()=>saveNote(false));
document.querySelector('#deleteNote').addEventListener('click',()=>{
 const entry=getNoteDay(notesDate.value);
 if(!entry.blocks.length)return;
 if(!window.confirm('Möchtest du alle Notizblöcke dieses Tages wirklich löschen?'))return;
 delete notes[notesDate.value];saveNotesStorage();loadNote()
});
loadNote();
const listeningExercises=window.GERMAN_LISTENING||[];
const isNativeAndroid=!!(window.Capacitor?.isNativePlatform?.()&&window.Capacitor?.getPlatform?.()==='android');
const nativeTts=isNativeAndroid&&typeof window.Capacitor?.nativePromise==='function'?{speak:options=>window.Capacitor.nativePromise('TextToSpeech','speak',options),stop:()=>window.Capacitor.nativePromise('TextToSpeech','stop',{}),getSupportedVoices:()=>window.Capacitor.nativePromise('TextToSpeech','getSupportedVoices',{}),openInstall:()=>window.Capacitor.nativePromise('TextToSpeech','openInstall',{})}:null;const listeningDate=document.querySelector('#listeningDate');const listeningState=JSON.parse(localStorage.getItem(LISTENING_KEY)||'{}');const listeningRate=document.querySelector('#listeningRate');const listeningVoice=document.querySelector('#listeningVoice');const listeningSeek=document.querySelector('#listeningSeek');let listeningUtterance=null;let germanVoices=[];let listeningOffset=0;let listeningRun=0;let listeningPaused=false;let listeningDragging=false;let listeningPreviewOffset=0;let listeningTimer=null;let listeningTimerStart=0;let listeningTimerOffset=0;listeningDate.value=day;
async function loadGermanVoices(){
  if(nativeTts){
    try{
      const result=await nativeTts.getSupportedVoices();
      const allVoices=(result?.voices||[]).map((voice,index)=>({...voice,nativeIndex:index}));
      germanVoices=allVoices.filter(v=>(v.lang||'').toLowerCase().startsWith('de'));
      const saved=localStorage.getItem(LISTENING_VOICE_KEY)||'';
      listeningVoice.disabled=false;
      listeningVoice.innerHTML='<option value="">Beste verfügbare Stimme</option>'+germanVoices.map(v=>`<option value="${v.nativeIndex}">${esc(v.name)} · ${esc(v.lang)}${v.localService?' · Gerät':''}</option>`).join('');
      if(germanVoices.some(v=>String(v.nativeIndex)===saved))listeningVoice.value=saved;
      document.querySelector('#listeningStatus').textContent=germanVoices.length?`${germanVoices.length} deutsche Stimme${germanVoices.length===1?'':'n'} verfügbar`:'Keine deutsche Android-Stimme gefunden';
    }catch(error){
      listeningVoice.innerHTML='<option value="">Android-Gerätestimme</option>';
      document.querySelector('#listeningStatus').textContent='Android-Sprachausgabe wird vorbereitet …';
    }
    return
  }
  if(!('speechSynthesis'in window))return;
  germanVoices=window.speechSynthesis.getVoices().filter(v=>v.lang.toLowerCase().startsWith('de')).sort((a,b)=>{const quality=name=>/natural|premium|enhanced|google|microsoft|anna|katja|conrad/i.test(name)?0:1;return quality(a.name)-quality(b.name)||a.name.localeCompare(b.name)});
  const saved=localStorage.getItem(LISTENING_VOICE_KEY)||'';
  listeningVoice.innerHTML='<option value="">Beste verfügbare Stimme</option>'+germanVoices.map(v=>`<option value="${esc(v.voiceURI)}">${esc(v.name)} · ${esc(v.lang)}${v.localService?' · Gerät':''}</option>`).join('');
  if(germanVoices.some(v=>v.voiceURI===saved))listeningVoice.value=saved;
  document.querySelector('#listeningStatus').textContent=germanVoices.length?`${germanVoices.length} deutsche Stimme${germanVoices.length===1?'':'n'} verfügbar`:'Keine deutsche Stimme gefunden'
}
if('speechSynthesis'in window){loadGermanVoices();window.speechSynthesis.onvoiceschanged=loadGermanVoices}listeningVoice.addEventListener('change',()=>localStorage.setItem(LISTENING_VOICE_KEY,listeningVoice.value));
function currentListening(){const n=Math.floor(new Date(listeningDate.value+'T12:00:00Z').getTime()/86400000);return listeningExercises[((n%listeningExercises.length)+listeningExercises.length)%listeningExercises.length]}
function formatListeningTime(seconds){seconds=Math.max(0,Math.round(seconds));return`${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`}
function updateListeningTimeline(offset=listeningOffset,moveSlider=true){const item=currentListening();const rate=13*+listeningRate.value;const ratio=item.text.length?offset/item.text.length:0;if(moveSlider&&!listeningDragging)listeningSeek.value=Math.round(ratio*1000);document.querySelector('#listeningCurrentTime').textContent=formatListeningTime(offset/rate);document.querySelector('#listeningTotalTime').textContent=formatListeningTime(item.text.length/rate)}
function stopListeningTimer(){if(listeningTimer){clearInterval(listeningTimer);listeningTimer=null}}
function startListeningTimer(run){stopListeningTimer();listeningTimerStart=performance.now();listeningTimerOffset=listeningOffset;listeningTimer=setInterval(()=>{if(run!==listeningRun||listeningPaused){stopListeningTimer();return}const item=currentListening();listeningOffset=Math.min(item.text.length,listeningTimerOffset+(performance.now()-listeningTimerStart)/1000*13*+listeningRate.value);updateListeningTimeline()},150)}
function stopListening(){listeningRun++;stopListeningTimer();if(nativeTts)nativeTts.stop().catch(()=>{});if('speechSynthesis'in window)window.speechSynthesis.cancel();listeningUtterance=null;listeningOffset=0;listeningPaused=false;document.querySelector('#pauseListening').textContent='⏸ Pause';updateListeningTimeline(0);document.querySelector('#listeningStatus').textContent='Wiedergabe gestoppt'}
function renderListening(){if(!listeningExercises.length)return;stopListening();const item=currentListening();const saved=listeningState[listeningDate.value]||{answers:[]};document.querySelector('#listeningTopic').textContent=`TAGESÜBUNG ${item.id} VON ${listeningExercises.length}`;document.querySelector('#listeningTitle').textContent=item.title;const box=document.querySelector('#listeningQuestions');box.innerHTML=item.questions.map((q,i)=>`<article class="listening-question" data-question="${i}"><span>FRAGE ${i+1}</span><h3>${q.q}</h3>${q.options.map((o,j)=>`<button type="button" class="listening-option${saved.answers?.[i]===j?' selected':''}" data-answer="${j}">${o}</button>`).join('')}<small class="listening-explanation"></small></article>`).join('');box.querySelectorAll('.listening-option').forEach(btn=>btn.addEventListener('click',()=>{const card=btn.closest('.listening-question');card.querySelectorAll('.listening-option').forEach(x=>x.classList.remove('selected','correct','wrong'));btn.classList.add('selected');const q=+card.dataset.question;if(!listeningState[listeningDate.value])listeningState[listeningDate.value]={answers:[]};listeningState[listeningDate.value].answers[q]=+btn.dataset.answer;localStorage.setItem(LISTENING_KEY,JSON.stringify(listeningState));document.querySelector('#listeningScore').textContent='Noch nicht geprüft';card.querySelector('.listening-explanation').textContent=''}));const transcript=document.querySelector('#listeningTranscript');transcript.hidden=true;transcript.querySelector('p').textContent=item.text;document.querySelector('#showTranscript').textContent='Transkript anzeigen';document.querySelector('#listeningScore').textContent=saved.score!=null?`${saved.score} von 2 richtig`:'Noch nicht geprüft';updateListeningTimeline(0);document.querySelector('#listeningStatus').textContent='Bereit zum Anhören'}
function speakListening(offset=0){const item=currentListening();if(!('speechSynthesis'in window)){document.querySelector('#listeningSupport').hidden=false;return}listeningRun++;const run=listeningRun;stopListeningTimer();window.speechSynthesis.cancel();listeningOffset=Math.max(0,Math.min(offset,item.text.length));while(listeningOffset>0&&item.text[listeningOffset-1]!==' ')listeningOffset--;const base=listeningOffset;listeningDragging=false;updateListeningTimeline(base);const utterance=new SpeechSynthesisUtterance(item.text.slice(base));listeningUtterance=utterance;utterance.lang='de-DE';utterance.rate=+listeningRate.value;const selected=germanVoices.find(v=>v.voiceURI===listeningVoice.value)||germanVoices[0];if(selected)utterance.voice=selected;utterance.onstart=()=>{if(run!==listeningRun)return;listeningPaused=false;startListeningTimer(run);document.querySelector('#pauseListening').textContent='⏸ Pause';document.querySelector('#listeningStatus').textContent=`Wiedergabe läuft${selected?' · '+selected.name:''} …`};utterance.onend=()=>{if(run!==listeningRun)return;stopListeningTimer();listeningOffset=item.text.length;updateListeningTimeline();listeningUtterance=null;document.querySelector('#listeningStatus').textContent='Text beendet – beantworte jetzt die Fragen'};utterance.onerror=()=>{if(run===listeningRun){stopListeningTimer();document.querySelector('#listeningStatus').textContent='Die Wiedergabe konnte nicht gestartet werden.'}};setTimeout(()=>{if(run===listeningRun)window.speechSynthesis.speak(utterance)},250)}
function seekListening(seconds){const item=currentListening();const visibleOffset=item.text.length*(+listeningSeek.value/1000);const charsPerSecond=13*+listeningRate.value;const target=Math.max(0,Math.min(item.text.length,visibleOffset+seconds*charsPerSecond));listeningSeek.value=Math.round(target/item.text.length*1000);speakListening(target);document.querySelector('#listeningStatus').textContent=seconds<0?'5 Sekunden zurückgesprungen':'5 Sekunden vorgesprungen'}
function commitListeningSeek(){if(!listeningDragging)return;const target=currentListening().text.length*(+listeningSeek.value/1000);listeningDragging=false;listeningPreviewOffset=0;speakListening(target)}
const splitListeningSentences=text=>text.match(/[^.!?]+[.!?]+|[^.!?]+$/g)?.map(x=>x.trim()).filter(Boolean)||[text];let listeningSentenceIndex=0;let listeningContinueText=false;
async function speakSentence(index,continueText=false){
  const sentences=splitListeningSentences(currentListening().text);
  listeningSentenceIndex=Math.max(0,Math.min(index,sentences.length-1));
  listeningContinueText=continueText;
  const activeIndex=listeningSentenceIndex;
  listeningRun++;
  const run=listeningRun;
  stopListeningTimer();
  if(nativeTts)await nativeTts.stop().catch(()=>{});
  if('speechSynthesis'in window)window.speechSynthesis.cancel();
  document.querySelector('#listeningStatus').textContent=`Satz ${activeIndex+1} von ${sentences.length} wird vorbereitet …`;
  if(nativeTts){
    listeningUtterance={native:true};
    listeningPaused=false;
    document.querySelector('#pauseListening').textContent='⏸ Pause';
    document.querySelector('#listeningStatus').textContent=`Satz ${activeIndex+1} von ${sentences.length} · Wiedergabe läuft`;
    try{
      await nativeTts.speak({text:sentences[activeIndex],lang:'de-DE',rate:+listeningRate.value,pitch:1,volume:1,voice:listeningVoice.value===''?-1:+listeningVoice.value,queueStrategy:0});
      if(run!==listeningRun)return;
      listeningUtterance=null;
      if(continueText&&activeIndex<sentences.length-1){speakSentence(activeIndex+1,true);return}
      document.querySelector('#listeningStatus').textContent=continueText?'Gesamter Text beendet – beantworte jetzt die Fragen':`Satz ${activeIndex+1} von ${sentences.length} beendet`;
    }catch(error){
      if(run===listeningRun){listeningUtterance=null;document.querySelector('#listeningStatus').textContent='Android-Sprachausgabe ist nicht verfügbar. Prüfe die Text-in-Sprache-Einstellungen.'}
    }
    return;
  }
  if(!('speechSynthesis'in window)){document.querySelector('#listeningSupport').hidden=false;return}
  const utterance=new SpeechSynthesisUtterance(sentences[activeIndex]);
  listeningUtterance=utterance;utterance.lang='de-DE';utterance.rate=+listeningRate.value;
  const selected=germanVoices.find(v=>v.voiceURI===listeningVoice.value)||germanVoices[0];if(selected)utterance.voice=selected;
  utterance.onstart=()=>{if(run!==listeningRun)return;listeningPaused=false;document.querySelector('#pauseListening').textContent='⏸ Pause';document.querySelector('#listeningStatus').textContent=`Satz ${activeIndex+1} von ${sentences.length} · Wiedergabe läuft`};
  utterance.onend=()=>{if(run!==listeningRun)return;listeningUtterance=null;if(continueText&&activeIndex<sentences.length-1){speakSentence(activeIndex+1,true);return}document.querySelector('#listeningStatus').textContent=continueText?'Gesamter Text beendet – beantworte jetzt die Fragen':`Satz ${activeIndex+1} von ${sentences.length} beendet`};
  utterance.onerror=()=>{if(run===listeningRun)document.querySelector('#listeningStatus').textContent='Die Wiedergabe konnte nicht gestartet werden.'};
  setTimeout(()=>{if(run===listeningRun)window.speechSynthesis.speak(utterance)},150)
}
function speakListening(){speakSentence(0)}
function seekListening(step){speakSentence(listeningSentenceIndex+step)}
document.querySelector('#playListening').addEventListener('click',()=>speakSentence(listeningSentenceIndex,true));
document.querySelector('#restartListening').addEventListener('click',()=>speakSentence(0,true));
document.querySelector('#backListening').addEventListener('click',()=>seekListening(-1));
document.querySelector('#repeatListening').addEventListener('click',()=>speakSentence(listeningSentenceIndex));
document.querySelector('#forwardListening').addEventListener('click',()=>seekListening(1));
document.querySelector('#pauseListening').addEventListener('click',async e=>{
  if(nativeTts){
    if(listeningUtterance){listeningRun++;await nativeTts.stop().catch(()=>{});listeningUtterance=null;listeningPaused=true;e.currentTarget.textContent='▶ Fortsetzen';document.querySelector('#listeningStatus').textContent='Wiedergabe pausiert';return}
    if(listeningPaused){listeningPaused=false;speakSentence(listeningSentenceIndex,listeningContinueText);return}
    speakSentence(listeningSentenceIndex);return
  }
  if(!listeningUtterance){speakSentence(listeningSentenceIndex);return}
  if(listeningPaused){window.speechSynthesis.resume();listeningPaused=false;e.currentTarget.textContent='⏸ Pause';document.querySelector('#listeningStatus').textContent=`Satz ${listeningSentenceIndex+1} · Wiedergabe läuft …`}
  else{window.speechSynthesis.pause();listeningPaused=true;e.currentTarget.textContent='▶ Fortsetzen';document.querySelector('#listeningStatus').textContent='Wiedergabe pausiert'}
});
listeningRate.addEventListener('change',()=>updateListeningTimeline());
document.querySelector('#stopListening').addEventListener('click',stopListening);listeningDate.addEventListener('change',renderListening);document.querySelector('#showTranscript').addEventListener('click',e=>{const box=document.querySelector('#listeningTranscript');box.hidden=!box.hidden;e.currentTarget.textContent=box.hidden?'Transkript anzeigen':'Transkript ausblenden'});document.querySelector('#clearListening').addEventListener('click',()=>{delete listeningState[listeningDate.value];localStorage.setItem(LISTENING_KEY,JSON.stringify(listeningState));renderListening();document.querySelector('#listeningScore').textContent='Antworten gelöscht'});document.querySelector('#checkListening').addEventListener('click',()=>{const item=currentListening();const saved=listeningState[listeningDate.value]||{answers:[]};let score=0;document.querySelectorAll('.listening-question').forEach((card,i)=>{const chosen=saved.answers?.[i];card.querySelectorAll('.listening-option').forEach(btn=>{const value=+btn.dataset.answer;btn.classList.toggle('correct',value===item.questions[i].answer);btn.classList.toggle('wrong',value===chosen&&value!==item.questions[i].answer)});if(chosen===item.questions[i].answer)score++;if(chosen!=null)recordDailyProgress('Hören',`listening:${listeningDate.value}:${item.id}:${i}`,1,5);card.querySelector('.listening-explanation').textContent=item.questions[i].why});saved.score=score;listeningState[listeningDate.value]=saved;localStorage.setItem(LISTENING_KEY,JSON.stringify(listeningState));document.querySelector('#listeningScore').textContent=`${score} von 2 richtig`});renderListening();
const verbPronunciationMode=document.querySelector('#verbPronunciationMode');const articlePronunciationMode=document.querySelector('#articlePronunciationMode');const savedPronunciationMode=localStorage.getItem(PRONUNCIATION_MODE_KEY)||'word';verbPronunciationMode.value=savedPronunciationMode;articlePronunciationMode.value=savedPronunciationMode;
function setPronunciationMode(value){verbPronunciationMode.value=value;articlePronunciationMode.value=value;localStorage.setItem(PRONUNCIATION_MODE_KEY,value)}verbPronunciationMode.addEventListener('change',()=>setPronunciationMode(verbPronunciationMode.value));articlePronunciationMode.addEventListener('change',()=>setPronunciationMode(articlePronunciationMode.value));
async function speakPractice(text,button){
  document.querySelectorAll('.pronounce-word.speaking,.pronounce-example.speaking').forEach(x=>x.classList.remove('speaking'));
  if(nativeTts){
    try{
      await nativeTts.stop().catch(()=>{});
      button.classList.add('speaking');
      await nativeTts.speak({text,lang:'de-DE',rate:.9,pitch:1,volume:1,voice:listeningVoice.value===''?-1:+listeningVoice.value,queueStrategy:0});
    }catch(error){
      button.title='Android-Sprachausgabe ist nicht verfügbar';
    }finally{
      button.classList.remove('speaking');
    }
    return
  }
  if(!('speechSynthesis'in window)){button.title='Auf diesem Gerät ist keine Sprachausgabe verfügbar';return}
  window.speechSynthesis.cancel();
  const utterance=new SpeechSynthesisUtterance(text);utterance.lang='de-DE';utterance.rate=.9;
  const selected=germanVoices.find(v=>v.voiceURI===listeningVoice.value)||germanVoices[0];if(selected)utterance.voice=selected;
  utterance.onstart=()=>button.classList.add('speaking');utterance.onend=utterance.onerror=()=>button.classList.remove('speaking');
  window.speechSynthesis.speak(utterance)
}
const verbs=window.GERMAN_VERBS;
const verbMeanings=window.GERMAN_VERB_MEANINGS||{};

const reflexiveVerbInfo={
  fühlen:{type:'also',case:'Akkusativ'},
  treffen:{type:'also',case:'Akkusativ'},
  erinnern:{type:'also',case:'Akkusativ',prep:'an + Akkusativ'},
  entschuldigen:{type:'also',case:'Akkusativ',prep:'für + Akkusativ'},
  setzen:{type:'also',case:'Akkusativ'},
  kümmern:{type:'fixed',case:'Akkusativ',prep:'um + Akkusativ'},
  freuen:{type:'also',case:'Akkusativ',prep:'auf/über + Akkusativ'},
  interessieren:{type:'also',case:'Akkusativ',prep:'für + Akkusativ'},
  verletzen:{type:'also',case:'Akkusativ'},
  verstecken:{type:'also',case:'Akkusativ'},
  entscheiden:{type:'also',case:'Akkusativ',prep:'für/gegen + Akkusativ'},
  bewegen:{type:'also',case:'Akkusativ'},
  melden:{type:'also',case:'Akkusativ',prep:'bei + Dativ / für + Akkusativ'},
  fürchten:{type:'also',case:'Akkusativ',prep:'vor + Dativ'},
  nähern:{type:'fixed',case:'Akkusativ',prep:'das Ziel steht im Dativ'},
  irren:{type:'fixed',case:'Akkusativ'},
  verlieben:{type:'fixed',case:'Akkusativ',prep:'in + Akkusativ'},
  wundern:{type:'fixed',case:'Akkusativ',prep:'über + Akkusativ'},
  bekennen:{type:'also',case:'Akkusativ',prep:'zu + Dativ'},
  beschäftigen:{type:'also',case:'Akkusativ',prep:'mit + Dativ'},
  vorbereiten:{type:'also',case:'Akkusativ',prep:'auf + Akkusativ'},
  beeilen:{type:'fixed',case:'Akkusativ'},
  aufregen:{type:'also',case:'Akkusativ',prep:'über + Akkusativ'},
  trauen:{type:'also',case:'Akkusativ',prep:'auch: jemandem trauen'},
  befinden:{type:'fixed',case:'Akkusativ'},
  vergnügen:{type:'fixed',case:'Akkusativ'},
  verhalten:{type:'fixed',case:'Akkusativ'},
  benehmen:{type:'fixed',case:'Akkusativ'},
};
const reflexivePronouns='mich · dich · sich · uns · euch · sich';
function verbDisplayName(verb){return reflexiveVerbInfo[verb.v]?'sich '+verb.v:verb.v}
function reflexiveVerbDetails(verb){
  const info=reflexiveVerbInfo[verb.v];
  if(!info)return '';
  const kind=info.type==='fixed'?'fest reflexiv':'auch reflexiv verwendbar';
  return '<div class="reflexive-verb-details"><span class="reflexive-verb-badge">Reflexiv · '+kind+'</span><span><b>Reflexivpronomen:</b> '+reflexivePronouns+'</span><span><b>Fall:</b> '+info.case+'</span>'+(info.prep?'<span><b>Typische Ergänzung:</b> '+info.prep+'</span>':'')+'</div>'
}

let verbPerson=0;const verbDate=document.querySelector('#verbDate');const verbCount=document.querySelector('#verbCount');const bookmarkVerbCount=document.querySelector('#bookmarkVerbCount');const bookmarkVerbCountPicker=document.querySelector('#bookmarkVerbCountPicker');const verbState=JSON.parse(localStorage.getItem(VERB_KEY)||'{}');verbDate.value=day;verbCount.value=localStorage.getItem(VERB_COUNT_KEY)||'2';bookmarkVerbCount.value=localStorage.getItem(VERB_BOOKMARK_COUNT_KEY)||'all';
let verbBookmarks=new Set();
try{verbBookmarks=new Set(JSON.parse(localStorage.getItem(VERB_BOOKMARKS_KEY)||'[]'))}catch(error){verbBookmarks=new Set()}
const verbNames=new Set(verbs.map(verb=>verb.v));
const legacyVerbContext=/\s+\((?:im Alltag|im Beruf|im Gespräch|im Team|bei Terminen|unterwegs)\)$/;
verbBookmarks=new Set([...verbBookmarks].map(name=>{
  if(verbNames.has(name))return name;
  const migrated=String(name).replace(legacyVerbContext,'');
  return verbNames.has(migrated)?migrated:null
}).filter(Boolean));
localStorage.setItem(VERB_BOOKMARKS_KEY,JSON.stringify([...verbBookmarks]));
const validBookmarkedVerbs=()=>verbs.filter(verb=>verbBookmarks.has(verb.v));
let weeklyVerbReview=false;
let bookmarkedVerbReview=false;
let bookmarkedVerbPage=0;
const shiftPracticeDate=(date,days)=>{const value=new Date(date+'T12:00:00Z');value.setUTCDate(value.getUTCDate()+days);return value.toISOString().slice(0,10)};
const verbExerciseDate=()=>weeklyVerbReview?shiftPracticeDate(verbDate.value,-7):verbDate.value;
const verbStorageKey=()=>bookmarkedVerbReview?`${verbDate.value}-bookmarks-${verbPerson}`:weeklyVerbReview?`${verbDate.value}-weekly-${verbExerciseDate()}-${verbPerson}`:`${verbDate.value}-${verbPerson}`;
const norm=s=>s.trim().toLocaleLowerCase('de-DE').replace(/\s+/g,' ');
function saveVerbBookmarks(){localStorage.setItem(VERB_BOOKMARKS_KEY,JSON.stringify([...verbBookmarks]))}
function dailyVerbs(){
  if(bookmarkedVerbReview){
    const bookmarked=validBookmarkedVerbs();
    if(bookmarkVerbCount.value==='all'){bookmarkedVerbPage=0;return bookmarked}
    const requested=Math.max(2,Math.min(10,+bookmarkVerbCount.value||2));
    const pageCount=Math.max(1,Math.ceil(bookmarked.length/requested));
    bookmarkedVerbPage=Math.min(bookmarkedVerbPage,pageCount-1);
    const start=bookmarkedVerbPage*requested;
    return bookmarked.slice(start,start+requested)
  }
  const n=Math.floor(new Date(verbExerciseDate()+'T12:00:00Z').getTime()/86400000);
  const start=(((n%verbs.length)+verbs.length)%verbs.length);
  return Array.from({length:+verbCount.value},(_,i)=>verbs[(start*5+i)%verbs.length])
}
function verbAnswers(v){return[v.pr[verbPerson],v.pa[verbPerson],v.pe[verbPerson]]}
function verbExample(v){
  let sentence=v.examples?.[verbPerson]||v.example||'';
  const firstPerson=v.examples?.[0]||v.example||'';
  const dativeReflexive=['mir','dir','sich','uns','euch','sich'];
  const accusativeReflexive=['mich','dich','sich','uns','euch','sich'];
  if(verbPerson&&/\bmir\b/.test(firstPerson)&&/\bmir\b/.test(sentence))sentence=sentence.replace(/\bmir\b/,dativeReflexive[verbPerson]);
  if(verbPerson&&/\bmich\b/.test(firstPerson)&&/\bmich\b/.test(sentence))sentence=sentence.replace(/\bmich\b/,accusativeReflexive[verbPerson]);
  return sentence
}
function replaceVerbForm(sentence,from,to){const index=sentence.indexOf(from);return index<0?sentence:sentence.slice(0,index)+to+sentence.slice(index+from.length)}
function keepTimeWordCase(source,replacement){return source[0]===source[0].toUpperCase()?replacement[0].toUpperCase()+replacement.slice(1):replacement}
function adaptExampleToPastTime(sentence){
  const replacements=[
    [/übermorgen/gi,'vorgestern'],
    [/\bmorgen\b/gi,'gestern'],
    [/\bheute\b/gi,'gestern'],
    [/\bim nächsten Jahr\b/gi,'im vergangenen Jahr'],
    [/\bnächstes Jahr\b/gi,'letztes Jahr'],
    [/\bim nächsten (Frühling|Sommer|Herbst|Winter)\b/gi,'im vergangenen $1'],
    [/\bnächsten (Frühling|Sommer|Herbst|Winter)\b/gi,'letzten $1'],
    [/\bim kommenden (Frühling|Sommer|Herbst|Winter)\b/gi,'im vergangenen $1'],
    [/\bkommenden (Frühling|Sommer|Herbst|Winter)\b/gi,'vergangenen $1'],
    [/\bim nächsten Monat\b/gi,'im vergangenen Monat'],
    [/\bnächsten Monat\b/gi,'letzten Monat'],
    [/\bin der nächsten Woche\b/gi,'in der vergangenen Woche'],
    [/\bnächste Woche\b/gi,'letzte Woche'],
    [/\bam nächsten (Montag|Dienstag|Mittwoch|Donnerstag|Freitag|Samstag|Sonntag)\b/gi,'am vergangenen $1'],
    [/\bnächsten (Montag|Dienstag|Mittwoch|Donnerstag|Freitag|Samstag|Sonntag)\b/gi,'letzten $1'],
    [/\bdieses Jahr\b/gi,'letztes Jahr'],
    [/\bdiesen Monat\b/gi,'letzten Monat'],
    [/\bdiese Woche\b/gi,'letzte Woche'],
    [/\bam kommenden Wochenende\b/gi,'am vergangenen Wochenende'],
    [/\bin zwei Tagen\b/gi,'vor zwei Tagen'],
    [/\bin drei Tagen\b/gi,'vor drei Tagen']
  ];
  return replacements.reduce((text,[pattern,replacement])=>text.replace(pattern,(match,...args)=>{
    const expanded=replacement.replace(/\$(\d+)/g,(_,number)=>args[Number(number)-1]||'');
    return keepTimeWordCase(match,expanded)
  }),sentence)
}
function verbTenseExamples(v){
  const present=verbExample(v);
  const presentParts=String(v.pr[verbPerson]||'').trim().split(/\s+/);
  const pastParts=String(v.pa[verbPerson]||'').trim().split(/\s+/);
  const perfectParts=String(v.pe[verbPerson]||'').trim().split(/\s+/);
  const finite=presentParts[0]||'';
  const past=adaptExampleToPastTime(finite&&pastParts[0]?replaceVerbForm(present,finite,pastParts[0]):present);
  let perfect=finite&&perfectParts[0]?replaceVerbForm(present,finite,perfectParts[0]):present;
  const punctuation=(perfect.match(/[.!?]$/)||['.'])[0];
  const body=perfect.replace(/[.!?]$/,'');
  const clauseBreak=body.indexOf(',');
  let mainClause=clauseBreak>=0?body.slice(0,clauseBreak):body;
  const followingClause=clauseBreak>=0?body.slice(clauseBreak):'';
  const reflexiveWords=new Set(['mich','dich','sich','uns','euch']);
  if(presentParts.length>1&&!reflexiveWords.has(presentParts[1])){
    const particle=presentParts[presentParts.length-1];
    mainClause=mainClause.replace(new RegExp('\\s+'+particle+'\\s*$','i'),'')
  }
  const cleanVerb=v.v.replace(/\s*\([^)]*\)\s*$/,'').replace(/^sich\s+/,'').trim();
  const modalWords=new Set(['können','müssen','dürfen','sollen','wollen']);
  const remainder=mainClause.slice(Math.max(0,mainClause.indexOf(perfectParts[0])+perfectParts[0].length));
  const perfectEnd=modalWords.has(cleanVerb)&&/\b[A-Za-zÄÖÜäöüß]+en\b/.test(remainder)?cleanVerb:(perfectParts[perfectParts.length-1]||cleanVerb);
  if(perfectEnd&&!mainClause.endsWith(' '+perfectEnd))mainClause+=' '+perfectEnd;
  perfect=adaptExampleToPastTime(mainClause+followingClause+punctuation);
  return [present,past,perfect]
}
function updateVerbBookmarkButton(button,name){
  const bookmarked=verbBookmarks.has(name);
  button.classList.toggle('active',bookmarked);
  button.textContent=bookmarked?'★':'☆';
  button.setAttribute('aria-pressed',String(bookmarked));
  button.setAttribute('aria-label',bookmarked?`${name} nicht mehr merken`:`${name} als schwierig merken`);
  button.title=bookmarked?'Lesezeichen entfernen':'Verb als schwierig merken'
}
function renderVerbs(){
  const key=verbStorageKey();
  const saved=verbState[key]||{};
  const box=document.querySelector('#verbCards');
  const items=dailyVerbs();
  box.innerHTML='';
  if(bookmarkedVerbReview&&!items.length){
    box.innerHTML='<div class="verb-bookmark-empty"><b>Noch keine Verben gemerkt</b><p>Öffne die täglichen Verben und tippe bei einem schwierigen Verb auf ☆.</p></div>';
    document.querySelector('#verbScore').textContent='Keine gemerkten Verben';
    updateVerbPracticeModeUi();
    return
  }
  items.forEach((v,i)=>{
    const values=saved[v.v]||['','',''];
    const tenseExamples=verbTenseExamples(v);
    const card=document.createElement('article');
    card.className='verb-card';
    const displayIndex=bookmarkedVerbReview&&bookmarkVerbCount.value!=='all'?bookmarkedVerbPage*(+bookmarkVerbCount.value||2)+i+1:i+1;
    card.innerHTML=`<div class="practice-word-head"><h3>${displayIndex}. ${esc(verbDisplayName(v))}</h3><div class="practice-word-actions"><button class="bookmark-verb" type="button"></button><button class="pronounce-word" type="button" aria-label="${esc(verbDisplayName(v))} anhören" title="Aussprache anhören">🔊</button></div></div><span class="meaning">${verbMeanings[v.v]||'English meaning unavailable'}</span>${reflexiveVerbDetails(v)}${['Präsens','Präteritum','Perfekt'].map((t,j)=>`<div class="verb-form-block"><label class="verb-field"><span>${t}</span><input data-form="${j}" autocomplete="off" value="${values[j]||''}" placeholder="${j===2?'Hilfsverb + Partizip':'Verbform'}"><small class="verb-answer"></small></label><details class="form-example"><summary>Beispielsatz</summary><div class="form-example-content"><p>${esc(tenseExamples[j])}</p><button class="pronounce-example" data-example="${j}" type="button" aria-label="${t}-Beispiel anhören" title="Beispielsatz anhören">🔊</button></div></details></div>`).join('')}${v.exampleNote?`<p class="verb-example-note">${esc(v.exampleNote)}</p>`:''}<button class="check-verb">Antwort prüfen</button>`;
    const bookmarkButton=card.querySelector('.bookmark-verb');
    updateVerbBookmarkButton(bookmarkButton,v.v);
    bookmarkButton.addEventListener('click',()=>{
      if(verbBookmarks.has(v.v))verbBookmarks.delete(v.v);else verbBookmarks.add(v.v);
      saveVerbBookmarks();
      if(bookmarkedVerbReview)renderVerbs();else{updateVerbBookmarkButton(bookmarkButton,v.v);updateVerbPracticeModeUi()}
    });
    card.querySelectorAll('input').forEach((input,j)=>input.addEventListener('input',()=>{
      if(!verbState[key])verbState[key]={};
      verbState[key][v.v]=[...card.querySelectorAll('input')].map(x=>x.value);
      localStorage.setItem(VERB_KEY,JSON.stringify(verbState));
      input.classList.remove('correct','wrong');
      input.nextElementSibling.textContent=''
    }));
    card.querySelectorAll('.pronounce-example').forEach(button=>button.addEventListener('click',event=>speakPractice(tenseExamples[+button.dataset.example],event.currentTarget)));
    card.querySelector('.pronounce-word').addEventListener('click',event=>{
      const exampleMode=verbPronunciationMode.value==='example';
      if(exampleMode)card.querySelectorAll('.form-example').forEach(example=>example.open=true);
      speakPractice(exampleMode?tenseExamples.join(' '):verbDisplayName(v),event.currentTarget)
    });
    card.querySelector('.check-verb').addEventListener('click',()=>checkVerb(card,v));
    box.append(card)
  });
  document.querySelector('#verbScore').textContent=`0 von ${items.length*3} Formen richtig`;
  updateVerbPracticeModeUi()
}
function checkVerb(card,v){
  const answers=verbAnswers(v),inputs=[...card.querySelectorAll('input')];
  inputs.forEach((input,i)=>{
    const ok=norm(input.value)===norm(answers[i]);
    input.classList.toggle('correct',ok);
    input.classList.toggle('wrong',!ok);
    input.nextElementSibling.textContent=ok?'':`Richtig: ${answers[i]}`
  });
  if(inputs.every(input=>input.value.trim())){
    const mode=bookmarkedVerbReview?'verb-bookmark-review':weeklyVerbReview?'verb-weekly-review':'verb';
    recordDailyProgress('Sprechen',`${mode}:${verbDate.value}:${verbExerciseDate()}:${verbPerson}:${v.v}`,1,3);
    window.dispatchEvent(new CustomEvent('verb-practised',{detail:{date:verbDate.value,name:v.v}}))
  }
  const correct=document.querySelectorAll('.verb-card input.correct').length;
  const total=document.querySelectorAll('.verb-card input').length;
  document.querySelector('#verbScore').textContent=`${correct} von ${total} Formen richtig`
}
window.addEventListener('verb-review-completed',event=>{const {date,name}=event.detail||{};if(date===day&&name)recordDailyProgress('Sprechen',`verb-review:${date}:${name}`,1,3)});
document.querySelectorAll('.person').forEach(btn=>btn.addEventListener('click',()=>{document.querySelectorAll('.person').forEach(x=>x.classList.remove('active'));btn.classList.add('active');verbPerson=+btn.dataset.person;renderVerbs()}));
function updateVerbPracticeModeUi(){
  const weeklyButton=document.querySelector('#reviewLastWeekVerbs');
  const bookmarkButton=document.querySelector('#reviewBookmarkedVerbs');
  const status=document.querySelector('#weeklyVerbReviewStatus');
  weeklyButton.classList.toggle('active',weeklyVerbReview);
  bookmarkButton.classList.toggle('active',bookmarkedVerbReview);
  bookmarkVerbCountPicker.hidden=!bookmarkedVerbReview;
  const pager=document.querySelector('#bookmarkVerbPager');
  weeklyButton.textContent=weeklyVerbReview?'Heutige Verben anzeigen':'↶ Letzte Woche wiederholen';
  const validBookmarkCount=validBookmarkedVerbs().length;
  bookmarkButton.textContent=bookmarkedVerbReview?'Heutige Verben anzeigen':`★ Gemerkte Verben üben (${validBookmarkCount})`;
  if(bookmarkedVerbReview){
    const showAll=bookmarkVerbCount.value==='all';
    const pageSize=showAll?Math.max(1,validBookmarkCount):Math.max(2,Math.min(10,+bookmarkVerbCount.value||2));
    const pageCount=Math.max(1,Math.ceil(validBookmarkCount/pageSize));
    bookmarkedVerbPage=Math.min(bookmarkedVerbPage,pageCount-1);
    const first=validBookmarkCount?bookmarkedVerbPage*pageSize+1:0;
    const last=Math.min(validBookmarkCount,(bookmarkedVerbPage+1)*pageSize);
    pager.hidden=showAll||validBookmarkCount<=pageSize;
    document.querySelector('#bookmarkVerbPageStatus').textContent=`${first}–${last} von ${validBookmarkCount}`;
    document.querySelector('#previousBookmarkedVerbs').disabled=bookmarkedVerbPage===0;
    document.querySelector('#nextBookmarkedVerbs').disabled=bookmarkedVerbPage>=pageCount-1;
    status.textContent=showAll?`Alle ${validBookmarkCount} gemerkten Verben`:`${first}–${last} von ${validBookmarkCount} gemerkten Verben`;
  }else{
    pager.hidden=true;
    if(weeklyVerbReview)status.textContent=`Wiederholung vom ${formatEntryDate(verbExerciseDate())}`;
    else status.textContent='Aktuelle Tagesverben'
  }
}
document.querySelector('#reviewLastWeekVerbs').addEventListener('click',()=>{
  const activate=!weeklyVerbReview;
  weeklyVerbReview=activate;
  bookmarkedVerbReview=false;
  updateVerbPracticeModeUi();
  renderVerbs()
});
document.querySelector('#reviewBookmarkedVerbs').addEventListener('click',()=>{
  const activate=!bookmarkedVerbReview;
  bookmarkedVerbReview=activate;
  weeklyVerbReview=false;
  bookmarkedVerbPage=0;
  updateVerbPracticeModeUi();
  renderVerbs()
});
verbDate.addEventListener('change',()=>{
  weeklyVerbReview=false;
  bookmarkedVerbReview=false;
  updateVerbPracticeModeUi();
  renderVerbs()
});
verbCount.addEventListener('change',()=>{localStorage.setItem(VERB_COUNT_KEY,verbCount.value);renderVerbs()});
bookmarkVerbCount.addEventListener('change',()=>{localStorage.setItem(VERB_BOOKMARK_COUNT_KEY,bookmarkVerbCount.value);bookmarkedVerbPage=0;if(bookmarkedVerbReview)renderVerbs()});
document.querySelector('#previousBookmarkedVerbs').addEventListener('click',()=>{if(bookmarkedVerbPage>0){bookmarkedVerbPage--;renderVerbs()}});
document.querySelector('#nextBookmarkedVerbs').addEventListener('click',()=>{
 const total=validBookmarkedVerbs().length;
 const pageSize=Math.max(2,Math.min(10,+bookmarkVerbCount.value||2));
 if((bookmarkedVerbPage+1)*pageSize<total){bookmarkedVerbPage++;renderVerbs()}
});
document.querySelector('#clearVerbs').addEventListener('click',()=>{delete verbState[verbStorageKey()];localStorage.setItem(VERB_KEY,JSON.stringify(verbState));renderVerbs()});
updateVerbPracticeModeUi();
renderVerbs();
const nouns=window.GERMAN_NOUNS;
const nounMeanings=window.GERMAN_NOUN_MEANINGS||{};
const nounExamples=window.GERMAN_NOUN_EXAMPLES||{};
const articleDate=document.querySelector('#articleDate');const articleState=JSON.parse(localStorage.getItem(ARTICLE_KEY)||'{}');const articleMistakes=JSON.parse(localStorage.getItem(ARTICLE_MISTAKES_KEY)||'{}');articleDate.value=day;
let weeklyArticleReview=false;
const articleExerciseDate=()=>weeklyArticleReview?shiftPracticeDate(articleDate.value,-7):articleDate.value;
const articleStorageKey=()=>weeklyArticleReview?`${articleDate.value}|weekly:${articleExerciseDate()}`:articleDate.value;
function dailyNouns(){const sourceDate=articleExerciseDate();const n=Math.floor(new Date(sourceDate+'T12:00:00Z').getTime()/86400000);const start=(((n%nouns.length)+nouns.length)%nouns.length);const base=Array.from({length:10},(_,i)=>nouns[(start*10+i)%nouns.length]);if(weeklyArticleReview)return base;const due=Object.entries(articleMistakes).filter(([,v])=>v.count>0&&v.lastDate<articleDate.value).sort((a,b)=>b[1].count-a[1].count).slice(0,3).map(([name])=>nouns.find(x=>x[1]===name)).filter(Boolean);return[...due,...base.filter(x=>!due.some(d=>d[1]===x[1]))].slice(0,10)}
function renderArticles(){const storageKey=articleStorageKey(),saved=articleState[storageKey]||{};const box=document.querySelector('#articleCards');box.innerHTML='';dailyNouns().forEach(([answer,noun,plural],i)=>{const card=document.createElement('article');card.className='article-card';card.dataset.answer=answer;card.dataset.plural=plural||'';card.innerHTML=`<div class="practice-word-head article-word-head"><h3>${i+1}. ${noun}</h3><button class="pronounce-word" type="button" aria-label="${answer} ${esc(noun)} anhören" title="Artikel und Wort anhören">🔊</button></div><span class="noun-meaning">${nounMeanings[noun]||'English meaning unavailable'}</span><details class="practice-example"><summary>Beispielsatz anzeigen</summary><p>${esc(nounExamples[noun]||'')}</p></details><div class="article-choices">${['der','die','das'].map(a=>`<button class="article-choice${saved[noun]===a?' selected':''}" data-article="${a}">${a}</button>`).join('')}</div><small class="article-feedback"></small><small class="article-plural"></small>`;card.querySelector('.pronounce-word').addEventListener('click',event=>{const exampleMode=articlePronunciationMode.value==='example';if(exampleMode)card.querySelector('.practice-example').open=true;speakPractice(exampleMode?nounExamples[noun]:`${answer} ${noun}`,event.currentTarget)});card.querySelectorAll('.article-choice').forEach(btn=>btn.addEventListener('click',()=>{card.querySelectorAll('.article-choice').forEach(x=>x.classList.remove('selected'));btn.classList.add('selected');if(!articleState[storageKey])articleState[storageKey]={};articleState[storageKey][noun]=btn.dataset.article;localStorage.setItem(ARTICLE_KEY,JSON.stringify(articleState));card.classList.remove('correct','wrong');card.querySelector('.article-feedback').textContent='';card.querySelector('.article-plural').textContent=''}));box.append(card)});document.querySelector('#articleScore').textContent='Noch nicht geprüft'}
function checkArticles(){let right=0;document.querySelectorAll('.article-card').forEach(card=>{const chosen=card.querySelector('.selected')?.dataset.article;const ok=chosen===card.dataset.answer;const noun=card.querySelector('h3').textContent.replace(/^\d+\.\s*/, '');card.classList.toggle('correct',ok);card.classList.toggle('wrong',!ok);if(ok){right++;if(articleMistakes[noun])articleMistakes[noun].count=Math.max(0,articleMistakes[noun].count-1)}else if(chosen){articleMistakes[noun]={count:(articleMistakes[noun]?.count||0)+1,lastDate:articleDate.value};logMistake('Artikel',chosen+' '+noun,card.dataset.answer+' '+noun)}card.querySelector('.article-feedback').textContent=ok?'Richtig ✓':`Richtig: ${card.dataset.answer}`;card.querySelector('.article-plural').textContent=card.dataset.plural?`Plural: die ${card.dataset.plural}`:'';if(chosen)recordDailyProgress('Wortschatz',`${weeklyArticleReview?'article-weekly-review':'article'}:${articleDate.value}:${articleExerciseDate()}:${noun}`,1,1)});localStorage.setItem(ARTICLE_MISTAKES_KEY,JSON.stringify(articleMistakes));document.querySelector('#articleScore').textContent=`${right} von 10 richtig`}
function updateWeeklyArticleReviewUi(){
  const button=document.querySelector('#reviewLastWeekArticles'),status=document.querySelector('#weeklyArticleReviewStatus');
  button.classList.toggle('active',weeklyArticleReview);
  button.textContent=weeklyArticleReview?'Heutige Wörter anzeigen':'↶ Letzte Woche wiederholen';
  status.textContent=weeklyArticleReview?`Wiederholung vom ${formatEntryDate(articleExerciseDate())}`:'Aktuelle Tageswörter'
}
document.querySelector('#reviewLastWeekArticles').addEventListener('click',()=>{weeklyArticleReview=!weeklyArticleReview;updateWeeklyArticleReviewUi();renderArticles()});
articleDate.addEventListener('change',()=>{weeklyArticleReview=false;updateWeeklyArticleReviewUi();renderArticles()});document.querySelector('#checkArticles').addEventListener('click',checkArticles);document.querySelector('#clearArticles').addEventListener('click',()=>{delete articleState[articleStorageKey()];localStorage.setItem(ARTICLE_KEY,JSON.stringify(articleState));renderArticles()});updateWeeklyArticleReviewUi();renderArticles();
const caseExercises=window.GERMAN_CASE_EXERCISES||[];const caseDate=document.querySelector('#caseDate');const caseCount=document.querySelector('#caseCount');const caseState=JSON.parse(localStorage.getItem(CASE_KEY)||'{}');const caseCategories=['Artikel & Endungen','Verben & Kasus','Pronomen','Wo oder wohin?','Zwei Objekte','Fehler korrigieren','Alltagsdialoge'];let activeCaseCategory='Gemischt';caseDate.value=day;caseCount.value=localStorage.getItem(CASE_COUNT_KEY)||'5';
function caseStateKey(){return`${caseDate.value}|${activeCaseCategory}`}
function dailyCaseExercises(){const seed=Math.floor(new Date(caseDate.value+'T12:00:00Z').getTime()/86400000),count=+caseCount.value;if(activeCaseCategory!=='Gemischt'){const pool=caseExercises.filter(x=>x.category===activeCaseCategory);return Array.from({length:count},(_,i)=>pool[((seed*15+i)%pool.length+pool.length)%pool.length])}return Array.from({length:count},(_,i)=>{const category=caseCategories[i%caseCategories.length],pool=caseExercises.filter(x=>x.category===category),round=Math.floor(i/caseCategories.length);return pool[((seed*3+round+i*11)%pool.length+pool.length)%pool.length]})}
function saveCaseState(){localStorage.setItem(CASE_KEY,JSON.stringify(caseState))}
function renderCases(){const key=caseStateKey();const saved=caseState[key]||{};const items=dailyCaseExercises();const box=document.querySelector('#caseCards');box.innerHTML=items.map((item,index)=>{const entry=saved[item.id]||{};return `<article class="case-card${entry.checked?' checked':''}" data-case-id="${item.id}"><span>${esc(item.category)} · AUFGABE ${index+1}</span><h3>${esc(item.prompt)}</h3><div class="case-options">${item.options.map(option=>`<button type="button" class="case-option${entry.selected===option?' selected':''}${entry.checked&&option===item.answer?' correct':''}${entry.checked&&entry.selected===option&&option!==item.answer?' wrong':''}" data-case-option="${esc(option)}">${esc(option)}</button>`).join('')}</div><p class="case-explanation"><strong>Grammatik:</strong> ${esc(item.explanation)}</p></article>`}).join('');box.querySelectorAll('.case-option').forEach(button=>button.addEventListener('click',()=>{const card=button.closest('.case-card');const item=items.find(x=>x.id===card.dataset.caseId);if(!caseState[key])caseState[key]={};caseState[key][item.id]={...(caseState[key][item.id]||{}),selected:button.dataset.caseOption,checked:false};saveCaseState();renderCases()}));const answered=items.filter(item=>saved[item.id]?.selected).length;const right=items.filter(item=>saved[item.id]?.checked&&saved[item.id]?.selected===item.answer).length;document.querySelector('#caseProgressText').textContent=`${answered} von ${items.length} beantwortet`;document.querySelector('#caseSetLabel').textContent=activeCaseCategory==='Gemischt'?'Gemischte Tagesübung':activeCaseCategory;document.querySelector('#caseScore').textContent=items.some(item=>saved[item.id]?.checked)?`${right} von ${items.length} richtig`:'Noch nicht geprüft'}
function checkCases(){const key=caseStateKey();if(!caseState[key])caseState[key]={};dailyCaseExercises().forEach(item=>{const entry=caseState[key][item.id]||{};entry.checked=true;if(entry.selected)recordDailyProgress('Grammatik',`case:${caseDate.value}:${activeCaseCategory}:${item.id}`,1,2);caseState[key][item.id]=entry});saveCaseState();renderCases()}
document.querySelectorAll('.case-tab').forEach(button=>button.addEventListener('click',()=>{activeCaseCategory=button.dataset.caseCategory;document.querySelectorAll('.case-tab').forEach(x=>x.classList.toggle('active',x===button));renderCases()}));caseDate.addEventListener('change',renderCases);caseCount.addEventListener('change',()=>{localStorage.setItem(CASE_COUNT_KEY,caseCount.value);renderCases()});document.querySelector('#checkCases').addEventListener('click',checkCases);document.querySelector('#clearCases').addEventListener('click',()=>{delete caseState[caseStateKey()];saveCaseState();renderCases()});renderCases();
const VOCAB_KEY='deutsch-c1-vocabulary-v1';const vocabularyState=JSON.parse(localStorage.getItem(VOCAB_KEY)||'{}');const vocabularyDate=document.querySelector('#vocabularyDate');vocabularyDate.value=day;
const vocabularyLookup={};const vocabularyExactLookup={};
const cleanVocabularyWord=value=>String(value||'').trim().replace(/^(der|die|das)\s+/i,'').replace(/\s+/g,' ');
const normalizeVocabularyWord=value=>cleanVocabularyWord(value).toLocaleLowerCase('de-DE');
const addVocabularyLookup=(surface,data)=>{const exact=cleanVocabularyWord(surface),key=normalizeVocabularyWord(surface);if(exact&&!vocabularyExactLookup[exact])vocabularyExactLookup[exact]=data;if(key&&!vocabularyLookup[key])vocabularyLookup[key]=data};
nouns.forEach(([article,word,plural])=>{const meaning=nounMeanings[word]||nounMeanings[normalizeVocabularyWord(word)]||'';const gender={der:'Maskulin',die:'Feminin',das:'Neutrum'}[article]||'';const data={meaning,pos:'Nomen',gender,base:word};addVocabularyLookup(word,data);addVocabularyLookup(`${article} ${word}`,data);if(plural)addVocabularyLookup(plural,data)});
verbs.forEach(verb=>{const base=verb.v.replace(/\s*\([^)]*\)\s*$/,'').trim();const meaning=verbMeanings[verb.v]||verbMeanings[base]||'';const data={meaning,pos:'Verb',gender:'',base};addVocabularyLookup(base,data);[...(verb.pr||[]),...(verb.pa||[])].forEach(form=>addVocabularyLookup(form,data));(verb.pe||[]).forEach(form=>{addVocabularyLookup(form,data);addVocabularyLookup(form.replace(/^(habe|hast|hat|haben|habt|bin|bist|ist|sind|seid)\s+/i,''),data)})});
Object.entries(nounMeanings).forEach(([word,meaning])=>addVocabularyLookup(word,{meaning,pos:'Nomen',gender:'',base:word}));
Object.entries(verbMeanings).forEach(([word,meaning])=>addVocabularyLookup(word,{meaning,pos:'Verb',gender:'',base:word}));
(window.GERMAN_ENGLISH_DICTIONARY||[]).forEach(([word,meaning,pos,gender])=>addVocabularyLookup(word,{meaning,pos,gender:gender||'',base:word}));
const resolveVocabulary=value=>vocabularyExactLookup[cleanVocabularyWord(value)]||vocabularyLookup[normalizeVocabularyWord(value)]||null;
function syncVocabularyProgress(){
  const events=progressEvents(),prefix=`vocabulary:${day}:`;
  Object.keys(events).forEach(id=>{if(id.startsWith(prefix))delete events[id]});
  (vocabularyState[day]||[]).forEach((entry,index)=>{if(entry?.word?.trim()&&entry?.meaning?.trim())events[`${prefix}${index}`]={area:'Wortschatz',units:1,minutes:1}});
  save()
}
function renderVocabulary(){const entries=vocabularyState[vocabularyDate.value]||Array.from({length:5},()=>({word:'',gender:'',pos:'',meaning:''}));const rows=document.querySelector('#vocabularyRows');const posOptions=['Nomen','Verb','Adjektiv','Adverb','Pronomen','Präposition','Konjunktion','Artikel','Partikel','Numerale','Interjektion','Artikel / Pronomen','Artikel / Numerale','Präposition + Artikel','Redewendung','Sonstiges'];const genderOptions=[['Maskulin','der · Maskulin'],['Feminin','die · Feminin'],['Neutrum','das · Neutrum']];rows.innerHTML=entries.map((entry,i)=>{entry=entry||{};return `<tr><td>${i+1}</td><td><select class="vocabulary-gender" data-index="${i}"><option value="">–</option>${genderOptions.map(([value,label])=>`<option value="${value}"${entry.gender===value?' selected':''}>${label}</option>`).join('')}</select></td><td><input class="vocabulary-word" data-index="${i}" value="${esc(entry.word||'')}" placeholder="Deutsches Wort" autocomplete="off"></td><td><select class="vocabulary-pos" data-index="${i}"><option value="">Auswählen …</option>${posOptions.map(pos=>`<option value="${pos}"${entry.pos===pos?' selected':''}>${pos}</option>`).join('')}</select></td><td><input class="vocabulary-meaning${entry.auto?' vocabulary-auto':''}" data-index="${i}" value="${esc(entry.meaning||'')}" placeholder="English meaning"></td><td>${i>=5?`<button type="button" class="remove-vocabulary-row" data-index="${i}" aria-label="Zeile ${i+1} entfernen">Entfernen</button>`:''}</td></tr>`}).join('');rows.querySelectorAll('.vocabulary-word').forEach(input=>input.addEventListener('input',()=>{const i=+input.dataset.index;if(!vocabularyState[vocabularyDate.value])vocabularyState[vocabularyDate.value]=Array.from({length:5},()=>({word:'',gender:'',pos:'',meaning:''}));const entry=vocabularyState[vocabularyDate.value][i]||{};entry.word=input.value;const found=resolveVocabulary(input.value);if(found?.meaning){entry.meaning=found.meaning;entry.auto=true;const meaning=rows.querySelector(`.vocabulary-meaning[data-index="${i}"]`);meaning.value=found.meaning;meaning.classList.add('vocabulary-auto')}else if(entry.auto){entry.meaning='';entry.auto=false;const meaning=rows.querySelector(`.vocabulary-meaning[data-index="${i}"]`);meaning.value='';meaning.classList.remove('vocabulary-auto')}if(found?.pos){entry.pos=found.pos;entry.posAuto=true;rows.querySelector(`.vocabulary-pos[data-index="${i}"]`).value=found.pos}else if(entry.posAuto){entry.pos='';entry.posAuto=false;rows.querySelector(`.vocabulary-pos[data-index="${i}"]`).value=''}if(found?.gender){entry.gender=found.gender;entry.genderAuto=true;rows.querySelector(`.vocabulary-gender[data-index="${i}"]`).value=found.gender}else if(entry.genderAuto){entry.gender='';entry.genderAuto=false;rows.querySelector(`.vocabulary-gender[data-index="${i}"]`).value=''}vocabularyState[vocabularyDate.value][i]=entry;localStorage.setItem(VOCAB_KEY,JSON.stringify(vocabularyState));if(vocabularyDate.value===day)syncVocabularyProgress()}));rows.querySelectorAll('.vocabulary-gender').forEach(input=>input.addEventListener('change',()=>{const i=+input.dataset.index;if(!vocabularyState[vocabularyDate.value])vocabularyState[vocabularyDate.value]=Array.from({length:5},()=>({word:'',gender:'',pos:'',meaning:''}));vocabularyState[vocabularyDate.value][i]={...(vocabularyState[vocabularyDate.value][i]||{}),gender:input.value,genderAuto:false,pos:input.value?'Nomen':vocabularyState[vocabularyDate.value][i]?.pos||''};if(input.value)rows.querySelector(`.vocabulary-pos[data-index="${i}"]`).value='Nomen';localStorage.setItem(VOCAB_KEY,JSON.stringify(vocabularyState))}));rows.querySelectorAll('.vocabulary-pos').forEach(input=>input.addEventListener('change',()=>{const i=+input.dataset.index;if(!vocabularyState[vocabularyDate.value])vocabularyState[vocabularyDate.value]=Array.from({length:5},()=>({word:'',gender:'',pos:'',meaning:''}));const entry={...(vocabularyState[vocabularyDate.value][i]||{}),pos:input.value,posAuto:false};if(input.value!=='Nomen'){entry.gender='';entry.genderAuto=false;rows.querySelector(`.vocabulary-gender[data-index="${i}"]`).value=''}vocabularyState[vocabularyDate.value][i]=entry;localStorage.setItem(VOCAB_KEY,JSON.stringify(vocabularyState))}));rows.querySelectorAll('.vocabulary-meaning').forEach(input=>input.addEventListener('input',()=>{const i=+input.dataset.index;if(!vocabularyState[vocabularyDate.value])vocabularyState[vocabularyDate.value]=Array.from({length:5},()=>({word:'',gender:'',pos:'',meaning:''}));vocabularyState[vocabularyDate.value][i]={...(vocabularyState[vocabularyDate.value][i]||{}),meaning:input.value,auto:false};input.classList.remove('vocabulary-auto');localStorage.setItem(VOCAB_KEY,JSON.stringify(vocabularyState));if(vocabularyDate.value===day)syncVocabularyProgress()}));rows.querySelectorAll('.remove-vocabulary-row').forEach(button=>button.addEventListener('click',()=>{const i=+button.dataset.index;if(vocabularyState[vocabularyDate.value]?.length>5){vocabularyState[vocabularyDate.value].splice(i,1);localStorage.setItem(VOCAB_KEY,JSON.stringify(vocabularyState));if(vocabularyDate.value===day)syncVocabularyProgress();renderVocabulary()}}));document.querySelector('#vocabularyStatus').textContent=`${entries.length} Zeilen · Offline-Wörterbuch: 10.000 Grundwörter plus erkannte Plural- und Verbformen · Bedeutung, Wortart und Genus werden automatisch ergänzt`}
vocabularyDate.addEventListener('change',renderVocabulary);document.querySelector('#addVocabularyRow').addEventListener('click',()=>{if(!vocabularyState[vocabularyDate.value])vocabularyState[vocabularyDate.value]=Array.from({length:5},()=>({word:'',gender:'',pos:'',meaning:''}));vocabularyState[vocabularyDate.value].push({word:'',gender:'',pos:'',meaning:''});localStorage.setItem(VOCAB_KEY,JSON.stringify(vocabularyState));renderVocabulary();document.querySelector('#vocabularyRows tr:last-child .vocabulary-word')?.focus()});document.querySelector('#clearVocabulary').addEventListener('click',()=>{const clearedDate=vocabularyDate.value;delete vocabularyState[clearedDate];localStorage.setItem(VOCAB_KEY,JSON.stringify(vocabularyState));if(clearedDate===day)syncVocabularyProgress();renderVocabulary()});renderVocabulary();
const corrections=window.GERMAN_CORRECTIONS;
const correctionDate=document.querySelector('#correctionDate');const correctionState=JSON.parse(localStorage.getItem(CORRECTION_KEY)||'{}');correctionDate.value=day;
function dailyCorrections(){const n=Math.floor(new Date(correctionDate.value+'T12:00:00Z').getTime()/86400000);const start=(((n%corrections.length)+corrections.length)%corrections.length);return Array.from({length:2},(_,i)=>corrections[(start*2+i)%corrections.length])}
function saveCorrections(){localStorage.setItem(CORRECTION_KEY,JSON.stringify(correctionState))}
const normalizeCorrectionAnswer=value=>String(value||'').normalize('NFC').trim().replace(/\s+/g,' ').replace(/[.!?]+$/,'');
function renderCorrections(){const saved=correctionState[correctionDate.value]||{};const box=document.querySelector('#correctionCards');box.innerHTML='';dailyCorrections().forEach((item,i)=>{const entry=saved[item.id]||{};const card=document.createElement('article');card.className='correction-card';card.innerHTML=`<span class="sentence-number">SATZ ${i+1}</span><blockquote>${item.wrong}</blockquote><label><span>Deine Korrektur</span><textarea lang="de" spellcheck="true" placeholder="Schreibe den vollständigen richtigen Satz …">${entry.text||''}</textarea></label><div class="correction-actions"><button type="button" class="check-correction">Antwort prüfen</button><button class="reveal-answer">${entry.revealed?'Musterlösung ausblenden':'Musterlösung anzeigen'}</button></div><small>Automatische Prüfung anhand der Musterlösung. Andere richtige Formulierungen können abweichen.</small><p class="correction-feedback ${entry.checkResult||''}" role="status">${entry.checkResult==='right'?'Richtig ✓':entry.checkResult==='wrong'?'Falsch ✗ – Bitte vergleiche deine Antwort mit der Musterlösung.':entry.checkResult==='empty'?'Bitte schreibe zuerst deine Korrektur.':''}</p><div class="model-answer${entry.revealed?' visible':''}"><span>MUSTERLÖSUNG</span><p>${item.correct}</p><small>${item.rule}</small><div><button data-rating="right" class="${entry.rating==='right'?'selected':''}">Das hatte ich richtig</button><button data-rating="practice" class="${entry.rating==='practice'?'selected':''}">Noch einmal üben</button></div></div>`;const textarea=card.querySelector('textarea');textarea.addEventListener('input',()=>{if(!correctionState[correctionDate.value])correctionState[correctionDate.value]={};correctionState[correctionDate.value][item.id]={...(correctionState[correctionDate.value][item.id]||{}),text:textarea.value,checkResult:null};card.querySelector('.correction-feedback').textContent='';saveCorrections()});card.querySelector('.check-correction').addEventListener('click',()=>{if(!correctionState[correctionDate.value])correctionState[correctionDate.value]={};const current=correctionState[correctionDate.value][item.id]||{};const text=textarea.value;const checkResult=!text.trim()?'empty':normalizeCorrectionAnswer(text)===normalizeCorrectionAnswer(item.correct)?'right':'wrong';correctionState[correctionDate.value][item.id]={...current,text,checkResult,revealed:checkResult==='wrong'||current.revealed};saveCorrections();renderCorrections()});card.querySelector('.reveal-answer').addEventListener('click',e=>{if(!correctionState[correctionDate.value])correctionState[correctionDate.value]={};const current=correctionState[correctionDate.value][item.id]||{};current.revealed=!current.revealed;correctionState[correctionDate.value][item.id]=current;saveCorrections();renderCorrections()});card.querySelectorAll('[data-rating]').forEach(btn=>btn.addEventListener('click',()=>{if(!correctionState[correctionDate.value])correctionState[correctionDate.value]={};correctionState[correctionDate.value][item.id]={...(correctionState[correctionDate.value][item.id]||{}),rating:btn.dataset.rating,revealed:true};recordDailyProgress('Schreiben',`correction:${correctionDate.value}:${item.id}`,1,5);saveCorrections();renderCorrections()}));box.append(card)});const ratings=Object.values(saved).map(x=>x.rating).filter(Boolean);const right=ratings.filter(x=>x==='right').length;document.querySelector('#correctionScore').textContent=ratings.length?`${right} von 2 selbstständig korrigiert`:'Noch nicht bewertet'}
correctionDate.addEventListener('change',renderCorrections);document.querySelector('#clearCorrections').addEventListener('click',()=>{delete correctionState[correctionDate.value];saveCorrections();renderCorrections()});renderCorrections();
const errorLog=JSON.parse(localStorage.getItem(ERROR_LOG_KEY)||'{}');
const labState=JSON.parse(localStorage.getItem(LAB_KEY)||'{}');
const labDate=document.querySelector('#labDate');labDate.value=day;let activeLab='endings';
const labNames={endings:'Endungen',spelling:'Rechtschreibung',natural:'Natürliches Deutsch',connectors:'Satzbau'};
function saveLabState(){localStorage.setItem(LAB_KEY,JSON.stringify(labState))}
function labDayState(type,create=false){if(create&&!labState[labDate.value])labState[labDate.value]={};if(create&&!labState[labDate.value][type])labState[labDate.value][type]={};return labState[labDate.value]?.[type]||{}}
function logMistake(category,wrong,correct){const id=category+'|'+wrong+'|'+correct;const old=errorLog[id]||{category,wrong,correct,count:0};old.count++;old.lastDate=day;errorLog[id]=old;localStorage.setItem(ERROR_LOG_KEY,JSON.stringify(errorLog));refreshInlineJournals()}
function labItems(list,count){const n=Math.floor(new Date(labDate.value+'T12:00:00Z').getTime()/86400000);return Array.from({length:count},(_,i)=>list[((n*count+i)%list.length+list.length)%list.length])}
function renderChoice(type,items){
  const saved=labDayState(type);
  return '<div class="drill-grid">'+items.map((x,i)=>{
    const opts=type==='endings'?x[2].split('|'):[x[0],x[1]].sort(()=>i%2?1:-1);
    const spellingPrompt=type==='spelling'&&x[0]==='versehen'&&x[1]==='verstehen'
      ? 'Welche Form passt? Ich kann deine Erklärung gut ___.':null;
    const prompt=type==='endings'?x[0]:spellingPrompt||'Welche Form ist richtig?';
    const answer=x[1],entry=saved[i]||{};
    return `<article class="mini-drill" data-index="${i}" data-answer="${esc(answer)}" data-category="${type}"><span>AUFGABE ${i+1}</span><p>${esc(prompt)}</p><div>${opts.map(o=>`<button type="button" data-choice="${esc(o)}" class="${entry.selected===o?'selected ':''}${entry.checked&&o===answer?'right':''}${entry.checked&&entry.selected===o&&o!==answer?' wrong':''}">${esc(o)}</button>`).join('')}</div><small>${entry.checked?(entry.selected===answer?'Richtig ✓':'Falsch ✗ – Richtig: '+esc(answer)):''}</small></article>`
  }).join('')+'</div>'
}
function renderConnectors(){
  const items=labItems(ERROR_LAB.connectors,3),saved=labDayState('connectors');
  return '<div class="drill-grid">'+items.map((x,i)=>{const entry=saved[i]||{};return `<article class="mini-drill connector-drill" data-index="${i}"><span>SATZ ${i+1}</span><p>${esc(x[0])}</p><textarea lang="de" spellcheck="true" placeholder="Schreibe den Satz richtig …">${esc(entry.text||'')}</textarea><button type="button" class="check-connector">Antwort prüfen</button><p class="correction-feedback ${entry.checkResult||''}" role="status">${entry.checkResult==='right'?'Richtig ✓':entry.checkResult==='wrong'?'Falsch ✗ – Bitte vergleiche deine Antwort mit der Musterlösung.':entry.checkResult==='empty'?'Bitte schreibe zuerst deinen Satz.':''}</p><small>Automatische Prüfung anhand der Musterlösung. Andere richtige Formulierungen können abweichen.</small><button type="button" class="show-connector">${entry.revealed?'Lösung ausblenden':'Lösung zeigen'}</button><div class="connector-answer${entry.revealed?' visible':''}"><b>${esc(x[1])}</b><small>${esc(x[2])}</small></div></article>`}).join('')+'</div>'
}
function renderLab(){
  const box=document.querySelector('#labContent'),items=activeLab==='connectors'?null:labItems(ERROR_LAB[activeLab],activeLab==='natural'?3:5);
  const exerciseHtml=activeLab==='connectors'?renderConnectors():renderChoice(activeLab,items);
  box.innerHTML=`<div class="lab-section-actions"><strong>${labNames[activeLab]}</strong><button type="button" class="clear-lab-answers">Antworten für diesen Tag löschen</button></div>${exerciseHtml}`;
  box.querySelectorAll('[data-choice]').forEach(btn=>btn.addEventListener('click',()=>{
    const card=btn.closest('.mini-drill'),index=card.dataset.index,answer=card.dataset.answer,ok=btn.dataset.choice===answer,stateForDay=labDayState(activeLab,true),oldEntry=stateForDay[index]||{};
    stateForDay[index]={selected:btn.dataset.choice,checked:true};recordDailyProgress(activeLab==='endings'?'Grammatik':'Wortschatz',`lab:${labDate.value}:${activeLab}:${index}`,1,2);saveLabState();renderLab()
  }));
  box.querySelectorAll('.connector-drill textarea').forEach(textarea=>textarea.addEventListener('input',()=>{
    const index=textarea.closest('.connector-drill').dataset.index,stateForDay=labDayState('connectors',true);
    stateForDay[index]={...(stateForDay[index]||{}),text:textarea.value,checkResult:null};const feedback=textarea.closest('.connector-drill').querySelector('.correction-feedback');feedback.textContent='';feedback.className='correction-feedback';saveLabState()
  }));
  box.querySelectorAll('.check-connector').forEach(btn=>btn.addEventListener('click',()=>{
    const card=btn.closest('.connector-drill'),index=card.dataset.index;
    const item=labItems(ERROR_LAB.connectors,3)[index],stateForDay=labDayState('connectors',true);
    const entry=stateForDay[index]||{},text=card.querySelector('textarea').value;
    const checkResult=!text.trim()?'empty':normalizeCorrectionAnswer(text)===normalizeCorrectionAnswer(item[1])?'right':'wrong';
    stateForDay[index]={...entry,text,checkResult,revealed:checkResult==='wrong'||entry.revealed};
    saveLabState();renderLab()
  }));
  box.querySelectorAll('.show-connector').forEach(btn=>btn.addEventListener('click',()=>{
    const card=btn.closest('.connector-drill'),index=card.dataset.index,item=labItems(ERROR_LAB.connectors,3)[index],stateForDay=labDayState('connectors',true),entry=stateForDay[index]||{},text=card.querySelector('textarea').value.trim(),revealed=!entry.revealed;
    stateForDay[index]={...entry,text,revealed};if(revealed&&text)recordDailyProgress('Grammatik',`lab:${labDate.value}:connectors:${index}`,1,2);saveLabState();renderLab()
  }));
  box.querySelector('.clear-lab-answers').addEventListener('click',()=>{if(labState[labDate.value]){delete labState[labDate.value][activeLab];if(!Object.keys(labState[labDate.value]).length)delete labState[labDate.value]}saveLabState();renderLab()});
}
document.querySelectorAll('.lab-tab').forEach(btn=>btn.addEventListener('click',()=>{document.querySelectorAll('.lab-tab').forEach(x=>x.classList.remove('active'));btn.classList.add('active');activeLab=btn.dataset.lab;renderLab();selectSectionTimer('lab-'+activeLab)}));
labDate.addEventListener('change',renderLab);renderLab();
const inlineJournalConfigs=[
  {selector:'.article-gym',category:'Artikel',title:'Artikel'}
];
function refreshInlineJournals(){
  inlineJournalConfigs.forEach(config=>{
    const section=document.querySelector(config.selector);if(!section)return;
    let journal=section.querySelector('.inline-error-journal');
    if(!journal){journal=document.createElement('section');journal.className='section-journal inline-error-journal';section.append(journal)}
    const rows=Object.entries(errorLog).filter(([,x])=>x.category===config.category).sort((a,b)=>b[1].count-a[1].count);
    journal.innerHTML=rows.length
      ?`<div class="section-journal-head"><h3>Fehlerjournal: ${config.title}</h3><button type="button" class="clear-inline-errors">Fehlerjournal leeren</button></div><div class="journal-list">${rows.slice(0,30).map(([id,x])=>`<article><span>${esc(x.category)}</span><div><s>${esc(x.wrong)}</s><b>${esc(x.correct)}</b></div><strong>${x.count}×</strong><button type="button" data-inline-mastered="${encodeURIComponent(id)}">Gelernt</button></article>`).join('')}</div>`
      :`<div class="section-journal-head"><h3>Fehlerjournal: ${config.title}</h3></div><div class="lab-empty"><b>Noch keine Fehler in diesem Bereich gespeichert</b><p>Fehler aus ${config.title} erscheinen ausschließlich hier.</p></div>`;
    journal.querySelector('.clear-inline-errors')?.addEventListener('click',()=>{Object.keys(errorLog).forEach(id=>{if(errorLog[id].category===config.category)delete errorLog[id]});localStorage.setItem(ERROR_LOG_KEY,JSON.stringify(errorLog));refreshInlineJournals()});
    journal.querySelectorAll('[data-inline-mastered]').forEach(btn=>btn.addEventListener('click',()=>{delete errorLog[decodeURIComponent(btn.dataset.inlineMastered)];localStorage.setItem(ERROR_LOG_KEY,JSON.stringify(errorLog));refreshInlineJournals()}))
  })
}
refreshInlineJournals();
const viewMap={overview:['.intro','.daily-defaults','.site-summary','.grid','.roadmap'],writing:['.writing-studio'],listening:['.listening-studio'],verbs:['.verb-gym'],articles:['.article-gym'],cases:['.case-gym'],prepositions:['.preposition-gym'],declension:['.declension-gym'],'n-declension':['.n-declension-studio'],correction:['.correction-gym'],notes:['.notes-studio'],'dative-verbs':['.dative-verbs-reference'],vocabulary:['.vocabulary-studio'],lab:['.error-lab'],'lab-endings':['.error-lab'],'lab-spelling':['.error-lab'],'lab-natural':['.error-lab'],'lab-connectors':['.error-lab'],grammar:['.grammar-reference'],pronunciation:['.pronunciation-studio']};
const allViews=Object.values(viewMap).flatMap(selectors=>selectors.flatMap(s=>[...document.querySelectorAll(s)]));

const SECTION_TIMER_KEY='deutsch-c1-section-timers-v2';
let sectionTimerData={};
try{sectionTimerData=JSON.parse(localStorage.getItem(SECTION_TIMER_KEY)||'{}')||{}}catch(error){}
Object.values(sectionTimerData).forEach(entry=>entry.paused=true);
let sectionTimerView='',sectionTimerStarted=null,sectionTimerDay='';
const sectionTimerDate=()=>new Date().toLocaleDateString('sv-SE');
function sectionTimerEntry(){
 const key=sectionTimerDay+'|'+sectionTimerView;
 return sectionTimerData[key]||(sectionTimerData[key]={milliseconds:0,paused:true,finished:false})
}
function saveSectionTimer(){localStorage.setItem(SECTION_TIMER_KEY,JSON.stringify(sectionTimerData))}
function settleSectionTimer(){
 if(sectionTimerStarted!==null){
  const elapsed=Math.max(0,performance.now()-sectionTimerStarted);
  sectionTimerEntry().milliseconds+=elapsed;
  const total=totalSessionEntry(sectionTimerDay);
  if(total.startedAt!==null){
   total.activeMilliseconds=(total.activeMilliseconds||0)+elapsed;
   localStorage.setItem(TOTAL_SESSION_KEY,JSON.stringify(totalSessionData))
  }
  sectionTimerStarted=null;
  saveSectionTimer()
 }
}
const TOTAL_SESSION_KEY='deutsch-c1-total-sessions-v1';
let totalSessionData={};
try{totalSessionData=JSON.parse(localStorage.getItem(TOTAL_SESSION_KEY)||'{}')||{}}catch(error){}
function totalSessionEntry(date){
 if(!totalSessionData[date]){
  const milliseconds=Object.entries(sectionTimerData).filter(([key])=>key.startsWith(date+'|')).reduce((total,[,entry])=>total+(Number(entry.milliseconds)||0),0);
  totalSessionData[date]={milliseconds,startedAt:null}
 }
 return totalSessionData[date]
}
function startTotalSession(){
 const entry=totalSessionEntry(sectionTimerDate());
 if(entry.startedAt===null){entry.startedAt=Date.now();entry.activeMilliseconds=0;entry.lastSummary=null}
 localStorage.setItem(TOTAL_SESSION_KEY,JSON.stringify(totalSessionData))
}
function totalActivityMilliseconds(date){
 const entry=totalSessionEntry(date);
 return entry.milliseconds+(entry.startedAt===null?0:Math.max(0,Date.now()-entry.startedAt))
}
document.querySelector('#finishTotalSession').addEventListener('click',()=>{
 settleSectionTimer();
 const date=sectionTimerDate(),entry=totalSessionEntry(date);
 if(entry.startedAt===null)return;
 const duration=Math.max(0,Date.now()-entry.startedAt);
 const active=Math.min(duration,entry.activeMilliseconds||0);
 entry.lastSummary={total:duration,active,pause:Math.max(0,duration-active)};
 entry.milliseconds=totalActivityMilliseconds(date);
 entry.startedAt=null;
 localStorage.setItem(TOTAL_SESSION_KEY,JSON.stringify(totalSessionData));
 settleSectionTimer();
 if(sectionTimerView&&sectionTimerView!=='overview'){
  sectionTimerEntry().finished=true;
  sectionTimerEntry().paused=true;
  saveSectionTimer()
 }
 renderSectionTimer()
});
function timerDisplay(milliseconds){
 const seconds=Math.floor(milliseconds/1000),hours=Math.floor(seconds/3600),minutes=Math.floor(seconds/60)%60;
 return (hours?String(hours)+':'+String(minutes).padStart(2,'0'):String(minutes))+':'+String(seconds%60).padStart(2,'0')
}
function renderSectionTimer(){
 const summary=totalSessionEntry(sectionTimerDate()).lastSummary;
 const summaryPanel=document.querySelector('#activityTimeSummary');
 summaryPanel.hidden=!summary;
 if(summary){
  document.querySelector('#sessionSummaryTotal').textContent=timerDisplay(summary.total);
  document.querySelector('#sessionSummaryActive').textContent=timerDisplay(summary.active);
  document.querySelector('#sessionSummaryPause').textContent=timerDisplay(summary.pause)
 }
 document.querySelector('#totalActivityTime').textContent=timerDisplay(totalActivityMilliseconds(sectionTimerDate()));
 document.querySelector('#finishTotalSession').disabled=totalSessionEntry(sectionTimerDate()).startedAt===null;
 const panel=document.querySelector('#sectionTimer');
 panel.hidden=!sectionTimerView||['overview','vocabulary','grammar','notes','dative-verbs'].includes(sectionTimerView);
 if(panel.hidden)return;
 const entry=sectionTimerEntry();
 const elapsed=entry.milliseconds+(sectionTimerStarted===null?0:Math.max(0,performance.now()-sectionTimerStarted));
 const seconds=Math.floor(elapsed/1000);
 const hours=Math.floor(seconds/3600),minutes=Math.floor(seconds/60)%60;
 document.querySelector('#sectionTimerTime').textContent=(hours?String(hours).padStart(2,'0')+':':'')+(hours?String(minutes).padStart(2,'0'):String(minutes))+':'+String(seconds%60).padStart(2,'0');
 const tab=[...document.querySelectorAll('.main-tab')].find(button=>button.dataset.view===sectionTimerView);
 document.querySelector('#sectionTimerName').textContent=tab?.textContent||'Übung';
 document.querySelector('#sectionTimerStatus').textContent=entry.finished?'Abgeschlossen':entry.paused?'Pausiert':document.hidden?'Pausiert':'Läuft';
 const startButton=document.querySelector('#toggleSectionTimer');
 startButton.textContent=entry.paused||entry.finished?'Fortsetzen':'Pause';
 startButton.classList.toggle('timer-start-reminder',sectionTimerStarted===null)
}
function selectSectionTimer(view){
 settleSectionTimer();
 sectionTimerView=view==='lab'?'lab-'+activeLab:view;
 sectionTimerDay=sectionTimerDate();
 if(sectionTimerView!=='overview'){
  sectionTimerEntry().paused=true;
  saveSectionTimer()
 }
 renderSectionTimer()
}
document.querySelector('#toggleSectionTimer').addEventListener('click',()=>{
 settleSectionTimer();
 const entry=sectionTimerEntry();
 entry.paused=!(entry.paused||entry.finished);entry.finished=false;
 if(!entry.paused&&!document.hidden){sectionTimerStarted=performance.now();startTotalSession()}
 saveSectionTimer();renderSectionTimer()
});
document.querySelector('#finishSectionTimer').addEventListener('click',()=>{
 settleSectionTimer();sectionTimerEntry().finished=true;saveSectionTimer();renderSectionTimer()
});
document.querySelector('#resetSectionTimer').addEventListener('click',()=>{
 settleSectionTimer();
 sectionTimerData[sectionTimerDay+'|'+sectionTimerView]={milliseconds:0,paused:true,finished:false};
 saveSectionTimer();renderSectionTimer()
});
function pauseSectionTimer(){
 settleSectionTimer();
 if(sectionTimerView&&sectionTimerView!=='overview'){
  sectionTimerEntry().paused=true;
  saveSectionTimer()
 }
 renderSectionTimer()
}
document.addEventListener('visibilitychange',pauseSectionTimer);
window.addEventListener('pagehide',pauseSectionTimer);
setInterval(()=>{
 if(!sectionTimerView||sectionTimerView==='overview'){renderSectionTimer();return}
 if(sectionTimerDay!==sectionTimerDate())selectSectionTimer(sectionTimerView);
 else if(sectionTimerStarted!==null){
  settleSectionTimer();
  if(!document.hidden)sectionTimerStarted=performance.now()
 }
 renderSectionTimer()
},1000);

function showView(name){if(!viewMap[name])name='overview';if(name!=='listening'&&listeningUtterance)stopListening();if(name.startsWith('lab-')){activeLab=name.slice(4);document.querySelectorAll('.lab-tab').forEach(x=>x.classList.toggle('active',x.dataset.lab===activeLab));renderLab()}allViews.forEach(x=>x.hidden=true);viewMap[name].forEach(s=>document.querySelectorAll(s).forEach(x=>x.hidden=false));document.querySelectorAll('.main-tab').forEach(x=>{const on=x.dataset.view===name||(name==='lab'&&x.dataset.view===`lab-${activeLab}`);x.classList.toggle('active',on);x.setAttribute('aria-selected',on)});localStorage.setItem(VIEW_KEY,name);selectSectionTimer(name);window.scrollTo({top:0,behavior:'smooth'})}
document.querySelectorAll('[data-go-view]').forEach(card=>card.addEventListener('click',()=>{const labTarget=card.dataset.goLab;if(labTarget){activeLab=labTarget;document.querySelectorAll('.lab-tab').forEach(x=>x.classList.toggle('active',x.dataset.lab===labTarget));renderLab()}showView(card.dataset.goView)}));
document.querySelector('#openListeningOverview')?.addEventListener('click',event=>{event.stopImmediatePropagation();showView('listening')},{capture:true});

const TAB_ORDER_KEY='deutsch-c1-tab-order-v1';
function initTabArrangement(){
 const nav=document.querySelector('.main-tabs');
 const toggle=document.querySelector('#toggleTabArrange');
 const reset=document.querySelector('#resetTabOrder');
 const status=document.querySelector('#tabArrangeStatus');
 if(!nav||!toggle||!reset||!status)return;
 const originalButtons=[...nav.querySelectorAll('.main-tab')];
 const originalItems=originalButtons.map(button=>{
  const item=document.createElement('div');item.className='main-tab-item';
  nav.insertBefore(item,button);item.append(button);
  const actions=document.createElement('div');actions.className='tab-order-actions';actions.setAttribute('aria-label','Tab-Reihenfolge');
  const up=document.createElement('button');up.type='button';up.className='tab-move-up';up.textContent='↑';up.title='Nach oben verschieben';
  const down=document.createElement('button');down.type='button';down.className='tab-move-down';down.textContent='↓';down.title='Nach unten verschieben';
  actions.append(up,down);item.append(actions);
  up.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();moveItem(item,-1)});
  down.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();moveItem(item,1)});
  item.addEventListener('dragstart',event=>{
   if(!editing){event.preventDefault();return}
   dragging=item;item.classList.add('dragging');event.dataTransfer.effectAllowed='move';event.dataTransfer.setData('text/plain',button.dataset.view);
  });
  item.addEventListener('dragover',event=>{
   if(!editing||!dragging||dragging===item)return;
   event.preventDefault();event.dataTransfer.dropEffect='move';item.classList.add('drag-over');
  });
  item.addEventListener('dragleave',()=>item.classList.remove('drag-over'));
  item.addEventListener('drop',event=>{
   if(!editing||!dragging||dragging===item)return;
   event.preventDefault();item.classList.remove('drag-over');
   const order=currentItems(),from=order.indexOf(dragging),to=order.indexOf(item);
   if(from<0||to<0)return;
   const rect=item.getBoundingClientRect(),after=event.clientX>rect.left+rect.width/2;
   let insertion=to+(after?1:0);order.splice(from,1);if(from<insertion)insertion--;
   order.splice(Math.max(0,Math.min(order.length,insertion)),0,dragging);applyOrder(order);
   status.textContent='Reihenfolge gespeichert.';
  });
  item.addEventListener('dragend',()=>{
   item.classList.remove('dragging');nav.querySelectorAll('.drag-over').forEach(node=>node.classList.remove('drag-over'));dragging=null;
  });
  return item;
 });
 const defaults=[...originalItems];
 let editing=false,dragging=null;
 const currentItems=()=>[...nav.querySelectorAll(':scope > .main-tab-item')];
 function updateMoveButtons(){
  const items=currentItems();
  items.forEach((item,index)=>{
   const up=item.querySelector('.tab-move-up'),down=item.querySelector('.tab-move-down');
   up.disabled=index===0;down.disabled=index===items.length-1;
   const label=item.querySelector('.main-tab').textContent.trim();
   up.setAttribute('aria-label',label+' nach oben verschieben');down.setAttribute('aria-label',label+' nach unten verschieben');
   item.setAttribute('aria-posinset',String(index+1));item.setAttribute('aria-setsize',String(items.length));
  });
 }
 function saveOrder(){
  localStorage.setItem(TAB_ORDER_KEY,JSON.stringify(currentItems().map(item=>item.querySelector('.main-tab').dataset.view)));
  updateMoveButtons();
 }
 function applyOrder(items){items.forEach(item=>nav.append(item));saveOrder()}
 function moveItem(item,direction){
  const items=currentItems(),index=items.indexOf(item),next=index+direction;
  if(next<0||next>=items.length)return;
  [items[index],items[next]]=[items[next],items[index]];applyOrder(items);status.textContent='Reihenfolge gespeichert.';
 }
 function setEditMode(enabled){
  editing=enabled;nav.classList.toggle('tab-arranging',editing);currentItems().forEach(item=>{item.draggable=editing});
  toggle.textContent=editing?'Fertig':'Tabs anordnen';toggle.setAttribute('aria-pressed',String(editing));
  reset.hidden=!editing;status.hidden=!editing;
  status.textContent=editing?'Ziehe Tabs an eine neue Stelle oder nutze ↑ und ↓. Änderungen werden automatisch gespeichert.':'';
 }
 let saved=[];
 try{saved=JSON.parse(localStorage.getItem(TAB_ORDER_KEY)||'[]')}catch(_){saved=[]}
 if(Array.isArray(saved)){
  const valid=saved.filter((view,index)=>originalItems.some(item=>item.querySelector('.main-tab').dataset.view===view)&&saved.indexOf(view)===index);
  const ordered=[...valid.map(view=>originalItems.find(item=>item.querySelector('.main-tab').dataset.view===view)),...originalItems.filter(item=>!valid.includes(item.querySelector('.main-tab').dataset.view))];
  applyOrder(ordered);
 }else applyOrder(originalItems);
 toggle.addEventListener('click',()=>setEditMode(!editing));
 reset.addEventListener('click',()=>{applyOrder([...defaults]);status.textContent='Standardreihenfolge wiederhergestellt.'});
 setEditMode(false);
}
initTabArrangement();

document.querySelectorAll('.main-tab').forEach(btn=>btn.addEventListener('click',()=>showView(btn.dataset.view)));showView(localStorage.getItem(VIEW_KEY)||'overview');
let deferredInstallPrompt=null;const installApp=document.querySelector('#installApp');const appToolStatus=document.querySelector('#appToolStatus');
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();deferredInstallPrompt=event;installApp.hidden=false;appToolStatus.textContent='Die App kann jetzt auf diesem Gerät installiert werden.'});
installApp.addEventListener('click',async()=>{if(!deferredInstallPrompt){appToolStatus.textContent='Öffne diese Seite in Chrome und wähle im Menü „App installieren“.';return}deferredInstallPrompt.prompt();const choice=await deferredInstallPrompt.userChoice;appToolStatus.textContent=choice.outcome==='accepted'?'Installation gestartet ✓':'Installation abgebrochen';deferredInstallPrompt=null;installApp.hidden=true});
window.addEventListener('appinstalled',()=>{appToolStatus.textContent='App erfolgreich installiert ✓';installApp.hidden=true});
function createBackupData(){
  const data={format:'deutsch-c1-backup',version:1,exportedAt:new Date().toISOString(),storage:{}};
  for(let i=0;i<localStorage.length;i++){
    const key=localStorage.key(i);
    if(key?.startsWith('deutsch-c1-'))data.storage[key]=localStorage.getItem(key);
  }
  return data;
}
function restoreBackupText(text){
  const data=JSON.parse(text);
  if(data.format!=='deutsch-c1-backup'||!data.storage||typeof data.storage!=='object')throw new Error('invalid');
  const entries=Object.entries(data.storage).filter(([key,value])=>key.startsWith('deutsch-c1-')&&typeof value==='string');
  if(!entries.length)throw new Error('empty');
  if(!window.confirm(`Dieses Backup enthält ${entries.length} gespeicherte Bereiche. Die vorhandenen Daten werden überschrieben. Fortfahren?`))return false;
  entries.forEach(([key,value])=>localStorage.setItem(key,value));
  return true;
}
function decodeBase64Utf8(value){
  const clean=String(value||'').replace(/\s/g,'');
  const bytes=Uint8Array.from(atob(clean),character=>character.charCodeAt(0));
  return new TextDecoder('utf-8').decode(bytes);
}
document.querySelector('#exportBackup').addEventListener('click',async()=>{
  const data=createBackupData();
  const json=JSON.stringify(data,null,2);
  const fileName=`deutsch-c1-backup-${day}.json`;
  if(isNativeAndroid&&window.Capacitor?.nativePromise){
    try{
      appToolStatus.textContent='Backup wird vorbereitet …';
      const saved=await window.Capacitor.nativePromise('Filesystem','writeFile',{path:fileName,data:json,directory:'CACHE',encoding:'utf8'});
      await window.Capacitor.nativePromise('Share','share',{title:'Deutsch-C1-Backup',text:'Deutsch-C1-Datensicherung',files:[saved.uri],dialogTitle:'Backup speichern oder teilen'});
      appToolStatus.textContent='Backup erstellt – wähle einen Speicherort oder eine App ✓';
      return;
    }catch(error){
      appToolStatus.textContent='Backup konnte nicht exportiert werden. Bitte versuche es erneut.';
      return;
    }
  }
  const blob=new Blob([json],{type:'application/json'});
  if('showSaveFilePicker'in window){
    try{
      const handle=await window.showSaveFilePicker({suggestedName:fileName,types:[{description:'Deutsch-C1-Backup',accept:{'application/json':['.json']}}]});
      const writable=await handle.createWritable();
      await writable.write(blob);
      await writable.close();
      appToolStatus.textContent='Backup am gewählten Ort gespeichert ✓';
      return;
    }catch(error){
      if(error.name==='AbortError'){appToolStatus.textContent='Export abgebrochen';return}
    }
  }
  const url=URL.createObjectURL(blob);
  const link=document.createElement('a');
  link.href=url;
  link.download=fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
  appToolStatus.textContent='Backup im Download-Ordner gespeichert ✓';
});
const backupFile=document.querySelector('#backupFile');
document.querySelector('#importBackup').addEventListener('click',async()=>{
  if(isNativeAndroid&&window.Capacitor?.nativePromise){
    try{
      appToolStatus.textContent='Backup-Datei auswählen …';
      const result=await window.Capacitor.nativePromise('FilePicker','pickFiles',{types:['application/json','application/octet-stream','text/plain'],limit:1,readData:true});
      const file=result?.files?.[0];
      if(!file){appToolStatus.textContent='Import abgebrochen';return}
      let text='';
      if(file.data)text=decodeBase64Utf8(file.data);
      else if(file.path){
        const loaded=await window.Capacitor.nativePromise('Filesystem','readFile',{path:file.path,encoding:'utf8'});
        text=typeof loaded.data==='string'?loaded.data:'';
      }
      if(!text)throw new Error('empty file');
      if(!restoreBackupText(text)){appToolStatus.textContent='Import abgebrochen';return}
      appToolStatus.textContent='Backup importiert – App wird neu geladen …';
      setTimeout(()=>location.reload(),700);
    }catch(error){
      const message=String(error?.message||error||'').toLowerCase();
      appToolStatus.textContent=message.includes('cancel')||message.includes('abgebrochen')?'Import abgebrochen':'Diese Datei ist kein gültiges Deutsch-C1-Backup.';
    }
    return;
  }
  backupFile.click();
});
backupFile.addEventListener('change',async()=>{
  const file=backupFile.files?.[0];
  if(!file)return;
  try{
    if(!restoreBackupText(await file.text())){appToolStatus.textContent='Import abgebrochen';return}
    appToolStatus.textContent='Backup importiert – App wird neu geladen …';
    setTimeout(()=>location.reload(),700);
  }catch(error){
    appToolStatus.textContent='Diese Datei ist kein gültiges Deutsch-C1-Backup.';
  }finally{
    backupFile.value='';
  }
});
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./service-worker.js').catch(()=>{appToolStatus.textContent='Offline-Unterstützung konnte nicht aktiviert werden.'}));
function syncTodayProgressFromSavedWork(){
  const events=progressEvents(),add=(area,id,units,minutes)=>{if(!events[id])events[id]={area,units,minutes}};
  Object.entries(articleState[day]||{}).forEach(([noun,answer])=>{if(answer)add('Wortschatz',`article:${day}:${noun}`,1,1)});
  Object.entries(verbState).filter(([key])=>key.startsWith(day+'-')).forEach(([key,entries])=>Object.entries(entries||{}).forEach(([verb,forms])=>{if(Array.isArray(forms)&&forms.every(value=>String(value||'').trim()))add('Sprechen',`verb:${key}:${verb}`,1,3)}));
  const listening=listeningState[day];(listening?.answers||[]).forEach((answer,index)=>{if(answer!=null)add('Hören',`listening:${day}:${currentListening().id}:${index}`,1,5)});
  Object.entries(caseState).filter(([key])=>key.startsWith(day+'|')).forEach(([key,entries])=>Object.entries(entries||{}).forEach(([id,entry])=>{if(entry?.checked&&entry?.selected)add('Grammatik',`case:${day}:${key.split('|').slice(1).join('|')}:${id}`,1,2)}));
  Object.entries(correctionState[day]||{}).forEach(([id,entry])=>{if(entry?.rating)add('Schreiben',`correction:${day}:${id}`,1,5)});
  Object.entries(labState[day]||{}).forEach(([type,entries])=>Object.entries(entries||{}).forEach(([index,entry])=>{if(entry?.checked||(type==='connectors'&&entry?.revealed&&entry?.text)){const area=type==='endings'||type==='connectors'?'Grammatik':'Wortschatz';add(area,`lab:${day}:${type}:${index}`,1,2)}}));
  const written=writing[day];if(written?.text?.trim())add('Schreiben',`writing:${day}`,2,10);if(written?.comparisonPairs?.some(pair=>(pair.originalHtml||pair.correctedHtml||'').replace(/<[^>]*>/g,'').trim()))add('Schreiben',`writing-pairs:${day}`,2,10);if((written?.correctedHtml||'').replace(/<[^>]*>/g,'').trim())add('Schreiben',`writing-corrected:${day}`,1,5);
  (vocabularyState[day]||[]).forEach((entry,index)=>{if(entry?.word?.trim()&&entry?.meaning?.trim())add('Wortschatz',`vocabulary:${day}:${index}`,1,1)});
  localStorage.setItem(KEY,JSON.stringify(state));render()
}
syncTodayProgressFromSavedWork();

function writingPrintHtml(value){
 const source=document.createElement('template');
 source.innerHTML=String(value||'');
 const allowed=new Set(['P','DIV','BR','B','STRONG','I','EM','U','S','STRIKE','UL','OL','LI','H1','H2','H3','H4','BLOCKQUOTE','TABLE','THEAD','TBODY','TR','TD','TH']);
 function clean(node){
  if(node.nodeType===3)return esc(node.textContent);
  if(node.nodeType!==1)return '';
  if(['SCRIPT','STYLE','IFRAME','OBJECT'].includes(node.tagName))return '';
  const children=[...node.childNodes].map(clean).join('');
  return allowed.has(node.tagName)?'<'+node.tagName.toLowerCase()+'>'+children+(node.tagName==='BR'?'':'</'+node.tagName.toLowerCase()+'>'):children
 }
 return [...source.content.childNodes].map(clean).join('')
}
function writingTopic(date,entry){
 if(entry.topic)return entry.topic;
 const index=Number.isInteger(entry.promptIndex)?entry.promptIndex:promptIndexForDate(date);
 return prompts[((index%prompts.length)+prompts.length)%prompts.length]
}
function writingPrintEntry(date,entry,includeCorrections){
 const hasText=value=>String(value||'').replace(/<[^>]*>/g,'').replace(/&nbsp;/g,' ').trim();
 const plain=value=>esc(value).replace(/\n/g,'<br>');
 const parts=[];
 if(hasText(entry.text))parts.push('<h3>Mein Text</h3><p>'+plain(entry.text)+'</p>');
 const pairs=(entry.comparisonPairs||[]).filter(pair=>hasText(pair.originalHtml)||(includeCorrections&&hasText(pair.correctedHtml)));
 pairs.forEach((pair,index)=>{
  parts.push('<section class="paragraph"><h3>Absatz '+(index+1)+'</h3>');
  if(hasText(pair.originalHtml))parts.push('<h4>Original</h4>'+writingPrintHtml(pair.originalHtml));
  if(includeCorrections&&hasText(pair.correctedHtml))parts.push('<h4>Korrigierte Fassung</h4>'+writingPrintHtml(pair.correctedHtml));
  parts.push('</section>')
 });
 if(includeCorrections&&hasText(entry.correctedHtml))parts.push('<h3>Korrigierte Version</h3>'+writingPrintHtml(entry.correctedHtml));
 if(hasText(entry.memoryRewrite)){
  const sourceDate=entry.memorySourceDate||previousDate(date),source=writing[sourceDate]||{};
  parts.push('<h3>Wiederholung</h3><p class="source">Thema: '+esc(writingTopic(sourceDate,source))+'<br>Quelltext vom '+esc(formatEntryDate(sourceDate))+'</p><p>'+plain(entry.memoryRewrite)+'</p>');
  if(includeCorrections&&hasText(source.correctedHtml))parts.push('<h4>Korrigierte Version des Quelltexts</h4>'+writingPrintHtml(source.correctedHtml));
  if(includeCorrections)(source.comparisonPairs||[]).forEach(pair=>{if(hasText(pair.correctedHtml))parts.push('<h4>Korrigierter Absatz des Quelltexts</h4>'+writingPrintHtml(pair.correctedHtml))})
 }
 if(!parts.length)return '';
 return '<article class="entry"><h2>'+esc(formatEntryDate(date))+'</h2><p class="topic"><b>Thema</b><br>'+esc(writingTopic(date,entry))+'</p>'+parts.join('')+'</article>'
}
function updateWritingPrintScope(){
 const scope=document.querySelector('#writingPrintScope').value;
 document.querySelector('#writingPrintDateLabel').hidden=scope!=='date';
 document.querySelector('#writingPrintMonthLabel').hidden=scope!=='month'
}
document.querySelector('#writingPrintScope').addEventListener('change',updateWritingPrintScope);
document.querySelector('#writingPrintDate').value=entryDate.value;
document.querySelector('#writingPrintMonth').value=entryDate.value.slice(0,7);
document.querySelector('#printWriting').addEventListener('click',()=>{
 const scope=document.querySelector('#writingPrintScope').value;
 const date=document.querySelector('#writingPrintDate').value,month=document.querySelector('#writingPrintMonth').value;
 const status=document.querySelector('#writingPrintStatus');
 if((scope==='date'&&!date)||(scope==='month'&&!month)){status.textContent='Bitte wähle ein Datum oder einen Monat.';return}
 const includeCorrections=document.querySelector('#writingPrintCorrections').checked;
 const dates=Object.keys(writing).filter(key=>/^\d{4}-\d{2}-\d{2}$/.test(key)&&(scope==='all'||(scope==='date'?key===date:key.slice(0,7)===month))).sort();
 const entries=dates.map(key=>writingPrintEntry(key,writing[key],includeCorrections)).filter(Boolean);
 if(!entries.length){status.textContent='Keine gespeicherten Texte für diese Auswahl vorhanden.';return}
 const title='Deutsch-C1 – '+(scope==='date'?date:scope==='month'?month:'Alle Texte');
 const frame=document.createElement('iframe');
 frame.title='Druckansicht meiner Texte';
 frame.style.cssText='position:fixed;width:1px;height:1px;left:-10000px;border:0';
 frame.onload=()=>{
  frame.contentWindow.addEventListener('afterprint',()=>frame.remove(),{once:true});
  frame.contentWindow.focus();
  frame.contentWindow.print();
  status.textContent=entries.length+' Einträge für den PDF-Druck vorbereitet.'
 };
 frame.srcdoc='<!doctype html><html lang="de"><head><meta charset="utf-8"><title>'+esc(title)+'</title><style>@page{size:A4;margin:18mm}body{font:11pt/1.55 Arial,sans-serif;color:#111}h1{font-size:20pt}h2{font-size:16pt}h3{font-size:12pt;margin-top:18pt}h4{font-size:11pt;margin-bottom:5pt}h1,h2,h3,h4{break-after:avoid}p{overflow-wrap:anywhere}.entry+.entry{break-before:page}.topic,.source{color:#333}.paragraph{margin-top:15pt}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:5pt}blockquote{border-left:2pt solid #999;padding-left:10pt}</style></head><body><h1>Meine deutschen Texte</h1>'+entries.join('')+'</body></html>';
 document.body.append(frame)
});

const verbPrintSelect=document.querySelector('#verbPrintSelect');
[...verbs].sort((a,b)=>a.v.localeCompare(b.v,'de')).forEach(verb=>{
 const option=document.createElement('option');
 option.value=verb.v;option.textContent=verbDisplayName(verb);
 verbPrintSelect.append(option)
});
function verbPrintDocument(verb){
 const people=['ich','du','er / sie / es / man','wir','ihr','sie / Sie'];
 const rows=people.map((person,index)=>'<tr><th scope="row">'+esc(person)+'</th>'+['pr','pa','pe'].map(tense=>'<td>'+esc(verb[tense]?.[index]||'—')+'</td>').join('')+'</tr>').join('');
 return '<!doctype html><html lang="de"><head><meta charset="utf-8"><title>'+esc(verbDisplayName(verb))+' – Verbformen</title><style>@page{size:A4;margin:18mm}body{font:12pt/1.5 Arial,sans-serif;color:#111}h1{font-size:24pt}table{border-collapse:collapse;width:100%;margin:20pt 0}th,td{border:1px solid #888;padding:9pt;text-align:left}thead{background:#eee}td{overflow-wrap:anywhere}</style></head><body><h1>'+esc(verbDisplayName(verb))+'</h1><p>'+esc(verbMeanings[verb.v]||'')+'</p><table><thead><tr><th>Person</th><th>Präsens</th><th>Präteritum</th><th>Perfekt</th></tr></thead><tbody>'+rows+'</tbody></table>'+(verb.example?'<p><b>Beispiel</b><br>'+esc(verb.example)+'</p>':'')+'</body></html>'
}
document.querySelector('#printSelectedVerb').addEventListener('click',()=>{
 const verb=verbs.find(item=>item.v===verbPrintSelect.value);
 const status=document.querySelector('#verbPrintStatus');
 if(!verb){status.textContent='Bitte wähle zuerst ein Verb.';return}
 const frame=document.createElement('iframe');
 frame.title='Druckansicht der Verbformen';
 frame.style.cssText='position:fixed;left:-10000px;width:1px;height:1px;border:0';
 frame.onload=()=>{
  frame.contentWindow.addEventListener('afterprint',()=>frame.remove(),{once:true});
  frame.contentWindow.focus();frame.contentWindow.print();
  status.textContent='Druckansicht für „'+verb.v+'“ geöffnet.'
 };
 frame.srcdoc=verbPrintDocument(verb);document.body.append(frame)
});
