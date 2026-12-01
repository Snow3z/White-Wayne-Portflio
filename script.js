const $=s=>document.querySelector(s);
const esc=s=>String(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let P=[],cat='Tous',cur=-1,pend=[];

const demo=()=>{const c=[['#f4a6c8','#6a5cff'],['#9cc2f5','#1b2a6b'],['#d9e27a','#2b6a4f'],['#f2cf5b','#c44a6a'],['#ffb88a','#3a1d6e'],['#a6f0e0','#233a8f'],['#e9b3ff','#14142b']],t=['Halo','Tidal','Ember','Arc','Bloom','Nox','Drift'];
return c.map((x,i)=>{const s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 ${i%2?560:600}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${x[0]}"/><stop offset="1" stop-color="${x[1]}"/></linearGradient></defs><rect width="400" height="600" fill="url(#g)"/><circle cx="${140+i*28}" cy="${220+(i%3)*50}" r="${90+i*9}" fill="rgba(255,255,255,.28)"/><text x="30" y="540" font-family="sans-serif" font-weight="700" font-size="58" fill="#fff">${t[i]}</text></svg>`;
return{src:'data:image/svg+xml,'+encodeURIComponent(s),title:t[i],cat:'',demo:true}})};

const DB={open(){return new Promise((res,rej)=>{const r=indexedDB.open('white-posters',1);r.onupgradeneeded=()=>r.result.createObjectStore('k');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})},
async get(){try{const d=await this.open();return await new Promise(r=>{const q=d.transaction('k').objectStore('k').get('p');q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)})}catch(e){return null}},
async set(v){try{const d=await this.open();d.transaction('k','readwrite').objectStore('k').put(v,'p')}catch(e){}}};
const save=()=>DB.set(P.filter(p=>!p.demo&&!p.pub));
const vis=()=>P.map((p,i)=>({...p,i})).filter(p=>cat==='Tous'||p.cat===cat);

function render(){
  const cats=['Tous',...new Set(P.map(p=>p.cat).filter(Boolean))];
  if(!cats.includes(cat))cat='Tous';
  const t=$('#tabs');
  t.style.display=cats.length>1?'inline-flex':'none';
  t.innerHTML='<span class="ind" id="ind"></span>'+cats.map(c=>`<button class="${c===cat?'on':''}" data-c="${esc(c)}">${esc(c==='Tous'?T('all'):c)}</button>`).join('');
  ind();
  const L=vis();
  $('#main').innerHTML=L.length?'<div class="grid">'+L.map(p=>`<div class="g" data-i="${p.i}"><img src="${p.src}" alt="${esc(p.title)}"><div class="cap"><b>${esc(p.title)}</b>${p.cat?`<small>${esc(p.cat)}</small>`:''}</div></div>`).join('')+'</div>':'<div class="empty">'+T('empty')+'</div>';
}
function ind(){const b=document.querySelector('.tabs button.on'),i=$('#ind');if(b&&i){i.style.left=b.offsetLeft+'px';i.style.width=b.offsetWidth+'px'}}
$('#tabs').onclick=e=>{const b=e.target.closest('button');if(b){cat=b.dataset.c;render()}};
$('#main').onclick=e=>{const g=e.target.closest('.g');if(g)openLb(+g.dataset.i)};

function openLb(i){cur=i;const p=P[i];if(!p)return;$('#lbimg').src=p.src;$('#et').value=p.title;$('#ec').value=p.cat||'';$('#et').disabled=$('#ec').disabled=!!p.pub;$('#del').style.display=p.pub?'none':'';$('#lb').classList.add('open')}
function step(d){const L=vis();if(!L.length)return;let k=L.findIndex(p=>p.i===cur);k=(k+d+L.length)%L.length;openLb(L[k].i)}
$('#prev').onclick=()=>step(-1);$('#next').onclick=()=>step(1);
$('#close').onclick=()=>$('#lb').classList.remove('open');
$('#lb').onclick=e=>{if(e.target.id==='lb')$('#close').click()};
document.onkeydown=e=>{if(!$('#lb').classList.contains('open')||e.target.tagName==='INPUT')return;if(e.key==='Escape')$('#close').click();if(e.key==='ArrowLeft')step(-1);if(e.key==='ArrowRight')step(1)};
['et','ec'].forEach(id=>$('#'+id).oninput=()=>{const p=P[cur];p.title=$('#et').value;p.cat=$('#ec').value.trim();p.demo=false;save();render()});
$('#del').onclick=()=>{P.splice(cur,1);save();$('#close').click();render()};

function shrink(f){return new Promise(res=>{const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const s=Math.min(1,1600/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*s;c.height=im.height*s;c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.88))};im.onerror=()=>res(null);im.src=r.result};r.onerror=()=>res(null);r.readAsDataURL(f)})}
async function addFiles(fs){
  const list=[...fs].filter(f=>f.type.startsWith('image/'));if(!list.length)return;
  pend=[];
  for(const f of list){const src=await shrink(f);if(src)pend.push({src,title:f.name.replace(/\.[^.]+$/,'').replace(/[_-]+/g,' '),cat:''})}
  if(!pend.length)return;
  $('#nlist').innerHTML=pend.map((p,k)=>`<div class="ni"><img src="${p.src}" alt=""><div><input class="in" data-k="${k}" data-f="title" value="${esc(p.title)}" placeholder="${T('name')}"><input class="in" data-k="${k}" data-f="cat" placeholder="${T('cat')}"></div></div>`).join('');
  $('#nm').classList.add('open');
  const f=$('#nlist input');f.focus();f.select();
}
$('#nlist').oninput=e=>{const i=e.target;if(i.dataset.k!=null)pend[+i.dataset.k][i.dataset.f]=i.value};
$('#ncancel').onclick=()=>{pend=[];$('#nm').classList.remove('open')};
$('#nok').onclick=()=>{
  if(P.every(p=>p.demo))P=[];
  pend.forEach((p,k)=>P.push({src:p.src,title:p.title.trim()||T('untitled'),cat:p.cat.trim()}));
  pend=[];cat='Tous';$('#nm').classList.remove('open');save();render();
};
$('#add').onclick=()=>$('#file').click();
$('#file').onchange=e=>{addFiles(e.target.files);e.target.value=''};
let dc=0;
addEventListener('dragenter',e=>{e.preventDefault();dc++;$('#drop').classList.add('on')});
addEventListener('dragleave',()=>{if(--dc<=0){dc=0;$('#drop').classList.remove('on')}});
addEventListener('dragover',e=>e.preventDefault());
addEventListener('drop',e=>{e.preventDefault();dc=0;$('#drop').classList.remove('on');addFiles(e.dataTransfer.files)});

const I18N={
fr:{lbl:'Portfolio — Posters',h1:'Des posters qui <em>restent en tête.</em>',foot:'Aperçu privé : les posters ajoutés sont enregistrés dans ce navigateur uniquement.',add:'+ Ajouter des posters',del:'Supprimer ce poster',nt:'Donne un nom à tes posters',np:'Choisis le nom qui s’affichera au survol. La catégorie est optionnelle et crée des onglets.',cancel:'Annuler',ok:'Ajouter à la galerie',drop:'Dépose tes posters ici',close:'Fermer ✕',name:'Nom du poster',cat:'Catégorie (optionnel)',all:'Tous',empty:'Aucun poster pour l’instant.<br>Clique sur « Ajouter des posters » ou dépose tes fichiers ici.',untitled:'Sans titre',other:'EN',th:{night:'Nuit',light:'Clair',ocean:'Océan',lime:'Citron'}},
en:{lbl:'Portfolio — Posters',h1:'Posters that <em>stay with you.</em>',foot:'Private preview: added posters are saved in this browser only.',add:'+ Add posters',del:'Delete this poster',nt:'Name your posters',np:'Pick the name shown on hover. Category is optional and creates tabs.',cancel:'Cancel',ok:'Add to gallery',drop:'Drop your posters here',close:'Close ✕',name:'Poster name',cat:'Category (optional)',all:'All',empty:'No posters yet.<br>Click “Add posters” or drop your files here.',untitled:'Untitled',other:'FR',th:{night:'Night',light:'Light',ocean:'Ocean',lime:'Lime'}}};
let LG='fr',TH='night';
const T=k=>I18N[LG][k];
const ls={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
function applyLang(){
  document.documentElement.lang=LG;
  $('.lbl').textContent=T('lbl');$('h1').innerHTML=T('h1');$('footer').textContent=T('foot');$('#add').textContent=T('add');$('#del').textContent=T('del');$('.box h2').textContent=T('nt');$('.box p').textContent=T('np');$('#ncancel').textContent=T('cancel');$('#nok').textContent=T('ok');$('#drop').textContent=T('drop');$('#close').textContent=T('close');$('#et').placeholder=T('name');$('#ec').placeholder=T('cat');$('#lang').textContent=T('other');
  document.querySelectorAll('.dot').forEach(b=>{const n=T('th')[b.dataset.t];b.title=n;b.setAttribute('aria-label',n)});
}
function applyTheme(){document.documentElement.dataset.theme=TH;document.querySelectorAll('.dot').forEach(b=>b.classList.toggle('on',b.dataset.t===TH))}
$('#themes').onclick=e=>{const b=e.target.closest('.dot');if(!b)return;TH=b.dataset.t;ls.set('w-theme',TH);applyTheme()};
$('#lang').onclick=()=>{LG=LG==='fr'?'en':'fr';ls.set('w-lang',LG);applyLang();render()};

(async()=>{
  LG=ls.get('w-lang')||((navigator.language||'fr').toLowerCase().startsWith('fr')?'fr':'en');
  if(!I18N[LG])LG='fr';
  TH=ls.get('w-theme')||(matchMedia('(prefers-color-scheme: light)').matches?'light':'night');
  if(!['night','light','ocean','lime'].includes(TH))TH='night';
  applyTheme();applyLang();
  const s=await DB.get();
  const pub=(window.POSTERS||[]).map(p=>({src:p.file,title:p.title,cat:p.cat||'',pub:true}));
  P=[...pub,...(s||[])];if(!P.length)P=demo();
  render();document.fonts&&document.fonts.ready.then(ind)
})();
addEventListener('resize',ind);
