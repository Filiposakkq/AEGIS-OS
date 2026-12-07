// Extra apps: Image Compare, Evidence Board, Case File (progress and rank), the Morse pad in Signal Intercept,
// AEGIS-9's step-by-step hints and "install as an app". Data lives in js/data/extras.js.
// Loaded after js/story.js and before js/app.js; app.js helpers (esc, toast, findFile…) are only used when called.

Object.assign(progress,{seen:[],finds:[],pins:[],links:[],theories:[],hints:{},rank:0},{...progress});
const refreshApp=id=>{const w=windows.get(id);if(w){w.querySelector('.body').innerHTML=content(id);if(typeof afterRender==='function')afterRender(w)}};
const isRecord=id=>!!(data.find(f=>f.id===id)||sealedRec(id));

// Called by storyEvent() in js/story.js for every event
function extraEvent(ev){
 if(ev.startsWith('open:')){const id=ev.slice(5);if(isRecord(id)&&!progress.seen.includes(id)){progress.seen.push(id);save();checkRank()}}
 if(ev.startsWith('unlock:'))setTimeout(checkRank,50);
}

// ---------- Case File: score, rank, review memos ----------
const score=()=>progress.seen.length+stage()*15+progress.finds.length*8+progress.theories.length*12;
function rankNow(){const s=score();let r=0;ranks.forEach((k,i)=>{if(s>=k.at&&(!k.sealed||stage()>=k.sealed))r=i});return r}
function checkRank(){const r=rankNow();if(r>progress.rank){progress.rank=r;save();pushAlert('CASE RANK',`Promoted to ${ranks[r].name}. A review memo is in your Case File.`);toast('CASE RANK: '+ranks[r].name)}refreshApp('casefile')}
function caseApp(){
 const r=progress.rank,next=ranks[r+1],s=score(),total=data.length+sealed.length;
 const bar=(n,of)=>`<span class="case-bar"><i style="width:${Math.min(100,Math.round(n/of*100))}%"></i></span>`;
 const row=(k,n,of,app)=>`<tr><th>${k}</th><td>${bar(n,of)}</td><td>${n} / ${of}</td><td>${app?`<button class="action" data-open="${app}">Open</button>`:''}</td></tr>`;
 return `<div class="pad">${header('REVIEW / REFERENCE SESSION A-7742-06','Case File')}
 <div class="case-rank"><div><div class="label">CASE RANK</div><b>${ranks[r].name}</b></div><div class="muted">${next?`Next: ${next.name} at ${next.at} points${next.sealed?' and all sealed records restored':''}`:'Highest rank reached'}<br>Score ${s}</div></div>
 <table class="case-table">${row('Records read',progress.seen.filter(isRecord).length,total,'archive')}${row('Sealed records restored',stage(),sealed.length,'internal')}${row('Image findings',progress.finds.length,comparePairs.length,'compare')}${row('Board theories',progress.theories.length,theories.length,'board')}</table>
 <p class="muted">Points: 1 per record read, 15 per sealed record, 8 per image finding, 12 per confirmed theory.</p>
 ${typeof clearanceHtml==='function'?clearanceHtml():''}
 <h3>Review memos</h3>${ranks.slice(1).map((k,i)=>i+1<=r?`<div class="memo"><b>MEMO ${i+1} / ${k.name}</b><p>${esc(k.memo)}</p></div>`:`<div class="memo locked"><b>MEMO ${i+1}</b><p>Unlocks at ${k.name}.</p></div>`).join('')}
 <h3>Install</h3><p class="muted">${installPrompt?'Install AEGIS OS as an app on this device.':'When AEGIS OS is hosted on a website, it can be installed: on Android or desktop use the browser\'s Install button; on iPhone tap Share → Add to Home Screen.'}</p>${installPrompt?'<button class="action" data-xa="install">Install as app</button>':''}</div>`;
}

// ---------- Image Compare ----------
let cmpPair=comparePairs[0].id,cmpMode='blink';
function compareApp(){
 const p=comparePairs.find(x=>x.id===cmpPair),found=progress.finds.includes(p.id),[l,t,w,h]=p.spot;
 return `<div class="pad">${header('IMAGERY / CHANGE DETECTION','Image Compare')}<p class="muted">Flip between two frames to see what changed. When you spot it, tap that place on the image to log a finding.</p>
 <div class="toolbar cmp-pairs">${comparePairs.map(x=>`<button data-xa="cmp-pair" data-id="${x.id}" class="${x.id===p.id?'on':''}">${progress.finds.includes(x.id)?'✓ ':''}${esc(x.name)}</button>`).join('')}</div>
 <div class="cmp-ask"><b>${esc(p.name.toUpperCase())}</b> — ${esc(p.ask)}</div>
 <div class="toolbar cmp-modes">${[['blink','Blink'],['slide','Slider'],['diff','Difference']].map(([m,n])=>`<button data-xa="cmp-mode" data-id="${m}" class="${m===cmpMode?'on':''}">${n}</button>`).join('')}<span class="cmp-which">${cmpMode==='blink'?'FRAME A':cmpMode==='slide'?'A ◂ ▸ B':'CHANGES SHOW BRIGHT'}</span></div>
 <div class="cmp-stage mode-${cmpMode}" style="--cut:50%"><img class="cmp-a" src="${pic(p.a)}" alt="Frame A" draggable="false"><img class="cmp-b" src="${pic(p.b)}" alt="Frame B" draggable="false">${found?`<i class="cmp-mark" style="left:${l}%;top:${t}%;width:${w}%;height:${h}%"></i>`:''}</div>
 ${cmpMode==='slide'?'<input type="range" class="cmp-range" min="0" max="100" value="50" aria-label="Slider position">':''}
 <div class="winbox cmp-result">${found?`<div class="label green">FINDING LOGGED</div><p>${esc(p.find)}</p><button class="action" data-file="${p.file}">Open ${p.file}</button>`:'<p class="muted">No finding logged for this pair yet.</p>'}</div>
 <p class="muted">Findings logged: ${progress.finds.length} / ${comparePairs.length}</p></div>`;
}
setInterval(()=>document.querySelectorAll('.cmp-stage.mode-blink').forEach(s=>{s.classList.toggle('show-b');const k=s.parentElement.querySelector('.cmp-which');if(k)k.textContent=s.classList.contains('show-b')?'FRAME B':'FRAME A'}),750);
function compareTap(stage,e){
 const r=stage.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*100,y=(e.clientY-r.top)/r.height*100;
 const p=comparePairs.find(q=>q.id===cmpPair),[l,t,w,h]=p.spot;
 const m=document.createElement('i');m.className='cmp-ping';m.style.left=x+'%';m.style.top=y+'%';stage.append(m);setTimeout(()=>m.remove(),700);
 if(progress.finds.includes(p.id))return;
 if(x>=l&&x<=l+w&&y>=t&&y<=t+h){progress.finds.push(p.id);save();toast('FINDING LOGGED');ping(880,.08,.02);refreshApp('compare');checkRank()}
 else toast('Nothing unusual logged there. Keep comparing.');
}

// ---------- Evidence Board ----------
let boardSel=null,boardDrag=null;
const linkKey=(a,b)=>[a,b].sort().join('|');
const hasLink=(a,b)=>progress.links.some(([x,y])=>linkKey(x,y)===linkKey(a,b));
function pinRecord(id,quiet){
 id=String(id||'').trim();const f=findFile(/^0x/i.test(id)?id.toLowerCase():id.toUpperCase());
 if(!f){toast('No record with that ID.');return}
 if(progress.pins.some(p=>p.id===f.id)){if(!quiet)toast(f.id+' is already on the board.');return}
 if(progress.pins.length>=16){toast('The board is full. Unpin a card first.');return}
 const n=progress.pins.length;progress.pins.push({id:f.id,x:14+(n%4)*24,y:16+Math.floor(n/4)%4*22});save();
 toast('PINNED '+f.id+' TO EVIDENCE BOARD');refreshApp('board');
 document.querySelectorAll(`[data-xa="pin"][data-id="${f.id}"]`).forEach(b=>{b.textContent='Pinned ✓';b.disabled=true});
}
function unpin(id){progress.pins=progress.pins.filter(p=>p.id!==id);progress.links=progress.links.filter(l=>!l.includes(id));if(boardSel===id)boardSel=null;save();refreshApp('board')}
function toggleLink(a,b){
 if(hasLink(a,b))progress.links=progress.links.filter(([x,y])=>linkKey(x,y)!==linkKey(a,b));else progress.links.push([a,b]);
 save();
 for(const t of theories)if(!progress.theories.includes(t.id)&&t.links.every(([x,y])=>hasLink(x,y))){progress.theories.push(t.id);save();toast('THEORY CONFIRMED: '+t.name.toUpperCase());pushAlert('EVIDENCE BOARD','Theory confirmed: '+t.name);storyEvent('theory:'+t.id);checkRank()}
}
function boardLayout(){ // phone: cards in two columns; desktop: where the player dragged them
 if(!isPhone())return {h:null,pos:progress.pins.map(p=>[p.x,p.y])};
 const rows=Math.max(2,Math.ceil(progress.pins.length/2)),H=rows*118;
 return {h:H,pos:progress.pins.map((p,i)=>[i%2?73:27,((Math.floor(i/2)*118)+59)/H*100])};
}
function boardApp(){
 const L=boardLayout(),at=Object.fromEntries(progress.pins.map((p,i)=>[p.id,L.pos[i]]));
 const lines=progress.links.filter(([a,b])=>at[a]&&at[b]).map(([a,b])=>`<line x1="${at[a][0]}" y1="${at[a][1]}" x2="${at[b][0]}" y2="${at[b][1]}"/>`).join('');
 const cards=progress.pins.map((p,i)=>{const f=findFile(p.id);if(!f)return '';const [x,y]=L.pos[i];return `<div class="bcard${boardSel===p.id?' sel':''}" data-pin="${p.id}" style="left:${x}%;top:${y}%"><b>${esc(f.id)}</b><span>${esc(f.title)}</span><div class="bcard-btns"><button data-file="${esc(f.id)}" title="Open record">Open</button><button data-xa="unpin" data-id="${esc(f.id)}" title="Unpin" aria-label="Unpin ${esc(f.id)}">✕</button></div></div>`}).join('');
 return `<div class="pad">${header('ANALYSIS / CROSS-REFERENCE','Evidence Board')}<p class="muted">Pin records here (Pin to board in any record). Tap one card, then another, to tie them with string; tap the pair again to cut it. Tie the right records together to answer a question below.${isPhone()?'':' Drag cards to arrange them.'}</p>
 <form class="board-add"><input class="address" placeholder="Record ID, e.g. UA-013" aria-label="Record ID to pin"><button class="action">Pin</button></form>
 <div class="board"${L.h?` style="height:${L.h}px"`:''}><svg viewBox="0 0 100 100" preserveAspectRatio="none">${lines}</svg>${cards||'<p class="board-empty">The board is empty. Open a record and press <b>Pin to board</b>.</p>'}</div>
 <h3>Open questions</h3><div class="theories">${theories.map(t=>progress.theories.includes(t.id)?`<div class="theory done"><b>✓ ${esc(t.name)}</b><small>${esc(t.ask)}</small></div>`:`<div class="theory"><b>${esc(t.ask)}</b><small>Needs ${t.links.length} strings between the right records.</small></div>`).join('')}</div></div>`;
}
function boardTap(id){
 if(!boardSel||boardSel===id){boardSel=boardSel===id?null:id}else{toggleLink(boardSel,id);boardSel=null}
 refreshApp('board');
}

// ---------- Morse pad (Signal Intercept) ----------
const MORSE={A:'.-',B:'-...',C:'-.-.',D:'-..',E:'.',F:'..-.',G:'--.',H:'....',I:'..',J:'.---',K:'-.-',L:'.-..',M:'--',N:'-.',O:'---',P:'.--.',Q:'--.-',R:'.-.',S:'...',T:'-',U:'..-',V:'...-',W:'.--',X:'-..-',Y:'-.--',Z:'--..'};
const FROM_MORSE=Object.fromEntries(Object.entries(MORSE).map(([k,v])=>[v,k]));
function morsePad(){return `<div class="winbox morse"><div class="label">MORSE PAD</div><p class="muted">Tap · for a short pulse and − for a long one. Tap “next letter” after each letter.</p><div class="morse-out" data-code=""><span class="morse-code">—</span><b class="morse-text"></b></div><div class="toolbar"><button data-xa="m" data-id=".">·</button><button data-xa="m" data-id="-">−</button><button data-xa="m" data-id=" ">next letter</button><button data-xa="m" data-id="bs">⌫</button><button data-xa="m" data-id="clr">Clear</button><button data-xa="m-chart">Chart</button></div><div class="morse-chart hidden">${Object.entries(MORSE).map(([k,v])=>`<span><b>${k}</b> ${v.replaceAll('.','·').replaceAll('-','−')}</span>`).join('')}</div></div>`}
function morseKey(box,k){
 const o=box.querySelector('.morse-out');let c=o.dataset.code;
 if(k==='clr')c='';else if(k==='bs')c=c.slice(0,-1);else if(k===' '){if(c&&!c.endsWith(' '))c+=' '}else c+=k;
 if(k==='.'||k==='-')snd.beep(k==='.'?.08:.24);
 o.dataset.code=c;
 o.querySelector('.morse-code').textContent=c?c.replaceAll('.','·').replaceAll('-','−').replaceAll(' ','  /  '):'—';
 o.querySelector('.morse-text').textContent=c.trim().split(' ').filter(Boolean).map(x=>FROM_MORSE[x]||'?').join('');
}

// ---------- AEGIS-9 hints: vague first, clearer each time you ask ----------
function nextHint(){
 const st=stage();
 if(st>=sealed.length){const f=comparePairs.length-progress.finds.length,t=theories.length-progress.theories.length;
  return 'AEGIS-9: All sealed records are restored.'+(f||t?`\nStill open: ${f} finding${f===1?'':'s'} in Image Compare, ${t} question${t===1?'':'s'} on the Evidence Board. Your Case File tracks the rest.`:' Your case file is complete. My clock reads the same as the archive clock.')}
 const k='s'+st,n=Math.min(progress.hints[k]||0,2);progress.hints[k]=n+1;save();
 return `AEGIS-9 [HINT ${n+1}/3]: ${hints[st][n]}`+(n<2?'\n\nAsk "What next?" again for a clearer hint.':'');
}

// ---------- Install as an app (works when the site is served over http/https) ----------
let installPrompt=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;refreshApp('casefile')});
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));

// ---------- Clicks, drags and forms for the apps above ----------
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-xa]');
 if(b){const id=b.dataset.id;switch(b.dataset.xa){
  case'cmp-pair':cmpPair=id;refreshApp('compare');break;
  case'cmp-mode':cmpMode=id;refreshApp('compare');break;
  case'pin':pinRecord(id);break;
  case'unpin':unpin(id);break;
  case'm':morseKey(b.closest('.morse'),id);break;
  case'm-chart':b.closest('.morse').querySelector('.morse-chart').classList.toggle('hidden');break;
  case'install':if(installPrompt){installPrompt.prompt();installPrompt=null;refreshApp('casefile')}break;
 }return}
 const st=e.target.closest('.cmp-stage');if(st&&!e.target.closest('button')){compareTap(st,e);return}
 const c=e.target.closest('.bcard');if(c&&!e.target.closest('button')&&!c.dataset.dragged)boardTap(c.dataset.pin);
});
document.addEventListener('input',e=>{if(e.target.classList.contains('cmp-range'))e.target.parentElement.querySelector('.cmp-stage').style.setProperty('--cut',e.target.value+'%')});
document.addEventListener('submit',e=>{const f=e.target.closest('.board-add');if(!f)return;e.preventDefault();e.stopImmediatePropagation();const i=f.querySelector('input');if(i.value.trim()){pinRecord(i.value);i.value=''}},true);
document.addEventListener('pointerdown',e=>{const c=e.target.closest('.bcard');if(!c||isPhone()||e.target.closest('button'))return;const b=c.parentElement.getBoundingClientRect();boardDrag={c,b,x:e.clientX,y:e.clientY,moved:false};delete c.dataset.dragged});
document.addEventListener('pointermove',e=>{const d=boardDrag;if(!d)return;if(!d.moved&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<5)return;d.moved=true;
 const x=Math.max(6,Math.min(94,(e.clientX-d.b.left)/d.b.width*100)),y=Math.max(6,Math.min(94,(e.clientY-d.b.top)/d.b.height*100));
 d.c.style.left=x+'%';d.c.style.top=y+'%';const p=progress.pins.find(p=>p.id===d.c.dataset.pin);if(p){p.x=x;p.y=y}
 const id=d.c.dataset.pin,svg=d.c.parentElement.querySelector('svg');
 svg.innerHTML=progress.links.map(([a,b])=>{const A=progress.pins.find(p=>p.id===a),B=progress.pins.find(p=>p.id===b);return A&&B?`<line x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}"/>`:''}).join('')});
document.addEventListener('pointerup',()=>{const d=boardDrag;boardDrag=null;if(d&&d.moved){d.c.dataset.dragged='1';save();setTimeout(()=>delete d.c.dataset.dragged,50)}});
