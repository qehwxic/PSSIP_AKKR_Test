let mode='study',blockIdx=-1,order=null,state={};
const $=id=>document.getElementById(id);
const L=['1','2','3','4','5','6'];
const blk=$('blk');
blk.innerHTML='<option value="-1">Все блоки ('+DATA.reduce((a,b)=>a+b.qs.length,0)+')</option>'+DATA.map((b,i)=>'<option value="'+i+'">'+esc(b.title.replace(/^БЛОК\s*/,'').replace(/\s*\(\d+ вопрос\S*\)/,''))+' ('+b.qs.length+')</option>').join('');
function esc(s){return s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
function shuffleOpts(){DATA.forEach(b=>b.qs.forEach(q=>{if(!q.o0)q.o0=q.o.slice();const a=q.o0.map((t,i)=>({t,ok:i===0}));for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}q.o=a.map(x=>x.t);q.c=[a.findIndex(x=>x.ok)]}))}
function qs(){const r=[];DATA.forEach((b,i)=>{if(blockIdx<0||blockIdx===i)b.qs.forEach(q=>r.push({b:i,q}))});return r}
function render(){
  let items=qs();
  if(order)items=items.slice().sort((a,b)=>order[a.q.n+'_'+a.b]-order[b.q.n+'_'+b.b]);
  let h='',last=-1;
  items.forEach(({b,q})=>{
    if(b!==last){h+='<h2>'+esc(DATA[b].title)+'</h2>';last=b}
    const k=q.n+'_'+b,st=state[k]||{},c=q.c[0];
    const lock=(mode==='study'&&st.sel!=null)||st.rev||st.final;
    const show=mode==='study'?(st.sel!=null||st.rev):(st.final||st.rev);
    let cls='q';
    if(show&&st.sel!=null)cls+=st.sel===c?' done-ok':' done-bad';
    h+='<div class="'+cls+'" data-k="'+k+'"><p class="qt"><span>'+q.n+'.</span>'+esc(q.q)+'</p>';
    q.o.forEach((o,i)=>{
      let oc='o';
      if(show&&i===c)oc+=' ok';else if(show&&st.sel===i)oc+=' bad';else if(st.sel===i)oc+=' sel';
      h+='<button class="'+oc+'" data-k="'+k+'" data-i="'+i+'"'+(lock?' disabled':'')+'><i>'+(i+1)+')</i><span>'+esc(o)+'</span></button>';
    });
    h+='<div class="act"><button class="rv" data-k="'+k+'">Показать правильный ответ</button></div>';
    h+='<div class="ans'+(st.rev?' show':'')+'">Правильный ответ: '+(c+1)+') '+esc(q.o[c])+'</div></div>';
  });
  $('list').innerHTML=h;
  $('fin').classList.toggle('hide',mode!=='test'||items.every(x=>(state[x.q.n+'_'+x.b]||{}).final));
  stats(items);
}
function stats(items){
  let a=0,ok=0,total=items.length;
  items.forEach(({b,q})=>{const s=state[q.n+'_'+b]||{};if(s.sel!=null&&(mode==='study'||s.final)){a++;if(s.sel===q.c[0])ok++}});
  let answered=items.filter(({b,q})=>(state[q.n+'_'+b]||{}).sel!=null).length;
  $('cnt').textContent='Отвечено: '+answered+' из '+total;
  $('sc').textContent=(mode==='study'?'Верно: ':'Результат: ')+ok+' / '+a;
}
$('list').addEventListener('click',e=>{
  const o=e.target.closest('.o'),r=e.target.closest('.rv');
  if(o){const k=o.dataset.k;state[k]=Object.assign(state[k]||{},{sel:+o.dataset.i});render()}
  else if(r){const k=r.dataset.k;state[k]=Object.assign(state[k]||{},{rev:true});render()}
});
function setMode(m){mode=m;$('mStudy').classList.toggle('on',m==='study');$('mTest').classList.toggle('on',m==='test');$('res').classList.add('hide');state={};shuffleOpts();render();window.scrollTo(0,0)}
$('mStudy').onclick=()=>setMode('study');$('mTest').onclick=()=>setMode('test');
blk.onchange=()=>{blockIdx=+blk.value;$('res').classList.add('hide');render();window.scrollTo(0,0)};
$('shuf').onclick=()=>{order={};DATA.forEach((b,i)=>b.qs.forEach(q=>order[q.n+'_'+i]=Math.random()));render()};
$('reset').onclick=()=>{order=null;$('res').classList.add('hide');state={};shuffleOpts();render();window.scrollTo(0,0)};
$('finish').onclick=()=>{
  const items=qs();let ok=0;
  items.forEach(({b,q})=>{const k=q.n+'_'+b;state[k]=Object.assign(state[k]||{},{final:true});if(state[k].sel===q.c[0])ok++});
  const p=Math.round(ok/items.length*100);
  $('res').innerHTML='Правильных ответов: <b>'+ok+' из '+items.length+'</b> ('+p+'%)';
  $('res').classList.remove('hide');render();window.scrollTo(0,0);
};
shuffleOpts();render();
