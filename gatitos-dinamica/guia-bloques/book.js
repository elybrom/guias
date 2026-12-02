(function(){
'use strict';
var B=window.BLOQUES, $=function(s,r){return (r||document).querySelector(s)}, $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var LS={get:function(k,d){try{var v=localStorage.getItem('gbloq_'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set:function(k,v){try{localStorage.setItem('gbloq_'+k,JSON.stringify(v))}catch(e){}}};
var done=LS.get('done',{});
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function pad(n){return (n<10?'0':'')+n}
function stars(w){var n=w>=8?3:(w>=5?2:1);return '<span class="st">'+'★'.repeat(n)+'<span class="off">'+'★'.repeat(3-n)+'</span></span>'}
var BOT=['img/lirio.webp','img/rosa-sepia.webp','img/rosa-oxblood.webp'];
var ROMAN=['i','ii','iii'];
/* ---------- build page list ---------- */
var P=[]; // {kind, html, block, label}
function holes(){return '<div class="holes" aria-hidden="true">'+'<i></i>'.repeat(7)+'</div>'}
function tile(b,big){
  return '<span class="stk tile" style="--r:-2deg" aria-label="Bloque '+b.n+', peso '+b.w+' por ciento"><span class="t1"><span>'+pad(b.n)+'</span><span>'+b.w+'%</span></span><span class="sym">'+esc(b.sym)+'</span><span class="nm">'+esc(b.short)+'</span></span>';
}
function pbar(b){var h=Math.round(b.w/10*100);return '<span class="stk pbar" style="--r:3deg" aria-hidden="true"><span class="track"><span class="fill" style="height:'+h+'%"></span></span><span class="lbl">Peso '+b.w+'% del examen</span></span>'}
function mini(b,part){return '<span class="mini-tile">Bloque '+pad(b.n)+' · '+part+'<em>'+b.w+'%</em></span>'}
function cover(){
  return '<div class="inner"><div class="kick" style="color:#e8c98a">Instituto Bíblico Semilla de Mostaza</div>'+
  '<div class="foil t">Dinámica<br>de la Iglesia</div><div class="s">guía por bloques</div><div class="line"></div>'+
  '<div class="cgrid">'+
   '<span class="stk dark" style="--r:-2deg;font-size:15px;font-family:var(--serif);font-weight:600">Sigue tu plan,<br>no tu ánimo.</span>'+
   '<span class="stk tile" style="--r:3deg;justify-self:center"><span class="t1"><span>18</span><span>100%</span></span><span class="sym">Dg</span><span class="nm">Dinámica</span></span>'+
   '<img class="bot" src="'+BOT[0]+'" alt="" width="124" style="margin:0;transform:rotate(-6deg)">'+
   '<span class="stk cream" style="--r:-1.5deg;font-size:21px;line-height:1.05">Él no es parte<br>de la iglesia,<br><i>es el centro.</i></span>'+
   '<span class="stk ox" style="--r:2deg">18 bloques · ponderados</span>'+
   '<img class="bot" src="'+BOT[2]+'" alt="" width="96" style="margin:0;justify-self:center;transform:rotate(8deg)">'+
  '</div>'+
  '<button class="btn gold open" data-go="1">Abrir el libro →</button>'+
  '<p style="font-size:12.5px;color:#eacf98;margin:0">Toca el lado derecho de la hoja para avanzar y el izquierdo para regresar. También puedes deslizar.</p></div>';
}
function howto(){
  var rows=B.map(function(b){return '<div><span>'+pad(b.n)+' '+esc(b.short)+'</span><span class="b" style="width:'+(b.w*10)+'%"></span><span>'+b.w+'%</span></div>'}).join('');
  return holes()+'<div class="inner"><div class="kick">Antes de empezar</div><h1>Cómo se ponderó cada bloque</h1>'+
  '<p>Cada bloque trae su peso estimado (suman 100%). Es mi estimación a partir de tus apuntes, no un dato del maestro. Criterio:</p>'+
  '<ol class="ideas"><li><b>Tiempo de clase:</b> cuántas páginas de libreta le dedicaste.</li><li><b>Énfasis:</b> lo subrayado, en recuadro, en mayúsculas o con ★, y lo que se dijo que «va al examen».</li><li><b>Preguntabilidad:</b> listas, definiciones y contrastes que se prestan a pregunta.</li></ol>'+
  '<div class="chips"><span class="stars">'+stars(8)+'</span><span style="font-size:13px">8% o más</span><span class="stars">'+stars(5)+'</span><span style="font-size:13px">5–7%</span><span class="stars">'+stars(1)+'</span><span style="font-size:13px">4% o menos</span></div>'+
  '<div class="chart">'+rows+'</div>'+
  '<div class="kraft"><h3>Cada bloque tiene</h3><ul style="margin:0;padding-left:18px"><li>Hoja i: objetivo, ideas clave con tus frases, contrastes y reflexión.</li><li>Hoja ii: versículos a memorizar (★ imprescindible / opcional) con ▶ audio y memorizador, mini quiz y tarjetas.</li><li>Al final: plan con tu avance y examen mixto.</li></ul></div></div>';
}
function index(){
  return holes()+'<div class="inner"><div class="kick">Índice</div><h1>Contenido</h1>'+
  '<div class="row noprint"><button class="btn on" data-sort="curso">Orden del curso</button><button class="btn" data-sort="peso">Lo que más pesa primero</button></div>'+
  '<ul class="idx" id="idxlist"></ul>'+
  '<div class="row" style="margin-top:12px"><button class="btn" data-goname="plan">Plan de estudio</button><button class="btn" data-goname="examen">Examen final</button></div></div>';
}
function blockA(b){
  var ideas=b.ideas.map(function(x){return '<li>'+x+'</li>'}).join('');
  var defs=b.defs.map(function(x){return '<tr><td>'+esc(x[0])+'</td><td>'+esc(x[1])+'</td></tr>'}).join('');
  var refl=b.refl.map(function(x){return '<li>'+esc(x)+'</li>'}).join('');
  return holes()+'<div class="inner"><div class="phead"><div><div class="kick">Bloque '+pad(b.n)+' · i · '+esc(b.clase)+'</div><div class="tabtitle">'+esc(b.short)+'</div></div><span class="stars" title="importancia">'+stars(b.w)+'</span></div>'+
  '<h1>'+esc(b.title)+'</h1>'+
  '<div class="chips">'+tile(b)+pbar(b)+'<span class="why" style="flex:1 1 140px;margin:0"><b style="font-style:normal">Por qué pesa '+b.w+'%:</b> '+esc(b.why)+'</span></div>'+
  '<span class="stk obj" style="--r:-.6deg"><small>Objetivo</small>'+esc(b.obj)+'</span>'+
  '<h2><small>Tus frases, en tu orden</small>Ideas clave</h2><ol class="ideas">'+ideas+'</ol>'+
  (defs?'<h2><small>Para no confundir</small>Definiciones y contrastes</h2><table class="defs">'+defs+'</table>':'')+
  '<div class="kraft"><h3>Reflexión</h3><ul style="margin:0;padding-left:18px">'+refl+'</ul></div>'+
  '<img class="bot'+(b.n%2?' r':'')+'" src="'+BOT[b.n%3]+'" alt="" width="'+(110+(b.n%3)*14)+'" loading="lazy" style="transform:rotate('+((b.n%2)?6:-5)+'deg)">'+
  '<p class="why" style="text-align:center">Toca a la derecha: versículos y repaso →</p></div>';
}
function blockB(b){
  var vs=b.verses.map(function(v,j){
    return '<div class="vcard'+(v.star?' star':'')+'" data-b="'+b.n+'" data-v="'+j+'"><div class="vtop"><span class="vref">'+esc(v.ab)+'</span><span class="badge '+(v.star?'s':'o')+'">'+(v.star?'★ Imprescindible':'Opcional')+'</span></div>'+
    '<div class="vtext">'+esc(v.text)+'</div>'+
    '<div class="row"><button class="btn play" data-audio="'+v.audio+'">▶ Escuchar</button><button class="btn" data-mode="hide">Ocultar palabras</button><button class="btn" data-mode="first">Primeras letras</button><button class="btn" data-mode="type">Escríbelo</button><button class="btn" data-mode="read">Ver completo</button></div><div class="mz"></div></div>';
  }).join('');
  var qz=b.quiz.map(function(q,k){return '<div class="q" data-b="'+b.n+'" data-q="'+k+'"><p>'+(k+1)+'. '+esc(q.q)+'</p>'+q.o.map(function(o,m){return '<button class="opt" data-opt="'+m+'">'+esc(o)+'</button>'}).join('')+'<div class="fb"></div></div>'}).join('');
  var fronts=b.cards.map(function(c){return c[0]});var cards=b.cards.concat(b.verses.filter(function(v){return v.star&&fronts.indexOf(v.ab)<0}).map(function(v){return [v.ab,v.text]})).map(function(c){return '<button class="fc"><span class="in"><span class="f">'+esc(c[0])+'</span><span class="b">'+esc(c[1])+'</span></span></button>'}).join('');
  return holes()+'<div class="inner"><div class="phead"><div><div class="kick">Bloque '+pad(b.n)+' · ii · repaso</div><div class="tabtitle">'+esc(b.short)+'</div></div>'+mini(b,'peso')+'</div>'+
  '<h2 style="margin-top:6px"><small>'+b.verses.length+' versículo'+(b.verses.length>1?'s':'')+' · RVR1960</small>Versículos a memorizar</h2>'+vs+
  '<h2><small>'+b.quiz.length+' preguntas</small>Mini quiz</h2>'+qz+
  '<h2><small>Toca para voltear</small>Tarjetas</h2><div class="cards">'+cards+'</div>'+
  '<label class="done"><input type="checkbox" data-done="'+b.n+'"'+(done[b.n]?' checked':'')+'> Bloque '+pad(b.n)+' estudiado</label></div>';
}
function plan(){
  return holes()+'<div class="inner"><div class="kick">Al final del libro</div><h1>Plan de estudio</h1>'+
  '<p style="margin:0">Estudia primero lo que más pesa. Tu avance se guarda en este teléfono.</p>'+
  '<div class="prog2"><i id="planbar"></i></div><div class="why" id="plantxt"></div>'+
  '<div class="row noprint"><button class="btn on" data-filt="0">Todos</button><button class="btn" data-filt="8">Solo 8%+</button><button class="btn" data-filt="5">5% o más</button></div>'+
  '<ul class="plan" id="planlist" style="padding:0;margin:8px 0"></ul>'+
  '<div class="kraft"><h3>Ruta sugerida</h3><ul style="margin:0;padding-left:18px"><li>Día 1: los ★★★ (Imágenes, Cabeza, Unidad, Pastoral, Capacitados).</li><li>Día 2: los ★★ y todos los ★ imprescindibles en voz alta.</li><li>Día 3: los ★, examen final y repasar lo que falles.</li></ul></div></div>';
}
function exam(){
  return holes()+'<div class="inner"><div class="kick">Al final del libro</div><h1>Examen final mixto</h1>'+
  '<p style="margin:0 0 6px">Preguntas al azar de todos los bloques, más «¿qué cita es?». Los bloques que más pesan salen más.</p>'+
  '<div class="row noprint"><button class="btn gold" id="newexam">Nuevo examen (15)</button><button class="btn" id="gradeexam">Calificar</button></div>'+
  '<div id="exambox"></div><div id="examres" class="score"></div></div>';
}
function back(){
  return holes()+'<div class="inner"><div class="kick">Contraportada</div><h1>Para llevar</h1>'+
  '<span class="stk cream" style="--r:-1deg;font-size:20px;display:block;margin:10px 6px 18px;line-height:1.3">«La iglesia no debe preguntarse qué quiere hacer: tenemos que preguntarle a Cristo.»</span>'+
  '<span class="stk dark" style="--r:1.5deg;margin:4px 6px 18px">Alimentado → Capacitado → Madurez → Servicio</span>'+
  '<div class="backlinks noprint"><button class="btn gold" id="printbtn">Versión para imprimir</button> <button class="btn" data-go="2">Ir al índice</button></div>'+
  '<p class="backlinks"><a href="../">← Gatitos · Dinámica de la iglesia</a><br><a href="../guia-examen/">Guía de examen · 4 hojas</a></p>'+
  '<img class="bot" src="'+BOT[1]+'" alt="" width="170" loading="lazy" style="transform:rotate(-4deg)">'+
  '<p class="why" style="text-align:center">Ilustraciones botánicas: P.-J. Redouté, dominio público.</p></div>';
}
P.push({kind:'cover',html:cover(),label:'Portada',tab:'Inicio'});
P.push({kind:'how',html:howto(),label:'Cómo se ponderó'});
P.push({kind:'index',html:index(),label:'Índice',tab:'Índice'});
B.forEach(function(b){P.push({kind:'A',block:b,html:blockA(b),label:'Bloque '+pad(b.n)+' · i'});P.push({kind:'B',block:b,html:blockB(b),label:'Bloque '+pad(b.n)+' · ii'})});
P.push({kind:'plan',html:plan(),label:'Plan',tab:'Plan'});
P.push({kind:'exam',html:exam(),label:'Examen',tab:'Examen'});
P.push({kind:'back',html:back(),label:'Contraportada'});
var N=P.length, pagesEl=$('#pages');
P.forEach(function(p,i){
  var d=document.createElement('section');d.className='page'+(p.kind==='cover'?' cover':'');d.setAttribute('aria-label',p.label);d.dataset.i=i;
  d.innerHTML=p.html+'<div class="pfoot"><span class="hint">'+esc(p.block?('Bloque '+pad(p.block.n)+' · '+p.block.w+'%'):p.label)+'</span><span class="num">'+(i+1)+' / '+N+'</span><span class="hint">'+(i<N-1?'toca →':'fin')+'</span></div>';
  pagesEl.appendChild(d);p.el=d;
});
function pageOf(name){for(var i=0;i<N;i++)if(P[i].kind===name)return i;return 0}
function pageOfBlock(n){for(var i=0;i<N;i++)if(P[i].kind==='A'&&P[i].block.n===n)return i;return 0}
/* rings */
$('#rings').innerHTML='<i></i>'.repeat(7);
/* tabs */
var tabs=$('#tabs'), tabHtml='<button class="sp" data-go="2" aria-label="Índice">Índice</button>';
B.forEach(function(b){tabHtml+='<button data-tab="'+b.n+'" aria-label="Bloque '+b.n+': '+esc(b.short)+'">'+pad(b.n)+'</button>'});
tabHtml+='<button class="sp" data-goname="exam" aria-label="Examen">Examen</button>';
tabs.innerHTML=tabHtml;
/* ---------- navigation ---------- */
var cur=Math.min(Math.max(LS.get('page',0)|0,0),N-1), busy=false;
P[cur].el.classList.add('cur');
function ui(){
  $('#prog b').style.width=(cur/(N-1)*100)+'%';
  var bn=P[cur].block?P[cur].block.n:0;
  $$('#tabs button').forEach(function(t){
    var on=(t.dataset.tab&&+t.dataset.tab===bn)||(t.dataset.go==='2'&&cur<=2&&cur>0)||(t.dataset.goname==='exam'&&cur>=N-3);
    t.classList.toggle('on',!!on)});
  LS.set('page',cur);
  document.title=(cur? P[cur].label+' · ':'')+'Dinámica de la iglesia · Guía por bloques';
}
function stopAudio(){var a=$('#aud');if(!a.paused){a.pause()}$$('.btn.play.playing').forEach(function(x){x.classList.remove('playing');x.textContent='▶ Escuchar'})}
function go(to){
  to=Math.max(0,Math.min(N-1,to));
  if(to===cur||busy)return;
  busy=true;stopAudio();
  var a=P[cur].el,b=P[to].el,fwd=to>cur;
  function end(){
    a.classList.remove('cur','flipnext','under');b.classList.remove('under','flipprev');b.classList.add('cur');
    cur=to;busy=false;ui();
  }
  if(fwd){b.classList.add('under');a.classList.add('flipnext');}
  else{a.classList.add('under');a.classList.remove('cur');a.classList.add('cur');b.classList.add('flipprev');}
  var t=setTimeout(end,700);
  (fwd?a:b).addEventListener('animationend',function h(e){if(e.target!==(fwd?a:b))return;(fwd?a:b).removeEventListener('animationend',h);clearTimeout(t);end()});
}
window.gbGo=go; window.gbCur=function(){return cur};
var INTER='button,a,input,textarea,select,label,audio,video,summary,.vtext .blank,[data-noturn]';
var sx=0,sy=0,st=0,sOK=false,sScroll=0;
pagesEl.addEventListener('pointerdown',function(e){
  sOK=!e.target.closest(INTER)&&e.isPrimary;sx=e.clientX;sy=e.clientY;st=Date.now();
  var inn=e.target.closest('.inner');sScroll=inn?inn.scrollTop:0;
},{passive:true});
pagesEl.addEventListener('pointerup',function(e){
  if(!sOK)return;sOK=false;
  var dx=e.clientX-sx,dy=e.clientY-sy,dt=Date.now()-st,inn=e.target.closest('.inner');
  if(inn&&Math.abs(inn.scrollTop-sScroll)>4)return;
  var sel=window.getSelection&&String(window.getSelection());if(sel&&sel.length>1)return;
  if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4){go(dx<0?cur+1:cur-1);return}
  if(Math.abs(dx)<10&&Math.abs(dy)<10&&dt<600){
    var r=pagesEl.getBoundingClientRect();
    go((e.clientX-r.left)<r.width*0.3?cur-1:cur+1);
  }
});
pagesEl.addEventListener('pointercancel',function(){sOK=false});
document.addEventListener('keydown',function(e){
  if(e.target.closest&&e.target.closest('input,textarea,select'))return;
  if(e.key==='ArrowRight'||e.key==='PageDown'){e.preventDefault();go(cur+1)}
  else if(e.key==='ArrowLeft'||e.key==='PageUp'){e.preventDefault();go(cur-1)}
  else if(e.key==='Home'){go(0)}else if(e.key==='End'){go(N-1)}
});
/* ---------- index & plan ---------- */
var sortMode='curso';
function renderIndex(){
  var list=B.slice();if(sortMode==='peso')list.sort(function(a,b){return b.w-a.w||a.n-b.n});
  $('#idxlist').innerHTML=list.map(function(b){var pg=pageOfBlock(b.n)+1;return '<li class="'+(done[b.n]?'ok':'')+'"><button data-tab="'+b.n+'"><span class="n">'+pad(b.n)+'</span><span class="ti">'+esc(b.title)+'<small>'+esc(b.clase)+' · '+stars(b.w)+'</small></span><span class="bar" title="'+b.w+'%"><i style="width:'+(b.w*10)+'%"></i></span><span class="pg">'+pg+'</span></button></li>'}).join('');
}
var filt=0;
function renderPlan(){
  var list=B.slice().sort(function(a,b){return b.w-a.w||a.n-b.n}).filter(function(b){return b.w>=filt});
  $('#planlist').innerHTML=list.map(function(b){return '<li><label><input type="checkbox" data-done="'+b.n+'"'+(done[b.n]?' checked':'')+'><span><b>'+pad(b.n)+'</b> '+esc(b.short)+'</span><span class="w">'+b.w+'% '+stars(b.w)+'</span></label></li>'}).join('');
  var tot=0,got=0;B.forEach(function(b){tot+=b.w;if(done[b.n])got+=b.w});
  $('#planbar').style.width=got+'%';
  var nd=Object.keys(done).filter(function(k){return done[k]}).length;
  $('#plantxt').textContent=nd+' de '+B.length+' bloques · '+got+'% del peso del examen cubierto';
}
renderIndex();renderPlan();
/* ---------- memorizer ---------- */
function norm(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zñ0-9\s]/g,' ').replace(/\s+/g,' ').trim()}
function verseOf(card){return B[+card.dataset.b-1].verses[+card.dataset.v]}
var level={};
function setMode(card,mode){
  var v=verseOf(card),box=$('.vtext',card),mz=$('.mz',card),key=card.dataset.b+'-'+card.dataset.v;
  $$('[data-mode]',card).forEach(function(x){x.classList.toggle('on',x.dataset.mode===mode&&mode!=='read')});
  mz.innerHTML='';
  var words=v.text.split(/\s+/);
  if(mode==='hide'){
    level[key]=Math.min((level[key]||0)+1,4);var frac=[0,.3,.5,.7,1][level[key]];
    var idx=[];words.forEach(function(w,i){if(norm(w).length>=3)idx.push(i)});
    idx.sort(function(){return Math.random()-.5});var hide={};idx.slice(0,Math.ceil(idx.length*frac)).forEach(function(i){hide[i]=1});
    box.innerHTML=words.map(function(w,i){if(!hide[i])return esc(w);var m=w.match(/^([¿¡«(]*)(.*?)([.,;:!?»)]*)$/);return esc(m[1])+'<button class="blank" aria-label="palabra oculta">'+esc(m[2])+'</button>'+esc(m[3])}).join(' ');
    mz.innerHTML='<div class="res">Nivel '+level[key]+' de 4 · toca una línea para ver la palabra. Vuelve a tocar «Ocultar palabras» para subir de nivel.</div>';
  }else if(mode==='first'){
    level[key]=0;
    box.innerHTML=esc(words.map(function(w){return w.replace(/([A-Za-zÁÉÍÓÚÜÑáéíóúüñ])([A-Za-zÁÉÍÓÚÜÑáéíóúüñ]*)/g,function(_,a,b){return a+b.replace(/./g,'·')})}).join(' '));
    mz.innerHTML='<div class="res">Recítalo en voz alta con solo la primera letra de cada palabra.</div>';
  }else if(mode==='type'){
    level[key]=0;box.innerHTML='<i style="color:var(--ink2)">(oculto) Escríbelo de memoria:</i>';
    mz.innerHTML='<textarea aria-label="Escribe el versículo" placeholder="Escribe '+esc(v.ab)+' de memoria…"></textarea><div class="row"><button class="btn on" data-check="1">Revisar</button></div><div class="res"></div>';
  }else{level[key]=0;box.textContent=v.text}
}
function lcsMark(target,typed){
  var a=norm(target).split(' '),b=norm(typed).split(' ').filter(Boolean),n=a.length,m=b.length,L=[];
  for(var i=0;i<=n;i++){L.push(new Array(m+1).fill(0))}
  for(i=n-1;i>=0;i--)for(var j=m-1;j>=0;j--)L[i][j]=a[i]===b[j]?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1]);
  var ok={};i=0;j=0;while(i<n&&j<m){if(a[i]===b[j]){ok[i]=1;i++;j++}else if(L[i+1][j]>=L[i][j+1])i++;else j++}
  var orig=target.split(/\s+/),k=0,hits=0;
  var html=orig.map(function(w){var nw=norm(w);if(!nw)return esc(w);var r=ok[k]?esc(w):'<span class="miss">'+esc(w)+'</span>';if(ok[k])hits++;k++;return r}).join(' ');
  return {pct:Math.round(hits/Math.max(1,a.length)*100),html:html};
}
/* ---------- quiz & exam ---------- */
function answer(qel,m,q){
  if(qel.dataset.done)return;qel.dataset.done=1;
  $$('.opt',qel).forEach(function(o,i){if(i===q.a)o.classList.add('ok');else if(i===m)o.classList.add('no')});
  $('.fb',qel).textContent=(m===q.a?'✓ Correcto. ':'✗ Era: '+q.o[q.a]+'. ')+(q.why||'');
}
var EX=[];
function buildExam(){
  var pool=[];
  B.forEach(function(b){
    b.quiz.forEach(function(q){pool.push({q:q,w:b.w,b:b.n})});
    b.verses.forEach(function(v){
      var others=B.filter(function(x){return x!==b}).map(function(x){return x.verses[0].ab}).sort(function(){return Math.random()-.5}).slice(0,2);
      var opts=[v.ab].concat(others).sort(function(){return Math.random()-.5});
      var frag=v.text.split(' ').slice(0,12).join(' ')+'…';
      pool.push({q:{q:'¿Qué cita es? «'+frag+'»',o:opts,a:opts.indexOf(v.ab),why:'Bloque '+b.n+' · '+b.short},w:b.w*(v.star?1:.5),b:b.n});
    });
  });
  EX=[];var bag=pool.slice();
  while(EX.length<15&&bag.length){var tot=bag.reduce(function(s,x){return s+x.w},0),r=Math.random()*tot,k=0;for(;k<bag.length;k++){r-=bag[k].w;if(r<=0)break}EX.push(bag.splice(Math.min(k,bag.length-1),1)[0])}
  $('#exambox').innerHTML=EX.map(function(x,k){return '<div class="q ex" data-ex="'+k+'"><p>'+(k+1)+'. '+esc(x.q.q)+' <span style="font-weight:500;color:var(--cherry);font-size:11px">B'+pad(x.b)+'</span></p>'+x.q.o.map(function(o,m){return '<button class="opt" data-opt="'+m+'">'+esc(o)+'</button>'}).join('')+'<div class="fb"></div></div>'}).join('');
  $('#examres').textContent='';
}
buildExam();
/* ---------- audio ---------- */
var aud=$('#aud');
aud.addEventListener('ended',stopAudio);
/* ---------- delegated clicks ---------- */
document.addEventListener('click',function(e){
  var t=e.target.closest('button,input');if(!t)return;
  if(t.dataset.go!=null){go(+t.dataset.go);return}
  if(t.dataset.goname){go(pageOf(t.dataset.goname));return}
  if(t.dataset.tab){go(pageOfBlock(+t.dataset.tab));return}
  if(t.dataset.sort){sortMode=t.dataset.sort;$$('[data-sort]').forEach(function(x){x.classList.toggle('on',x===t)});renderIndex();return}
  if(t.dataset.filt!=null){filt=+t.dataset.filt;$$('[data-filt]').forEach(function(x){x.classList.toggle('on',x===t)});renderPlan();return}
  if(t.dataset.audio){
    if(t.classList.contains('playing')){stopAudio();return}
    stopAudio();aud.src=t.dataset.audio;var pr=aud.play();t.classList.add('playing');t.textContent='❚❚ Pausa';
    if(pr&&pr.catch)pr.catch(function(){t.classList.remove('playing');t.textContent='▶ Escuchar'});return}
  if(t.dataset.mode){setMode(t.closest('.vcard'),t.dataset.mode);return}
  if(t.dataset.check){var c=t.closest('.vcard'),r=lcsMark(verseOf(c).text,$('textarea',c).value);$('.res',c).innerHTML='<b>'+r.pct+'%</b> '+(r.pct>=90?'¡Lo tienes! ':r.pct>=60?'Casi. ':'Sigue practicando. ')+'En rojo lo que faltó:<br>'+r.html;$('.vtext',c).textContent=verseOf(c).text;return}
  if(t.classList.contains('blank')){t.classList.add('show');return}
  if(t.classList.contains('fc')){t.classList.toggle('flip');return}
  if(t.classList.contains('opt')){
    var qel=t.closest('.q'),m=+t.dataset.opt;
    if(qel.dataset.ex!=null)answer(qel,m,EX[+qel.dataset.ex].q);
    else{var b=B[+qel.dataset.b-1];answer(qel,m,b.quiz[+qel.dataset.q])}
    return}
  if(t.id==='newexam'){buildExam();return}
  if(t.id==='gradeexam'){var ok=0,ans=0;$$('.q.ex').forEach(function(q,k){if(q.dataset.done){ans++;if($('.opt.ok.no',q)==null&&$('.opt.no',q)==null)ok++}});$('#examres').textContent=ans?('Calificación: '+(Math.round(ok/EX.length*100)/10)+' / 10  ·  '+ok+' de '+EX.length):'Responde al menos una pregunta.';return}
  if(t.id==='printbtn'){window.print();return}
});
document.addEventListener('change',function(e){
  var t=e.target;if(t.dataset&&t.dataset.done){done[t.dataset.done]=t.checked;LS.set('done',done);
    $$('[data-done="'+t.dataset.done+'"]').forEach(function(x){x.checked=t.checked});renderIndex();renderPlan()}
});
ui();
})();
