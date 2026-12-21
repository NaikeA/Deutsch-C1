(()=>{
'use strict';
const section=document.querySelector('#n-declension');
if(!section)return;
const nouns=window.N_DECLENSION_VOCABULARY||[];
if(!nouns.length)return;
const STORAGE_KEY='deutsch-c1-n-declension-v1';
const COUNT_KEY='deutsch-c1-n-declension-count-v1';
const CASES=['nom','acc','dat','gen'];
const CASE_LABELS={nom:'Nominativ',acc:'Akkusativ',dat:'Dativ',gen:'Genitiv'};
const escapeHtml=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const normalize=value=>String(value??'').trim().toLocaleLowerCase('de-DE').replace(/[.!?;:]$/,'').replace(/\s+/g,' ');
const today=()=>new Date().toLocaleDateString('sv-SE');
const nounMap=new Map(nouns.map(noun=>[noun.id,noun]));
const caseForm=(noun,key)=>({nom:noun.nominative,acc:noun.accusative,dat:noun.dative,gen:noun.genitive})[key];
const loadState=()=>{try{return JSON.parse(localStorage.getItem(STORAGE_KEY)||'{}')||{}}catch(error){return {}}};
let state=loadState();
state.answers=state.answers||{};state.nouns=state.nouns||{};state.mistakes=state.mistakes||{};state.dailyPractice=state.dailyPractice||{};state.selectedDate=state.selectedDate||today();
state.totals=state.totals||{attempts:0,correct:0,cases:{},errorTypes:{}};
['nom','acc','dat','gen'].forEach(key=>state.totals.cases[key]=state.totals.cases[key]||{attempts:0,correct:0});
['recognition','noun','article','adjective','declension'].forEach(key=>state.totals.errorTypes[key]=state.totals.errorTypes[key]||0);
const save=()=>localStorage.setItem(STORAGE_KEY,JSON.stringify(state));
const ensureNounProgress=id=>{
 if(!state.nouns[id])state.nouns[id]={attempts:0,correct:0,consecutive:0,mistakes:0,cases:{},lastMistake:null};
 const item=state.nouns[id];CASES.forEach(key=>item.cases[key]=item.cases[key]||{attempts:0,correct:0});return item
};
const bank=[];
const add=(level,item)=>bank.push({...item,level,accepted:[item.answer,...(item.accepted||[])]});
const explanations={
 noun:'Nomenendung: Im Akkusativ, Dativ und normalerweise auch im Genitiv Singular erhält dieses schwach maskuline Nomen -n oder -en.',
 article:'Artikelendung: Der Kasus wird hier durch den Artikel angezeigt. Im Dativ Singular Maskulinum heißt es „dem“, nicht „den“.',
 adjective:'Adjektivendung: Nach einem bestimmten Artikel steht das attributive Adjektiv im Dativ Maskulinum auf -en.',
 declension:'Prüfe zuerst den Kasus und bilde danach Artikel und Nomenform. Bei der N-Deklination verändert sich das Nomen außer im Nominativ Singular.'
};
const falseNouns=[
 {id:'teacher',label:'der Lehrer'},{id:'worker',label:'der Arbeiter'},{id:'driver',label:'der Fahrer'},
 {id:'friend',label:'der Freund'},{id:'manager',label:'der Manager'},{id:'computer',label:'der Computer'},
 {id:'Tisch',label:'der Tisch'},{id:'Garten',label:'der Garten'}
];
[...nouns.map(noun=>({nounId:noun.id,label:noun.nominative,weak:true})),...falseNouns.map(noun=>({nounId:null,label:noun.label,weak:false,extraId:noun.id}))].forEach(item=>{
 add(1,{id:'recognition-'+(item.nounId||item.extraId),nounId:item.nounId,case:null,focus:'recognition',errorType:'recognition',
  prompt:'Gehört „'+item.label+'“ im Singular zur N-Deklination?',answer:item.weak?'ja':'nein',inputType:'select',
  explanation:item.weak
   ?'Ja. „'+item.label+'“ ist ein schwach maskulines Nomen. Im Akkusativ, Dativ und Genitiv Singular verändert sich die Nomenform.'
   :'Nein. „'+item.label+'“ gehört nicht zur N-Deklination. Es erhält im Singular nicht die typische n-/en-Endung.'
 });
});
nouns.forEach(noun=>CASES.forEach(key=>{
 const answer=caseForm(noun,key);
 add(2,{id:'decline-'+noun.id+'-'+key,nounId:noun.id,case:key,focus:'declension',errorType:'declension',
  prompt:'Wähle die korrekte Form von „'+noun.nominative+'“ im '+CASE_LABELS[key]+' Singular.',
  answer,inputType:'select',options:[noun.nominative,noun.accusative,noun.dative,noun.genitive],explanation:CASE_LABELS[key]+' Singular: „'+answer+'“. '+(noun.pattern==='special'?'Achte auf die besondere Genitivform mit -ns.':'Das Nomen erhält in den obliquen Fällen -n oder -en.')+' '+explanations.declension
 });
}));
const adjectiveByNoun={
 kollege:'erfahren',kunde:'langjährig',junge:'neugierig',experte:'erfahren',student:'engagiert',
 praktikant:'neu',patient:'krank',assistent:'zuverlässig',praesident:'amtierend',journalist:'kritisch',
 polizist:'diensthabend',tourist:'ausländisch',kandidat:'geeignet',lieferant:'zuverlässig',
 mensch:'hilfsbereit',nachbar:'freundlich',herr:'unbekannt',name:'vollständig',zeuge:'glaubwürdig',
 prinz:'jung',held:'mutig',bauer:'ortsansässig',gedanke:'durchdacht',glaube:'fest',wille:'stark'
};
const frames={
 kollege:{nom:'___ hat die Besprechung vorbereitet.',acc:'Wir haben ___ nach dem Termin noch einmal angerufen.',dat:'Wir arbeiten seit Jahren eng mit ___ zusammen.',gen:'Die Einschätzung ___ war für die Entscheidung wichtig.'},
 kunde:{nom:'___ wartet noch auf eine Rückmeldung.',acc:'Der Kundendienst informierte ___ über die Lieferverzögerung.',dat:'Die Sachbearbeiterin sprach ausführlich mit ___.',gen:'Die Beschwerde ___ wurde noch am selben Tag bearbeitet.'},
 junge:{nom:'___ half der Nachbarin beim Tragen der Einkaufstaschen.',acc:'Die Lehrerin lobte ___ für seine Hilfsbereitschaft.',dat:'Die Betreuerin las ___ eine Geschichte vor.',gen:'Die Eltern ___ warteten vor der Schule.'},
 experte:{nom:'___ erläuterte die Ergebnisse der Untersuchung.',acc:'Die Kommission befragte ___ zu den Risiken.',dat:'Das Team stimmte sich mit ___ ab.',gen:'Die Empfehlung ___ wurde in den Bericht aufgenommen.'},
 student:{nom:'___ hat die Prüfung mit sehr gutem Ergebnis bestanden.',acc:'Das Stipendium unterstützt ___ während des Studiums.',dat:'Die Tutorin erklärte ___ den Versuchsaufbau.',gen:'Die Forschungsarbeit ___ wurde ausgezeichnet.'},
 praktikant:{nom:'___ beginnt heute seine erste Arbeitswoche.',acc:'Die Abteilung stellte ___ nach dem Gespräch ein.',dat:'Die Betreuerin zeigte ___ die Sicherheitsregeln.',gen:'Der Lernfortschritt ___ wurde regelmäßig dokumentiert.'},
 patient:{nom:'___ wartet vor dem Untersuchungszimmer.',acc:'Die Ärztin untersuchte ___ besonders gründlich.',dat:'Die Pflegekraft erklärte ___ die nächsten Schritte.',gen:'Die Behandlung ___ wurde individuell angepasst.'},
 assistent:{nom:'___ koordiniert die Termine des Instituts.',acc:'Die Professorin bat ___ um eine kurze Auswertung.',dat:'Wir besprachen den Ablauf mit ___.',gen:'Die Notizen ___ enthielten alle wichtigen Termine.'},
 praesident:{nom:'___ eröffnete die Sitzung mit einer kurzen Rede.',acc:'Die Delegation begrüßte ___ am Eingang.',dat:'Die Journalistinnen stellten ___ mehrere Fragen.',gen:'Die Erklärung ___ wurde anschließend veröffentlicht.'},
 journalist:{nom:'___ berichtete direkt vom Veranstaltungsort.',acc:'Die Redaktion schickte ___ zum Pressegespräch.',dat:'Die Ministerin antwortete ___ ausführlich.',gen:'Die Recherche ___ wurde mehrfach ausgezeichnet.'},
 polizist:{nom:'___ sicherte den Unfallort ab.',acc:'Die Zeugin erkannte ___ sofort wieder.',dat:'Der Autofahrer schilderte ___ den Unfallhergang.',gen:'Die Aussage ___ wurde protokolliert.'},
 tourist:{nom:'___ erkundigt sich nach dem Weg zum Schloss.',acc:'Der Stadtführer begleitete ___ durch die Altstadt.',dat:'Die Einheimischen halfen ___ bei der Orientierung.',gen:'Die Reisegruppe wartete auf die Ankunft ___.'},
 kandidat:{nom:'___ stellte seine beruflichen Erfahrungen überzeugend dar.',acc:'Die Kommission lud ___ zu einem zweiten Gespräch ein.',dat:'Die Personalchefin erklärte ___ den weiteren Ablauf.',gen:'Die Unterlagen ___ waren vollständig.'},
 lieferant:{nom:'___ bestätigte den neuen Liefertermin.',acc:'Das Werk kontaktierte ___ noch am selben Nachmittag.',dat:'Die Einkaufsabteilung verhandelte mit ___ über die Konditionen.',gen:'Die Zuverlässigkeit ___ ist für die Produktion wichtig.'},
 mensch:{nom:'___ braucht Anerkennung und soziale Kontakte.',acc:'Die Entscheidung kann ___ betreffen.',dat:'Mit ___ sollte man respektvoll umgehen.',gen:'Die Würde ___ muss geschützt werden.'},
 nachbar:{nom:'___ kümmert sich während der Reise um die Pflanzen.',acc:'Wir haben ___ zum gemeinsamen Abendessen eingeladen.',dat:'Ich leihe ___ gelegentlich Werkzeug.',gen:'Das Fahrrad ___ steht vor dem Haus.'},
 herr:{nom:'___ wartet bereits im Besprechungsraum.',acc:'Die Empfangsmitarbeiterin bat ___ kurz zu warten.',dat:'Ich sprach mit ___ Müller über den Termin.',gen:'Die Unterschrift ___ fehlte noch.'},
 name:{nom:'___ steht bereits auf dem Dokument.',acc:'Bitte geben Sie ___ an.',dat:'Neben ___ muss auch die Anschrift angegeben werden.',gen:'Die Schreibweise ___ wurde überprüft.'},
 zeuge:{nom:'___ schilderte den Vorfall sehr genau.',acc:'Das Gericht vernahm ___ am Vormittag.',dat:'Die Anwältin stellte ___ weitere Fragen.',gen:'Die Aussage ___ stimmte mit den Aufnahmen überein.'},
 prinz:{nom:'___ nahm an der offiziellen Feier teil.',acc:'Die Journalistin interviewte ___ nach der Zeremonie.',dat:'Die Gäste gratulierten ___ zu seinem Geburtstag.',gen:'Die Entscheidung ___ überraschte den Hof.'},
 held:{nom:'___ rettete die Kinder aus dem brennenden Haus.',acc:'Die Kinder bewundern ___ der Geschichte.',dat:'Im Roman begegnet die Hauptfigur ___.',gen:'Die Geschichte ___ wurde über Generationen erzählt.'},
 bauer:{nom:'___ arbeitet seit Sonnenaufgang auf dem Feld.',acc:'Der Händler besuchte ___ auf seinem Hof.',dat:'Die Genossenschaft sprach mit ___ über die Ernte.',gen:'Die Erfahrung ___ ist in der Region gefragt.'},
 gedanke:{nom:'___ lässt sich mit einem konkreten Beispiel erklären.',acc:'Sie griff ___ in der Diskussion wieder auf.',dat:'Mit ___ kann die Argumentation beginnen.',gen:'Die Klarheit ___ überzeugte die Zuhörer.'},
 glaube:{nom:'___ gibt ihr in schwierigen Zeiten Halt.',acc:'Er hat ___ an eine faire Lösung nicht verloren.',dat:'Sie hält an ___ fest.',gen:'Die Bedeutung ___ ist kulturell geprägt.'},
 wille:{nom:'___ war für den erfolgreichen Abschluss entscheidend.',acc:'Er zeigte ___, die Aufgabe zu Ende zu bringen.',dat:'Mit ___ gelang ihr der berufliche Neuanfang.',gen:'Die Stärke ___ beeindruckte alle Beteiligten.'}
};
const articlePrompts={nom:'bestimmter Artikel · Nominativ Singular',acc:'bestimmter Artikel · Akkusativ Singular',dat:'bestimmter Artikel · Dativ Singular',gen:'bestimmter Artikel · Genitiv Singular'};
nouns.forEach(noun=>{
 const adjective=adjectiveByNoun[noun.id];
 CASES.forEach(key=>{
  const forms={nom:'Der '+adjective+'e '+noun.forms[0],acc:'den '+adjective+'en '+noun.forms[1],dat:'dem '+adjective+'en '+noun.forms[2],gen:'des '+adjective+'en '+noun.forms[3]};
  add(3,{id:'group-'+noun.id+'-'+key,nounId:noun.id,case:key,focus:'article-adjective-noun',errorType:'declension',
   prompt:frames[noun.id][key]+' (Nomen: '+noun.forms[0]+' · Adjektiv: '+adjective+' · '+articlePrompts[key]+')',
   answer:forms[key],
   explanation:'Vollständige Nominalgruppe: „'+forms[key]+'“. '+CASE_LABELS[key]+': Artikel + Adjektivendung + Nomenform. '+(key==='nom'?'Nach „der“ steht das Adjektiv im maskulinen Nominativ auf -e.':'Nach dem bestimmten Artikel steht das Adjektiv in diesem obliquen maskulinen Kasus auf -en.')
  });
 });
});
nouns.forEach(noun=>{
 const adj=adjectiveByNoun[noun.id],dat=noun.forms[2];
 add(4,{id:'correction-noun-'+noun.id,nounId:noun.id,case:'dat',focus:'noun',errorType:'noun',
  prompt:'Fehler finden – nur die Nomenendung ist falsch: „Ich bespreche den Ablauf mit dem '+noun.forms[0]+'.“ Schreibe die korrigierte Wortgruppe.',
  answer:'dem '+dat,
  explanation:'Fehlerart: Nomenendung. „Mit“ verlangt hier den Dativ. Das Nomen muss „'+dat+'“ heißen; der Artikel „dem“ ist bereits richtig.'
 });
 add(4,{id:'correction-article-'+noun.id,nounId:noun.id,case:'dat',focus:'article',errorType:'article',
  prompt:'Fehler finden – nur der Artikel ist falsch. Gemeint ist ein einzelnes Nomen im Singular: „Ich bespreche den Ablauf mit den '+adj+'en '+dat+'.“ Schreibe die korrigierte Wortgruppe.',
  answer:'dem '+adj+'en '+dat,
  explanation:'Fehlerart: Artikelendung. Es ist eine Person im Dativ Singular, deshalb heißt es „dem“. Die Adjektivendung -en und die Nomenform „'+dat+'“ sind richtig.'
 });
 add(4,{id:'correction-adjective-'+noun.id,nounId:noun.id,case:'dat',focus:'adjective',errorType:'adjective',
  prompt:'Fehler finden – nur die Adjektivendung ist falsch: „Ich bespreche den Ablauf mit dem '+adj+'e '+dat+'.“ Schreibe die korrigierte Wortgruppe.',
  answer:'dem '+adj+'en '+dat,
  explanation:'Fehlerart: Adjektivendung. Nach dem bestimmten Artikel „dem“ steht das Adjektiv im Dativ Maskulinum auf -en: „'+adj+'en“.'
 });
});
const possForms={mein:{nom:'mein',acc:'meinen',dat:'meinem',gen:'meines'},dein:{nom:'dein',acc:'deinen',dat:'deinem',gen:'deines'},sein:{nom:'sein',acc:'seinen',dat:'seinem',gen:'seines'},ihr:{nom:'ihr',acc:'ihren',dat:'ihrem',gen:'ihres'},unser:{nom:'unser',acc:'unseren',dat:'unserem',gen:'unseres'},euer:{nom:'euer',acc:'euren',dat:'eurem',gen:'eures'}};
const c1Specs=[
 ['kollege','dat','Obwohl der Zeitplan bereits feststand, stimmte die Projektleiterin nach Rücksprache mit ___ einer Änderung zu.','ihr','erfahren'],
 ['kunde','acc','Nachdem die Reklamation eingegangen war, kontaktierte der Servicemitarbeiter ___ noch am selben Nachmittag.','unser','langjährig'],
 ['junge','acc','Obwohl es bereits spät war, brachte die Betreuerin ___ sicher nach Hause.','ihr','klein'],
 ['experte','gen','Die Empfehlung ___ wurde berücksichtigt, obwohl zunächst Zweifel bestanden hatten.','sein','erfahren'],
 ['student','dat','Obwohl der Student nervös war, half die Tutorin ___ bei der Anmeldung.','ihr','engagiert'],
 ['praktikant','acc','Nachdem der Versuch beendet war, lobte die Betreuerin ___ für seine sorgfältige Arbeit.','ihr','neu'],
 ['patient','dat','Obwohl es schon spät war, erklärte die Ärztin ___ die nächsten Schritte.','ihr','krank'],
 ['assistent','gen','Die Unterlagen ___ lagen bereit, bevor die Sitzung begann.','sein','zuverlässig'],
 ['praesident','acc','Obwohl der Empfang verspätet begann, begrüßte die Delegation ___ persönlich.','ihr','amtierend'],
 ['journalist','dat','Nachdem die Stellungnahme veröffentlicht worden war, antwortete die Ministerin ___ schriftlich.','dem','kritisch'],
 ['polizist','dat','Obwohl die Lage unübersichtlich war, schilderte die Zeugin ___ den Ablauf.','dem','diensthabend'],
 ['tourist','acc','Während die Gruppe auf den Bus wartete, begleitete der Reiseleiter ___ zum Museum.','den','ausländisch'],
 ['kandidat','acc','Nachdem die Unterlagen geprüft worden waren, lud die Personalchefin ___ zu einem zweiten Gespräch ein.','ihr','geeignet'],
 ['lieferant','dat','Weil die Produktion nicht stillstehen durfte, schrieb das Werk ___ noch am selben Abend.','sein','zuverlässig'],
 ['mensch','gen','Die Rechte ___ müssen geschützt werden, auch wenn ihre Interessen nicht immer sichtbar sind.','jedes','hilfsbereit'],
 ['nachbar','dat','Obwohl die Nachbarn kaum Zeit hatten, half ich ___ beim Umzug.','mein','freundlich'],
 ['herr','acc','Nachdem die Anmeldung geprüft worden war, bat der Empfang ___ zum Gespräch.','den','unbekannt'],
 ['name','gen','Die Schreibweise ___ ließ sich erst nach einer Rückfrage eindeutig bestätigen.','des','vollständig'],
 ['zeuge','gen','Obwohl mehrere Aussagen voneinander abwichen, wurde die Glaubwürdigkeit ___ nicht angezweifelt.','des','erfahren'],
 ['prinz','gen','Die Entscheidung ___ wurde öffentlich diskutiert, obwohl der Hof zunächst schweigen wollte.','des','jung'],
 ['held','acc','Obwohl die Geschichte lange zurücklag, zeichneten die Kinder ___ auf ein großes Plakat.','den','mutig'],
 ['bauer','dat','Obwohl die Ernte gut ausgefallen war, sprach die Genossenschaft mit ___ über die Preise.','ihr','ortsansässig'],
 ['gedanke','gen','Die Tragweite ___ wurde erst deutlich, nachdem alle Folgen sorgfältig geprüft worden waren.','dieses','durchdacht'],
 ['glaube','acc','Obwohl sie lange gezweifelt hatte, fand sie durch ___ wieder Zuversicht.','ihr','fest'],
 ['wille','acc','Obwohl mehrere Rückschläge ihn belasteten, verlor er ___ nicht.','sein','stark']
];
const fixedDeterminers={dem:'dem',den:'den',des:'des',jedes:'jedes',dieses:'dieses'};
c1Specs.forEach(spec=>{
 const noun=nounMap.get(spec[0]),key=spec[1],det=spec[3],adj=spec[4];
 const article=fixedDeterminers[det]||possForms[det]?.[key]||det;
 const ending=key==='nom'?'er':'en';
 const answer=article+' '+adj+ending+' '+noun.forms[CASES.indexOf(key)];
 add(5,{id:'c1-'+spec[0],nounId:spec[0],case:key,focus:'possessive-adjective-noun',errorType:'declension',
  prompt:spec[2]+' (Nomen: '+noun.forms[0]+' · Adjektiv: '+adj+' · Wortgruppe: '+det+' · '+CASE_LABELS[key]+' Singular)',
  answer,
  explanation:'C1-Anwendung: „'+answer+'“. Kasus und Satzbau bestimmen die Endungen: Artikelwort/Determinativ „'+article+'“, Adjektiv „'+adj+ending+'“ und Nomen „'+noun.forms[CASES.indexOf(key)]+'“.'
 });
});
const levelNames={1:'Erkennen',2:'Deklination',3:'Lückensätze',4:'Satzkorrektur',5:'C1-Anwendung'};
const levelDescriptions={
 1:'Erkenne, welche maskulinen Nomen zur N-Deklination gehören.',
 2:'Bilde Nominativ, Akkusativ, Dativ und Genitiv mit dem passenden Artikel.',
 3:'Ergänze vollständige Nominalgruppen mit Artikel, Adjektiv und Nomen.',
 4:'Korrigiere gezielt nur die falsche Nomen-, Artikel- oder Adjektivendung.',
 5:'Wende die Deklination in komplexen Sätzen mit Nebensätzen, Präpositionen und Possessivformen an.'
};
let activeLevel=1,targetedMode=false,currentList=[];
let selectedDate=/^\d{4}-\d{2}-\d{2}$/.test(state.selectedDate)?state.selectedDate:today();
const dateInput=section.querySelector('#nDeclensionDate');
const todayButton=section.querySelector('#nDeclensionToday');
const dailyNounContainer=section.querySelector('#nDeclensionDailyNouns');
const dailyProgressLabel=section.querySelector('#nDeclensionDailyProgress');
const countSelect=section.querySelector('#nDeclensionCount');
const cards=section.querySelector('#nDeclensionCards');
const progressLabel=section.querySelector('#nDeclensionProgress');
const scoreLabel=section.querySelector('#nDeclensionScore');
const levelTitle=section.querySelector('#nDeclensionLevelTitle');
const levelDescription=section.querySelector('#nDeclensionLevelDescription');
const errorButton=section.querySelector('#nDeclensionRetryErrors');
const feedbackLive=section.querySelector('#nDeclensionLive');
const stateKey=()=>selectedDate+'|'+activeLevel+'|'+(targetedMode?'errors':'daily');
const savedEntries=()=>state.answers[stateKey()]||(state.answers[stateKey()]={});
const hash=value=>{let h=2166136261;for(const char of value){h^=char.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
const seededShuffle=(array,key)=>{
 const result=[...array];let seed=hash(key);
 for(let i=result.length-1;i>0;i--){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;const j=(seed>>>0)%(i+1);[result[i],result[j]]=[result[j],result[i]]}
 return result
};
function targetedPool(){
 const mistakes=Object.values(state.mistakes).filter(item=>item.count>0&&!item.resolved);
 if(!mistakes.length)return [];
 const ranked=mistakes.sort((a,b)=>b.count-a.count);
 const matching=bank.filter(question=>question.level===activeLevel&&ranked.some(mistake=>
  (!mistake.nounId||question.nounId===mistake.nounId)&&(!mistake.case||question.case===mistake.case)&&
  (!mistake.focus||question.focus===mistake.focus||question.focus==='declension')
 ));
 return [...new Map(matching.map(question=>[question.id,question])).values()];
}
function dateOffset(dateString){
 const parts=dateString.split('-').map(Number);
 return Math.floor((Date.UTC(parts[0],parts[1]-1,parts[2])-Date.UTC(2026,0,1))/86400000)
}
function dailyNouns(){
 const offset=(((dateOffset(selectedDate)*5)%nouns.length)+nouns.length)%nouns.length;
 return Array.from({length:5},(_,index)=>nouns[(offset+index)%nouns.length])
}
function renderDailyNouns(){
 const selected=dailyNouns();
 const completed=new Set(state.dailyPractice[selectedDate]||[]);
 if(dateInput)dateInput.value=selectedDate;
 dailyNounContainer.innerHTML=selected.map(noun=>{
  const done=completed.has(noun.id);
  const rows=[['Nom.',noun.nominative],['Akk.',noun.accusative],['Dat.',noun.dative],['Gen.',noun.genitive]]
   .map(([label,form])=>'<div class="n-daily-form"><span>'+label+'</span><strong>'+escapeHtml(form)+'</strong></div>').join('');
  return '<article class="n-daily-noun'+(done?' practised':'')+'"><div class="n-daily-noun-head"><div><strong>'+escapeHtml(noun.nominative)+'</strong><span>'+escapeHtml(noun.meaning)+'</span></div><b>'+(done?'Geübt':'Tageswort')+'</b></div><div class="n-daily-forms">'+rows+'</div><button type="button" data-daily-noun="'+escapeHtml(noun.id)+'" aria-pressed="'+String(done)+'">'+(done?'✓ Geübt · Zurücksetzen':'Als geübt markieren')+'</button></article>'
 }).join('');
 const doneCount=completed.size;
 dailyProgressLabel.textContent=doneCount+' von 5 Nomen geübt';
}
function currentQuestions(){
 const daily=dailyNouns();
 const dailyIds=new Set(daily.map(noun=>noun.id));
 const dateSeed=selectedDate+'|'+activeLevel+'|'+(targetedMode?'mistakes':'round');
 const allForDay=bank.filter(question=>question.level===activeLevel&&(dailyIds.has(question.nounId)||(activeLevel===1&&!question.nounId)));
 let source=allForDay;
 if(targetedMode){
  const errors=targetedPool().filter(question=>dailyIds.has(question.nounId)||(activeLevel===1&&!question.nounId));
  if(errors.length)source=errors;
 }
 const amount=Math.max(2,Math.min(10,Number(countSelect.value)||5));
 const shuffled=seededShuffle(source,dateSeed);
 const selected=daily.map(noun=>{
  let options=shuffled.filter(question=>question.nounId===noun.id);
  if(!options.length)options=seededShuffle(allForDay.filter(question=>question.nounId===noun.id),dateSeed+'|fallback|'+noun.id);
  return options[0]||null;
 }).filter(Boolean);
 const extras=shuffled.filter(question=>!selected.some(item=>item.id===question.id));
 if(activeLevel===1&&!targetedMode){
  const baseCount=Math.min(amount,5);
  const positiveCount=Math.ceil(baseCount/2);
  const positives=seededShuffle(selected,dateSeed+'|recognition-positive');
  const negatives=seededShuffle(extras.filter(question=>!question.nounId),dateSeed+'|recognition-negative');
  const mixed=[...positives.slice(0,positiveCount),...negatives.slice(0,baseCount-positiveCount)];
  const remainder=[...positives.slice(positiveCount),...extras.filter(question=>question.nounId)];
  return [...seededShuffle(mixed,dateSeed+'|recognition-mix'),...remainder].slice(0,amount)
 }
 return [...selected,...extras].slice(0,amount)
}
function masteryLabel(entry){
 if(!entry||!entry.attempts)return {label:'Noch nicht geübt',className:'new'};
 const accuracy=entry.correct/entry.attempts;
 if(entry.attempts>=5&&accuracy>=.9&&entry.consecutive>=2&&CASES.every(key=>entry.cases[key]?.correct>0))return {label:'Gemeistert',className:'mastered'};
 if(entry.attempts>=2&&accuracy>=.75)return {label:'Auf gutem Weg',className:'building'};
 return {label:'Im Aufbau',className:'learning'}
}
function mistakeKey(question){return (question.nounId||'allgemein')+'|'+(question.case||'none')+'|'+(question.focus||'general')}
function recordAttempt(question,answer,correct){
 const key=mistakeKey(question);
 if(question.nounId){
  const marked=new Set(state.dailyPractice[selectedDate]||[]);
  marked.add(question.nounId);
  state.dailyPractice[selectedDate]=[...marked];
 }
 state.totals.attempts++;if(correct)state.totals.correct++;
 if(question.case){state.totals.cases[question.case].attempts++;if(correct)state.totals.cases[question.case].correct++}
 const errorType=question.errorType||'declension';
 if(state.totals.errorTypes[errorType]===undefined)state.totals.errorTypes[errorType]=0;
 if(!correct)state.totals.errorTypes[errorType]++;
 if(state.mistakes[key]){
  if(correct)state.mistakes[key].resolved=true;
  else state.mistakes[key].resolved=false;
 }
 const nounProgress=question.nounId?ensureNounProgress(question.nounId):null;
 if(nounProgress){
  nounProgress.attempts++;
  if(correct){nounProgress.correct++;nounProgress.consecutive++}
  else{
   nounProgress.mistakes++;nounProgress.consecutive=0;nounProgress.lastMistake=selectedDate;
   const existing=state.mistakes[key]||{count:0,nounId:question.nounId,case:question.case,focus:question.focus};
   existing.count++;existing.lastDate=selectedDate;existing.answer=answer;existing.expected=question.answer;existing.resolved=false;state.mistakes[key]=existing
  }
  if(question.case){nounProgress.cases[question.case].attempts++;if(correct)nounProgress.cases[question.case].correct++}
 }else if(!correct){
  const existing=state.mistakes[key]||{count:0,nounId:null,case:question.case,focus:question.focus};
  existing.count++;existing.lastDate=today();existing.answer=answer;existing.expected=question.answer;existing.resolved=false;state.mistakes[key]=existing
 }
 errorButton.disabled=!targetedMode&&!Object.values(state.mistakes).some(item=>item.count>0&&!item.resolved);
 save()
}
function answerIsCorrect(question,value){return question.accepted.some(answer=>normalize(answer)===normalize(value))}
function showResult(card,question,value,correct){
 card.classList.toggle('correct',!!correct);card.classList.toggle('wrong',!correct);
 card.querySelector('.n-declension-feedback').textContent=correct?'Richtig ✓':'Richtige Lösung: '+question.answer;
 const explanation=card.querySelector('.n-declension-explanation');
 explanation.hidden=false;
 let label='';
 if(question.focus==='noun')label=' · Fehlerart: Nomenendung.';
 if(question.focus==='article')label=' · Fehlerart: Artikelendung.';
 if(question.focus==='adjective')label=' · Fehlerart: Adjektivendung.';
 explanation.querySelector('span').textContent=question.explanation+label
}
function renderQuestion(question,index){
 const saved=savedEntries()[question.id]||{};
 const card=document.createElement('article');
 card.className='n-declension-question';card.dataset.questionId=question.id;
 const answerField=question.inputType==='select'
  ?'<select aria-label="Antwort auswählen"><option value="">Bitte auswählen …</option>'+(question.options||[{value:'ja',label:'Ja'},{value:'nein',label:'Nein'}]).map(option=>{
    const value=typeof option==='string'?option:option.value;
    const label=typeof option==='string'?option:option.label;
    return '<option value="'+escapeHtml(value)+'">'+escapeHtml(label)+'</option>'
   }).join('')+'</select>'
  :'<input type="text" autocomplete="off" lang="de" spellcheck="true" placeholder="'+(question.level===4?'Korrigierte Wortgruppe':'Antwort eingeben')+'">';
 const prompt=escapeHtml(question.prompt).replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>');
 card.innerHTML='<p class="n-declension-meta">LEVEL '+question.level+' · '+escapeHtml(levelNames[question.level])+' · AUFGABE '+(index+1)+'</p>'+
  '<h4>'+prompt+'</h4><label class="n-declension-answer"><span>'+(question.inputType==='select'?'Auswahl':'Deine Antwort')+'</span>'+answerField+'</label>'+
  '<p class="n-declension-feedback" aria-live="polite"></p><div class="n-declension-explanation" hidden><b>Erklärung</b><span></span></div>';
 const field=card.querySelector('input,select');field.value=saved.answer||'';
 const onEdit=()=>{
  const entry=savedEntries()[question.id]||{};
  savedEntries()[question.id]={...entry,answer:field.value,checked:false};
  save();card.classList.remove('correct','wrong');card.querySelector('.n-declension-feedback').textContent='';
  card.querySelector('.n-declension-explanation').hidden=true;updateProgress()
 };
 field.addEventListener('input',onEdit);field.addEventListener('change',onEdit);
 if(saved.checked)showResult(card,question,saved.answer,saved.correct);
 return card
}
function updateProgress(){
 const saved=savedEntries(),answered=currentList.filter(question=>saved[question.id]&&saved[question.id].checked).length;
 progressLabel.textContent=answered+' von '+currentList.length+' geprüft'
}
function renderDashboard(){
 const totalAccuracy=state.totals.attempts?Math.round(state.totals.correct/state.totals.attempts*100):0;
 section.querySelector('#nDeclensionOverall').textContent=state.totals.correct+' / '+state.totals.attempts;
 section.querySelector('#nDeclensionAccuracy').textContent=totalAccuracy+'%';
 section.querySelector('#nDeclensionCaseStats').innerHTML=CASES.map(key=>{
  const item=state.totals.cases[key],accuracy=item.attempts?Math.round(item.correct/item.attempts*100):0;
  return '<div class="n-declension-stat-row"><span>'+CASE_LABELS[key]+'</span><strong>'+item.correct+'/'+item.attempts+'</strong><small>'+accuracy+'%</small></div>'
 }).join('');
 const frequent=Object.entries(state.nouns).sort((a,b)=>b[1].mistakes-a[1].mistakes).filter(([,entry])=>entry.mistakes>0).slice(0,5);
 section.querySelector('#nDeclensionConfused').innerHTML=frequent.length?frequent.map(([id,entry])=>'<li><span>'+escapeHtml(nounMap.get(id)?.nominative||id)+'</span><b>'+entry.mistakes+' Fehler</b></li>').join(''):'<li>Noch keine wiederkehrenden Fehler.</li>';
 const repeats=Object.values(state.mistakes).filter(item=>item.count>=2).sort((a,b)=>b.count-a.count).slice(0,5);
 section.querySelector('#nDeclensionRepeated').innerHTML=repeats.length?repeats.map(item=>'<li><span>'+escapeHtml(nounMap.get(item.nounId)?.nominative||'Erkennung')+' · '+escapeHtml(item.case?CASE_LABELS[item.case]:'Erkennung')+'</span><b>'+item.count+'×</b></li>').join(''):'<li>Noch keine wiederholten Fehler.</li>';
 section.querySelector('#nDeclensionErrorTypes').innerHTML=['noun','article','adjective'].map(key=>{
  const label={noun:'Nomenendungen',article:'Artikelendungen',adjective:'Adjektivendungen'}[key];
  return '<div><span>'+label+'</span><b>'+state.totals.errorTypes[key]+'</b></div>'
 }).join('');
 section.querySelector('#nDeclensionMastery').innerHTML=nouns.map(noun=>{
  const item=state.nouns[noun.id],mastery=masteryLabel(item),accuracy=item?.attempts?Math.round(item.correct/item.attempts*100):0,attempts=item?.attempts||0;
  return '<article class="n-mastery-item"><div><strong>'+escapeHtml(noun.nominative)+'</strong><span>'+escapeHtml(noun.meaning)+'</span></div><b class="'+mastery.className+'">'+mastery.label+'</b><small>'+ (attempts?accuracy+'% · '+attempts+' Versuche':'Noch nicht geübt')+'</small><div class="n-mastery-track"><i style="width:'+accuracy+'%"></i></div></article>'
 }).join('')
}
function renderReference(){
 section.querySelector('#nDeclensionReference').innerHTML=nouns.map(noun=>{
  const rows=[['Nominativ',noun.nominative],['Akkusativ',noun.accusative],['Dativ',noun.dative],['Genitiv',noun.genitive]]
   .map(([label,form])=>'<tr><th scope="row">'+label+'</th><td><strong>'+escapeHtml(form)+'</strong></td></tr>').join('');
  const examples=noun.examples.map(example=>'<div class="n-example"><span class="n-case-tag">'+CASE_LABELS[example.case]+'</span><p>'+escapeHtml(example.before)+'<strong class="n-highlight">'+escapeHtml(example.form)+'</strong>'+escapeHtml(example.after)+'</p><p class="n-english">'+escapeHtml(example.english)+'</p><small>Endung: '+escapeHtml(example.ending)+'</small></div>').join('');
  return '<details class="n-noun-reference"><summary><span><strong>'+escapeHtml(noun.nominative)+'</strong> <small>'+escapeHtml(noun.meaning)+'</small></span><b>'+(noun.pattern==='special'?'Sonderform':'N-Deklination')+'</b></summary><div class="n-noun-details"><table><thead><tr><th>Kasus</th><th>Form</th></tr></thead><tbody>'+rows+'</tbody></table><h4>Beispiele</h4>'+examples+'</div></details>'
 }).join('')
}
function render(){
 renderDailyNouns();
 currentList=currentQuestions();cards.innerHTML='';
 levelTitle.textContent='Level '+activeLevel+' · '+levelNames[activeLevel];levelDescription.textContent=levelDescriptions[activeLevel];
 currentList.forEach((question,index)=>cards.append(renderQuestion(question,index)));
 section.querySelectorAll('[data-n-declension-level]').forEach(button=>{
  const active=Number(button.dataset.nDeclensionLevel)===activeLevel;button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active))
 });
 errorButton.classList.toggle('active',targetedMode);errorButton.disabled=!targetedMode&&!Object.values(state.mistakes).some(item=>item.count>0&&!item.resolved);errorButton.textContent=targetedMode?'Zur Tagesrunde zurück':'Meine Fehler gezielt wiederholen';
 scoreLabel.textContent='Noch nicht geprüft';updateProgress();renderDashboard()
}
section.querySelector('#nDeclensionCheck').addEventListener('click',()=>{
 const saved=savedEntries();let correct=0,attempted=0;
 [...cards.children].forEach((card,index)=>{
  const question=currentList[index],field=card.querySelector('input,select'),answer=String(field.value||'').trim();
  if(!answer)return;
  const previous=saved[question.id],isCorrect=answerIsCorrect(question,answer);
  if(!previous||!previous.checked||normalize(previous.answer)!==normalize(answer)){
   recordAttempt(question,answer,isCorrect);
   if(isCorrect&&selectedDate===today()&&typeof window.recordDailyProgress==='function')window.recordDailyProgress('Grammatik','n-declension:'+selectedDate+':'+question.id,1,2)
  }
  saved[question.id]={answer,checked:true,correct:isCorrect};showResult(card,question,answer,isCorrect);
  attempted++;if(isCorrect)correct++
 });
 save();scoreLabel.textContent=correct+' von '+attempted+' richtig';feedbackLive.textContent=correct+' von '+attempted+' Antworten richtig';
 renderDailyNouns();updateProgress();renderDashboard()
});
section.querySelector('#nDeclensionClear').addEventListener('click',()=>{delete state.answers[stateKey()];save();render()});
section.querySelector('#nDeclensionRetryErrors').addEventListener('click',()=>{if(!Object.keys(state.mistakes).length)return;targetedMode=!targetedMode;render()});
section.querySelectorAll('[data-n-declension-level]').forEach(button=>button.addEventListener('click',()=>{activeLevel=Number(button.dataset.nDeclensionLevel);targetedMode=false;render()}));
dateInput.addEventListener('change',()=>{
 if(!dateInput.value)return;
 selectedDate=dateInput.value;state.selectedDate=selectedDate;targetedMode=false;save();render()
});
todayButton.addEventListener('click',()=>{
 selectedDate=today();state.selectedDate=selectedDate;targetedMode=false;save();render()
});
dailyNounContainer.addEventListener('click',event=>{
 const button=event.target.closest('button[data-daily-noun]');
 if(!button)return;
 const nounId=button.dataset.dailyNoun;
 const marked=new Set(state.dailyPractice[selectedDate]||[]);
 if(marked.has(nounId))marked.delete(nounId);else marked.add(nounId);
 state.dailyPractice[selectedDate]=[...marked];save();renderDailyNouns()
});
countSelect.value=localStorage.getItem(COUNT_KEY)||'5';
countSelect.addEventListener('change',()=>{localStorage.setItem(COUNT_KEY,countSelect.value);render()});
renderReference();render();
window.N_DECLENSION_QUESTION_COUNT=bank.length;window.N_DECLENSION_VOCABULARY_COUNT=nouns.length;
})();