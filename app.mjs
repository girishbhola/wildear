import {drawSpectrum} from './spectrum.mjs'
import {icon} from './icons.mjs'
import {analyze} from './listener.mjs'
import {rules} from './decision.mjs'
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s))
for(const el of $$('[data-i]'))el.innerHTML=icon(el.dataset.i)
const guide=await fetch('guide.json').then(r=>r.json())
const names=guide.map(a=>a.name), tags=['All','Pets','Farm','Wildlife','Birds','Frogs']
const groups=[1,1,2,2,2,2,2,2,2,2,3,3,3,3,3,3,4,4,4,5]
const colors=['#f7e9d3','#e1eee8','#f3e9dc','#e6ebf1','#f5e6de','#eaece0','#f8e4e0','#faedd1','#dfedec','#e9e8f0']
const samples=[['Dog bark','bark.wav'],['Cat meow','meow.wav']]
const vet='If you see signs of pain or distress, contact a vet promptly. For a wild animal, keep your distance and call a local wildlife professional.'
const animal=$('#animal'),situation=$('#situation'),panel=$('#panel'),stage=$('#stage'),file=$('#file'),status=$('#status')
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const color=i=>'--color:'+colors[i%colors.length]
const pic=i=>'<span class="portrait" style="background-position:'+((i%5)*25)+'% '+(Math.floor(i/5)*100/3)+'%"></span>'
const display=a=>a==='Monkey'?'Rhesus macaque':a
const sourced=c=>'<a target="_blank" rel="noreferrer" href="'+esc(c.url)+'">'+esc(c.source)+'</a>'
const title=(i,sub='')=>'<div class="titleRow"><div class="portraitWrap" style="'+color(i)+'">'+pic(i)+'</div><div><h2 id="panelTitle">'+display(names[i])+'</h2>'+sub+'</div></div>'
const button=(id,html,cls='primary')=>'<button id="'+id+'" class="'+cls+'">'+html+'</button>'
const available=(name,j)=>rules.some(r=>r[0]===name&&(j==null||r[1]===j))
const situationNote=()=>situation.value==='Injured'?'<p class="vet"><b>Possible injury</b><br>Contact a vet now. Avoid handling the animal. For wildlife, call a local wildlife professional. A recording cannot assess an injury.</p>':''
function show(html){
 if(stream||$('#stage h2')?.textContent==='Microphone access')reset()
 pause();$('#content audio')?.pause();$('#content').innerHTML=html
 if(!panel.open)panel.showModal()
 panel.scrollTop=0;$('#close').focus({preventScroll:true})
}
$('#close').onclick=()=>panel.close()
panel.onclick=e=>{if(e.target===panel){const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()}}
for(const n of names)animal.add(new Option(n==='Monkey'?'Monkey · Rhesus macaque':n==='Chicken'?'Chicken · Hen or rooster':n,n))
function hint(){
 let a=animal.value,t=[]
 if(situation.value==='Injured')t.push('Contact a vet now for a possible injury. For wildlife, keep away and call a wildlife professional. Audio cannot assess an injury.')
 if(a&&!available(a))t.push('Automatic identification is unavailable for '+display(a).toLowerCase()+'. You can compare calls in the field guide.')
 $('#hint').hidden=!t.length;$('#hint').textContent=t.join(' ')
 if(a&&!available(a)){const b=document.createElement('button');b.className='textBtn';b.textContent=pcm?'Compare with a reference call':'Open '+display(a)+' guide';b.onclick=()=>profile(names.indexOf(a));$('#hint').append(b)}
}
animal.onchange=situation.onchange=hint
function reference(ref){
 const license=ref.licenseUrl?'<a href="'+ref.licenseUrl+'" target="_blank" rel="noreferrer">'+ref.license+'</a>':ref.license
 return '<div class="reference"><b>'+esc(ref.label)+' · Reference</b><audio controls preload="none" aria-label="Reference call" src="'+esc(ref.path)+'"></audio>'+
 (pcm?'<div class="recLine"><button class="icon" id="comparePlay" aria-label="Play your clip">'+icon('play')+'</button><b>Your clip</b><span>'+(pcm.length/16000).toFixed(2)+' s</span></div><div class="spectra"><small>Your clip</small><canvas width="520" height="110" id="yourPlot" aria-label="Spectrum of your clip"></canvas><small id="refTime">Reference</small><canvas id="refPlot" width="520" height="110" aria-label="Spectrum of reference call"></canvas><small>Each plot spans its full clip. Higher sounds sit at the top. Brighter areas are louder within that clip. A visual resemblance cannot confirm a species.</small></div>':'')+
 '<details><summary>Recording credit</summary><small><a href="'+esc(ref.source)+'" target="_blank" rel="noreferrer">'+esc(ref.author)+'</a> · '+license+'. '+esc(ref.change)+'</small></details></div>'
}
function chooseComparison(){
 const options=names.map((n,i)=>'<option value="'+i+'">'+display(n)+'</option>').join('')
 show('<div class="eyebrow">Manual comparison</div><h2 id="panelTitle">Compare a call</h2><p>Choose an animal to hear a real reference recording beside your clip. Your choice will not count as a detection.</p><label>'+icon('paw')+'<select aria-label="Compare with an animal" id="pick"><option value="">Choose an animal</option>'+options+'</select></label>')
 $('#pick').onchange=()=>{if($('#pick').value!=='')profile(+$('#pick').value)}
}
function setupReference(a){
 const track=$('.reference audio')
 track.volume=.6
 track.onplay=pause
 if(!pcm)return
 const b=$('#comparePlay')
 player.onplay=()=>{b.innerHTML=icon('pause');b.setAttribute('aria-label','Pause your clip')}
 player.onpause=()=>{b.innerHTML=icon('play');b.setAttribute('aria-label','Play your clip')}
 b.onclick=()=>{track.pause();if(player.paused)player.play().catch(()=>{b.textContent='Retry'});else player.pause()}
 drawSpectrum($('#yourPlot'),pcm)
 const canvas=$('#refPlot'),caption=$('#refTime')
 fetch(a.ref.path).then(r=>r.arrayBuffer()).then(bytes=>new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,16000,16000).decodeAudioData(bytes)).then(buf=>{
  if(!canvas.isConnected)return
  caption.textContent='Reference · '+buf.duration.toFixed(2)+' s'
  drawSpectrum(canvas,buf.getChannelData(0))
 }).catch(()=>{canvas.hidden=true;caption.textContent='Reference spectrum unavailable'})
}
panel.addEventListener('close',()=>{pause();$('#content audio')?.pause();$('#content').replaceChildren();if(pcm&&$('#play')&&!animal.disabled)review()})
function profile(i,open=0){
 const a=guide[i]
 show(title(i,'<small>'+a.calls.length+' call profiles · '+(available(a.name)?'Audio matching available':'Guide only')+'</small>')+'<p>'+esc(a.scope)+'</p>'+reference(a.ref)+(pcm?button('otherRef','Choose another animal','textBtn'):'')+
 a.calls.map((c,j)=>'<details '+(open===j?'open':'')+'><summary>'+esc(c.call)+'</summary><small>'+(available(a.name,j)?'Audio match available · Experimental':'Field guide only')+'</small><p><b>Listen for</b><br>'+esc(c.features)+'</p><p><b>When you might hear it</b><br>'+esc(c.context)+'</p><div class="resultCard"><b>What it could mean</b><p>'+esc(c.meaning)+'</p><b>Another possibility</b><p>'+esc(c.alt)+'</p></div><p><b>Possible mood</b><br>'+esc(c.mood)+'</p><p><b>What to do</b><br>'+esc(c.action)+'</p><small class="credit">'+c.grade+' evidence for this context<br>'+sourced(c)+'</small></details>').join('')+button('choose',available(a.name)?'Listen with '+a.name+' selected':'Back to listener','secondary'))
 setupReference(a)
 if($('#otherRef'))$('#otherRef').onclick=chooseComparison
 $('#choose').onclick=()=>{panel.close();if(available(a.name)){animal.value=a.name;hint()}location.hash='listen';window.scrollTo(0,0)}
}
let category=0,full=false
function cards(){
 const q=$('#query').value.trim().toLowerCase()
 let ids=names.map((_,i)=>i)
 if(full)ids=ids.filter(i=>(!category||groups[i]===category||(category===4&&[7,8].includes(i)))&&[names[i],guide[i].scope,...guide[i].calls.map(c=>c.call)].join(' ').toLowerCase().includes(q))
 else ids=ids.slice(0,6)
 $('#cards').innerHTML=ids.map(i=>'<button class="card" style="'+color(i)+'" data-id="'+i+'">'+pic(i)+names[i]+'</button>').join('')||'<p>No matches. Try a different animal or call.</p>'
 for(const el of $$('.card'))el.onclick=()=>{const i=+el.dataset.id;profile(i,Math.max(0,guide[i].calls.findIndex(c=>c.call.toLowerCase().includes(q))))}
}
function filters(){
 $('#tags').innerHTML=tags.map((t,i)=>'<button aria-pressed="'+(category===i)+'" data-tag="'+i+'">'+t+'</button>').join('')
 for(const el of $$('#tags button'))el.onclick=()=>{category=+el.dataset.tag;filters();cards();$('#tags button[aria-pressed=true]').focus({preventScroll:true})}
}
$('#query').oninput=cards
function route(){
 full=location.hash==='#guide'
 if(panel.open)panel.close()
 if(full){reset();$('#query').value='';category=0;filters()}
 $('#listener').hidden=full;$('#filters').hidden=!full
 $('#library').classList.toggle('full',full)
 $('#guideTitle').textContent=full?'Field guide':'Animal field guide'
 $('#seeAll').innerHTML=full?icon('wave')+'Listen':icon('grid')+'View all '+names.length
 $('#seeAll').hidden=!full&&names.length<=6
 $('#seeAll').onclick=()=>location.hash=full?'listen':'guide'
 for(const link of $$('nav a')){
   const active=full===(link.hash==='#guide')
   link.classList.toggle('active',active)
   if(active)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current')
 }
 cards();window.scrollTo(0,0)
}
function help(){
 show('<div class="eyebrow">Using WildEar</div><h2 id="panelTitle">How it works</h2><p class="credit">WildEar · © Girish Bhola</p><h3>Capture one clear call</h3><p>Tap Record audio to request microphone access. Record for up to 15 seconds or choose a clip up to 30 seconds and 12 MB. A few seconds from a quiet place work best. Never approach wildlife for a better recording.</p><h3>Add what you noticed</h3><p>The animal and situation are optional. Automatic matching covers 11 animal groups. The field guide includes reference recordings for all 20. If your choice disagrees with the sound, you’ll see “Not sure.” You can also compare calls in the field guide.</p><h3>Check the explanation</h3><p>Sound confidence describes how well a call matched. Possible meanings come from field studies and behavior guides. Always check the setting and the animal’s posture.</p><h3>Private by design</h3><p>Audio stays in this tab. The listener downloads a model, processes the clip locally, and keeps no recording history. Discard the clip or leave the page to clear it.</p>'+button('more','Evidence & accuracy','secondary'))
 $('#more').onclick=methods
}
async function methods(){
 show('<div class="eyebrow">Research prototype</div><h2 id="panelTitle">Evidence & accuracy</h2><p>WildEar runs Google YAMNet on your device. It checks for a matching animal and call in short, overlapping windows. It can mistake similar sounds or miss a real call.</p><p><b>What confidence means</b><br>High and moderate refer to model scores and consistency. These levels are uncalibrated. A strong sound match cannot establish a mood, intent or medical condition.</p><div id="stats">Checking results…</div><h3>Evidence in the guide</h3><p>Strong indicates direct experimental or converging evidence in a particular setting. Moderate describes a documented link with several explanations. Limited indicates sparse observations or an uncertain link.</p><h3>Audio and credits</h3><p>Samples are real recordings selected to demonstrate the listener. The two listener samples run through the same model as your clips and were excluded from the test set. Some field guide references were also used to evaluate the frozen model.</p><small>Dog bark · rose_bark.wav by <a href="https://freesound.org/people/nfrae/sounds/100032/">nfrae</a> (CC0), excerpt 1-100032-A-0 via <a href="https://github.com/karolpiczak/ESC-50/blob/master/LICENSE">Piczak, ESC-10</a> (CC BY 3.0).<br><br>Cat meow · I_BLE01_EU_FN_DEL01_218.wav, original from <a href="https://doi.org/10.5281/zenodo.4008297">CatMeows 1.0.2</a> by Ludovico, Ntalampiras, Presti, Cannas, Battini & Mattiello (2020), <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.</small><p class="linkList"><a href="model/LICENSE.txt">YAMNet & MediaPipe · Apache 2.0</a><a href="fonts/dm-sans-LICENSE.txt">DM Sans license</a><a href="fonts/fraunces-LICENSE.txt">Fraunces license</a></p>')
 const stats=$('#stats')
 try{stats.innerHTML=await fetch('results.html').then(r=>{if(!r.ok)throw Error();return r.text()})}
 catch{stats.textContent='Results are unavailable. Treat all matches as experimental.'}
}
$('#help').onclick=help;$('#methods').onclick=methods
let epoch=0,pcm,player,url,stream,recorder,live,clock,animation,timer,blobName='',sample=false
function pause(){player?.pause()}
function endMic(){
 clearInterval(clock);clearTimeout(timer);cancelAnimationFrame(animation)
 if(recorder&&recorder.state!=='inactive')recorder.stop()
 stream?.getTracks().forEach(t=>t.stop());stream=null;recorder=null
 if(live&&live.state!=='closed')live.close().catch(()=>{})
 live=null
}
function screen(html=''){
 $('#start').hidden=!!html;stage.hidden=!html;stage.innerHTML=html
 $('.hero').classList.toggle('busy',!!html)
 $('#sampleBar').hidden=!!html
 $('#error').hidden=true
 if($('#cancel'))$('#cancel').onclick=()=>reset()
 status.textContent=stage.querySelector('h2')?.textContent||''
}
function reset(){
 epoch++;endMic();pause()
 if(player){player.onpause=player.onplay=player.ontimeupdate=null;player.removeAttribute('src');player.load();player=null}
 if(url)URL.revokeObjectURL(url)
 url=null;pcm=null;sample=false;file.value='';screen()
 animal.disabled=situation.disabled=false;hint()
}
function fail(message){
 reset();$('#error').hidden=false;$('#error').textContent=message
}
const discard=()=>button('cancel','Discard','secondary')
const stamp=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0')
function trace(array,progress=0){
 const c=$('canvas');if(!c)return
 const ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height)
 const n=68,step=Math.max(1,Math.floor(array.length/n))
 ctx.lineWidth=5;ctx.lineCap='round'
 for(let i=0;i<n;i++){
   let amp=0
   for(let j=i*step;j<(i+1)*step;j+=Math.max(1,Math.floor(step/180)))amp=Math.max(amp,Math.abs(array[j]||0))
   const h=Math.max(2,Math.min(46,Math.sqrt(amp)*55))
   ctx.strokeStyle=i/n<progress?'#c46231':'#26715a';ctx.beginPath();ctx.moveTo(i*8+4,50-h);ctx.lineTo(i*8+4,50+h);ctx.stroke()
 }
}
async function record(){
 reset();const id=epoch
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){fail('Microphone recording needs a supported browser and a secure page. You can upload a clip instead.');return}
 screen('<h2>Microphone access</h2><p>Allow the microphone in your browser to start. Your recording stays on this device.</p>'+button('cancel','Cancel','textBtn'))
 try{
  const s=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,noiseSuppression:true,echoCancellation:false,autoGainControl:false},video:false})
  if(id!==epoch){s.getTracks().forEach(t=>t.stop());return}
  stream=s;live=new (window.AudioContext||window.webkitAudioContext)()
  const meter=live.createAnalyser();meter.fftSize=2048
  live.createMediaStreamSource(stream).connect(meter);live.resume().catch(()=>{})
  const frames=new Float32Array(meter.fftSize)
  const chunks=[],rec=recorder=new MediaRecorder(s)
  rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
  rec.onerror=()=>{if(id===epoch)fail('Recording stopped unexpectedly. Please try again or upload audio.')}
  rec.onstop=()=>{if(id===epoch){endMic();loadClip(new Blob(chunks,{type:rec.mimeType||chunks[0]?.type}),'Microphone recording',id)}}
  screen('<div class="eyebrow">'+icon('mic')+'Microphone on</div><h2>Listening…</h2><div class="recLine"><canvas width="544" height="100"></canvas><b id="time">0:00</b> / 0:15</div><div class="actions">'+button('stop',icon('stop')+'Stop recording','primary stop')+discard()+'</div>')
  rec.start();const t=performance.now()
  function draw(){if(id!==epoch||!live)return;meter.getFloatTimeDomainData(frames);trace(frames);animation=requestAnimationFrame(draw)}
  draw();clock=setInterval(()=>{$('#time').textContent=stamp((performance.now()-t)/1000)},200)
  function stop(){endMic();screen('<h2>Preparing clip…</h2>')}
  $('#stop').onclick=stop;timer=setTimeout(stop,15000)
 }catch(e){if(id===epoch)fail(e.name==='NotAllowedError'?'Microphone permission was denied. Allow access in your browser settings or upload audio.':'Microphone unavailable. Check your device or upload a recording.')}
}
async function loadClip(blob,name,id,isSample=false){
 if(id!==epoch)return
 if(blob.size>12000000)return fail('Choose a recording under 12 MB and up to 30 seconds long.')
 if(!blob.size)return fail('Not sure. The file was empty. Please try another recording.')
 screen('<h2>Preparing clip…</h2>'+button('cancel','Cancel','textBtn'))
 try{
  const Offline=window.OfflineAudioContext||window.webkitOfflineAudioContext
  const ctx=new Offline(1,16000,16000)
  const buf=await ctx.decodeAudioData(await blob.arrayBuffer())
  if(id!==epoch)return
  if(buf.duration>30.05)return fail('Please select a shorter clip, up to 30 seconds.')
  pcm=new Float32Array(buf.length)
  for(let ch=0;ch<buf.numberOfChannels;ch++){
   const data=buf.getChannelData(ch)
   for(let i=0;i<pcm.length;i++)pcm[i]+=data[i]/buf.numberOfChannels
  }
  blobName=name;sample=isSample;url=URL.createObjectURL(blob);player=new Audio(url)
  review()
 }catch(e){if(id===epoch)fail('Not sure. This audio could not be decoded. Try another recording in WAV or MP3 format.')}
}
function review(){
 animal.disabled=situation.disabled=false
 screen('<div class="eyebrow">'+icon('wave')+(sample?'Sample recording':'Audio ready')+'</div><h2>Review your clip</h2><p class="fileName">'+esc(blobName)+'</p><div class="recLine"><button id="play" aria-label="Play audio" class="icon">'+icon('play')+'</button><canvas width="544" height="100"></canvas><span id="elapsed">'+(pcm.length/16000).toFixed(1)+' s</span></div><small>Add any context below, then analyze the call.</small><div class="actions">'+button('run',icon('wave')+'Analyze call')+discard()+'</div>')
 hint();trace(pcm)
 const play=$('#play')
 function refresh(){if(!player||!$('#elapsed'))return;trace(pcm,player.currentTime/(pcm.length/16000));$('#elapsed').textContent=(player.paused?pcm.length/16000:player.currentTime).toFixed(1)+' s'}
 player.ontimeupdate=refresh;player.onpause=()=>{play.innerHTML=icon('play');play.setAttribute('aria-label','Play audio');refresh()}
 player.onplay=()=>{play.innerHTML=icon('pause');play.setAttribute('aria-label','Pause audio')}
 play.onclick=()=>{if(!player.paused)pause();else player.play().catch(()=>{if($('#elapsed'))$('#elapsed').textContent='No playback'})}
 $('#run').onclick=run
}
const problems={short:'This clip is too short to check a full call.',quiet:'The recording is too quiet to make out a call.',clip:'The audio is distorted. Try recording farther from loud sounds.',noise:'There is too much steady sound or interference to isolate a call.',weak:'No supported animal and call matched clearly enough.',mixed:'Several sounds matched. A single animal was hard to identify.',conflict:'The sound did not agree with your animal selection.',unsupported:'This animal is in the field guide, but the model cannot identify it reliably.'}
function contextText(a,c){
 const s=situation.value
 if(s==='Injured')return 'A call cannot show whether the animal is injured. Seek professional help based on what you observe.'
 if(a==='Dog'&&c.call==='Bark'&&s==='Stranger nearby')return 'The dog may be reacting to the unfamiliar person. A bark alone cannot tell you if it is safe to approach.'
 if(a==='Dog'&&c.call==='Bark'&&s==='Alone')return 'The dog may be calling for company while alone. A bark cannot tell us how distressed it feels.'
 if(a==='Cat'&&c.call==='Meow'&&s==='Feeding')return 'The cat may be asking for food or attention as part of its usual feeding routine.'
 if(a==='Goat'&&s==='Feeding')return 'The goat may be anticipating a meal.'
 if(a==='Dog'&&c.call==='Growl'&&s==='Feeding')return 'The dog may be guarding food. Keep your distance and leave the food alone.'
 return c.meaning
}
function result(r){
 let content=situationNote()
 const care={'With young':'Keep well away from young animals and leave a clear path back to their parent.','Mating season':'Avoid disturbing the animals or trying to draw a response.','Stranger nearby':'Give the animal room to move away.','Feeding':'Avoid reaching toward the animal or its food.','Alone':'Look for signs of separation from a distance.'}[situation.value]||''
 if(r.reason){
  content+='<div class="eyebrow">'+icon('wave')+'Low confidence</div><h2 id="panelTitle">Not sure</h2><p>'+esc(problems[r.reason]||problems.weak)+'</p>'+(r.group?'<p>The sound resembles '+esc(r.group)+'. That pattern occurs across species.</p>':'')+'<div class="resultCard"><b>Try another recording</b><p>Capture a few seconds of one clear call away from wind, talking and background noise. Keep a safe distance.</p></div>'
 }else{
  const i=names.indexOf(r.animal),c=guide[i].calls[r.call]
  content+=title(i,'<b>'+(r.animal==='Frog'?'Croak':c.call)+'</b> · '+r.confidence+' sound confidence')+
   '<small>'+(sample?'Sample · ':'')+'Experimental audio match'+(situation.value?' · You selected “'+esc(situation.value)+'”':'')+'</small>'+
   '<div class="resultCard"><h3>What it could mean</h3><p>'+esc(contextText(r.animal,c))+'</p><b>Check the setting</b><p>'+esc(c.context)+'</p></div>'+
   '<p><b>Possible mood</b><br>'+esc(situation.value==='Injured'?'Unclear':c.mood)+'</p><p><b>Another possibility</b><br>'+esc(c.alt)+'</p><p><b>What to do</b><br>'+esc(c.action)+' '+esc(care)+'</p>'+
   '<small>'+esc(guide[i].scope)+'</small><small class="credit">'+c.grade+' context evidence · '+sourced(c)+'</small><small>Confidence applies to sound only. Intent and mood are unverified.</small>'
 }
 if(situation.value!=='Injured')content+='<p class="vet">'+vet+'</p>'
 show(content+button('again',icon('retry')+(r.reason?'Try again':'Listen again'))+button('compare','Compare in field guide','textBtn'))
 $('#again').onclick=()=>{panel.close();reset();$('#record').focus({preventScroll:true})}
 $('#compare').onclick=()=>{if(r.animal||animal.value)profile(names.indexOf(r.animal||animal.value),r.call||0);else chooseComparison()}
}
async function run(){
 const id=epoch
 pause();animal.disabled=situation.disabled=true
 screen('<div class="eyebrow">'+icon('wave')+'On-device analysis</div><h2>Checking the call…</h2><p id="loading">Loading the sound model</p><progress aria-label="Analyzing audio"></progress>'+button('cancel','Cancel','textBtn'))
 try{
  const r=await analyze(pcm,animal.value,(i,n)=>{
   if(epoch!==id)return false
   $('#loading').textContent='Comparing sounds';$('progress').value=(i+1)/n;return true
  })
  if(id!==epoch)return
  review()
  result(animal.value&&!available(animal.value)&&['conflict','weak','mixed'].includes(r.reason)?{...r,reason:'unsupported'}:r)
 }catch(e){
  if(id!==epoch)return
  review();$('#error').hidden=false;$('#error').textContent='Not sure. The audio model could not run. Check your connection, use a current browser and try again. No result was generated.'
 }
}
$('#record').onclick=record
$('#upload').onclick=()=>file.click()
file.onchange=()=>{const b=file.files[0];if(b){reset();loadClip(b,b.name,epoch)}}
for(const [name,path] of samples){
 const b=document.createElement('button');b.innerHTML=icon('wave')+name
 b.onclick=async()=>{
  reset();const id=epoch;animal.value='';hint()
  screen('<h2>Opening sample…</h2>'+button('cancel','Cancel','textBtn'))
  try{const r=await fetch(path);if(!r.ok)throw Error();await loadClip(await r.blob(),name,id,true)}catch{if(id===epoch)fail('This sample could not load. Please try again.')}
 }
 $('#sampleBtns').append(b)
}
window.addEventListener('pagehide',()=>{if(panel.open)panel.close();reset()})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&(stream||$('#stage h2')?.textContent==='Microphone access'))reset();if(document.hidden){pause();$('#content audio')?.pause()}})
window.addEventListener('hashchange',route)
route()
