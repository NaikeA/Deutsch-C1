const CACHE_NAME='deutsch-c1-v148';
const CORE=['./','./index.html','./styles.css?v=70','./prepositions.css?v=2','./verb-count.css?v=16','./listening.css?v=19','./playback.css?v=24','./noun-meanings.css?v=20','./vocabulary.css?v=1','./cases.css?v=2','./declension.css?v=1','./n-declension.css?v=1','./nouns.js?v=17','./noun-meanings.js?v=21','./listening.js?v=22','./verb-meanings.js?v=20','./dictionary-data.js?v=1','./verbs.js?v=21','./corrections.js?v=17','./writing-prompts.js?v=2','./lab.js?v=17','./lab-quality.js?v=3','./expansions.js?v=3','./cases.js?v=8','./speech-controls.js?v=1','./backup.js?v=2','./declension.js?v=5','./n-declension-data.js?v=1','./n-declension.js?v=2','./prepositions-context-verbs.js?v=3','./prepositions-context-adjectives.js?v=4','./prepositions-context-nouns.js?v=3','./prepositions.js?v=23','./grammar-expanded.js?v=5','./app.js?v=113','./pronunciation.js?v=5','./pronunciation.css?v=3','./verb-review.js?v=4','./daily-defaults.js?v=3','./manifest.webmanifest','./app-icon.svg'];
self.addEventListener('install',event=>{
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache=>Promise.allSettled(CORE.map(url=>cache.add(url))))
      .then(()=>self.skipWaiting())
  )
});
self.addEventListener('activate',event=>{
  event.waitUntil(
    caches.keys()
      .then(keys=>Promise.all(keys.filter(key=>key!==CACHE_NAME).map(key=>caches.delete(key))))
      .then(()=>self.clients.claim())
  )
});
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET'||new URL(event.request.url).origin!==self.location.origin)return;
  if(event.request.mode==='navigate'){
    event.respondWith(
      fetch(event.request)
        .then(response=>{
          const copy=response.clone();
          caches.open(CACHE_NAME).then(cache=>cache.put('./index.html',copy));
          return response
        })
        .catch(()=>caches.match('./index.html'))
    );
    return
  }
  event.respondWith(
    fetch(event.request)
      .then(response=>{
        if(response.ok){
          const copy=response.clone();
          caches.open(CACHE_NAME).then(cache=>cache.put(event.request,copy))
        }
        return response
      })
      .catch(()=>caches.match(event.request))
  )
});
