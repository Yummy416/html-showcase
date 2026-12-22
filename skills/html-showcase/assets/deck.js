(() => {
  'use strict';
  const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
  const {config:c,pages,media}=JSON.parse($('#model').textContent);
  const tr=(cn,en)=>c.lang==='en'?en:cn;
  const esc=x=>String(x??'').replace(/[&<>"']/g,b=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[b]));
  const svg=(name,cls='ic')=>'<svg aria-hidden="true" class="'+cls+'"><use href="#'+esc(name)+'"></use></svg>';
  const ic=name=>svg('ic'+name);
  const num=n=>String(n).padStart(2,'0');
  const para=x=>x?'<p class="copy">'+esc(x)+'</p>':'';
  const showSource=o=>{
    const s=o.source;
    if(!s)return '';
    return s.url?'<a class="cite" href="'+esc(s.url)+'" rel="noopener noreferrer" target="_blank">'+esc(s.label)+ic('ArrowUpRight')+'</a>':'<span class="cite">'+esc(s.label)+'</span>';
  };
  const facts=o=>o.rows?'<div class="facts">'+o.rows.map(([l,t])=>'<div><h4>'+esc(l)+'</h4>'+para(String(t))+'</div>').join('')+'</div>':'';
  const part=p=>p.parts>1?p.part+' / '+p.parts:'';
  const nav=p=>p.nav||p.title;
  const label=p=>p.title+(part(p)?' · '+part(p):'');
  const btn=(id,content,title)=>{
    const b=$(id);
    b.innerHTML=content;b.title=title;b.setAttribute('aria-label',title);
  };
  const stage=$('#stage'),top=$('.top'),toc=$('#toc'),panel=$('#panel');
  stage.tabIndex=-1;
  const home=c.cover!==false;
  if(home){
    pages.unshift({kind:'home',id:'home',nav:c.homeLabel||tr('首页','Home'),title:c.title,note:c.coverNote});
    const hero=document.createElement('img');
    hero.className='art '+(c.heroFit||'wide');hero.src=media[c.hero||'@default'];hero.alt=c.heroAlt||'';
    $('.scene').append(hero);
    if(hero.alt)$('.scene').removeAttribute('aria-hidden');
  }
  const total=pages.length,selected=new Map();
  let active=0,timer=0;
  const current=()=>pages[active], pick=()=>selected.get(active)||0;
  const which=()=>current().items[pick()];
  function cover(){
    const width=Math.max(...c.title.split('\n').map(s=>Array.from(s).reduce((t,l)=>t+(l.charCodeAt(0)>255?1:.55),0)));
    const cls=width>18?'long':width>10?'medium':'';
    let calls=total>1?'<button class="btn primary" data-go="1">'+ic('Play')+esc(c.primary||tr('开始讲解','Begin'))+'</button>':'';
    if(c.jump)calls+='<button class="btn ghost" data-go="'+pages.findIndex(p=>p.id===c.jump.target)+'">'+ic(c.jump.icon||'Compass')+esc(c.jump.label)+'</button>';
    return '<section class="section home"><div class="intro">'+
      (c.kicker?'<div class="pre"><span></span>'+esc(c.kicker)+'</div>':'')+
      '<h1 class="'+cls+'">'+esc(c.title)+'</h1>'+
      (c.summary?'<p class="slogan">'+esc(c.summary)+'</p>':'')+
      (calls?'<div class="heroBtns">'+calls+'</div>':'')+'</div></section>';
  }
  function visual(x,large=false){
    if(x.image)return '<img class="'+(large?'bigImage':'')+'" alt="'+esc(x.alt)+'" src="'+media[x.image]+'">';
    if(x.art)return svg('art-'+x.art,'illustration');
    return ic(x.icon||'CircleDot');
  }
  function picture(x,large=false){
    if(!x.diagram&&!x.image&&!x.art)return '';
    const content=x.diagram?'<div class="diagram">'+x.diagram.map(n=>'<div class="station">'+visual(n)+'<b>'+esc(n.label)+'</b>'+(large?para(n.text):'')+'</div>').join(ic('MoveRight'))+'</div>':visual(x,large);
    if(large)return content;
    const title=tr('放大查看','Enlarge')+' · '+(x.alt||x.label||x.title);
    return '<button class="figure" data-zoom aria-label="'+esc(title)+'" title="'+esc(title)+'">'+content+'<span class="zoom">'+ic('Maximize')+'</span></button>';
  }
  function points(p){
    const list=p.items.length?'<div class="list">'+p.items.map((x,i)=>
      '<div class="line">'+(x.icon?ic(x.icon):'<span class="num">'+num(i+p.offset+1)+'</span>')+
      '<div><strong>'+esc(x.label)+'</strong>'+para(x.text)+showSource(x)+'</div></div>').join('')+'</div>':'';
    if(!p.image&&!p.focus)return list;
    return '<div class="'+(list?'side':'solo')+'">'+list+'<div>'+(p.image?picture(p):'<div class="focus">'+esc(p.focus)+'</div>')+
      (p.caption?'<div class="caption">'+esc(p.caption)+'</div>':'')+'</div></div>';
  }
  function choice(inner,i){
    return '<button data-pick="'+i+'" aria-pressed="'+(pick()===i)+'">'+inner+'</button>';
  }
  function flow(p){
    const x=which();
    const steps=p.items.map((n,i)=>choice('<span class="node">'+ic(n.icon||'CircleDot')+'</span><span class="stepName">'+esc(n.label)+'</span>',i)).join('');
    return '<div class="route'+(p.items.length===1?' single':'')+'">'+steps+'</div><div class="explain">'+
      '<span class="stepNum">'+num(p.offset+pick()+1)+'</span><div aria-live="polite"><h3>'+esc(x.title||x.label)+'</h3>'+para(x.text)+
      (x.detail?'<div class="proof">'+ic('Lightbulb')+esc(x.detail)+'</div>':'')+showSource(x)+'</div>'+
      (p.items.length>1?'<button class="compact ghost" data-pick="'+((pick()+1)%p.items.length)+'">'+
      (pick()+1<p.items.length?tr('下一步','Next step')+ic('StepForward'):tr('重看','Restart')+ic('RotateCcw'))+'</button>':'')+'</div>';
  }
  function browse(p){
    const x=which(),who=p.kind==='people';
    const options=p.items.map((a,i)=>{
      const person='<span class="hexRole">'+ic(a.icon||'UserRound')+'</span><span class="person"><b>'+esc(a.label)+'</b>'+(a.tag?'<small>'+esc(a.tag)+'</small>':'')+'</span>';
      const topic=(a.icon?ic(a.icon):'<span class="tag">'+esc(a.tag||num(p.offset+i+1))+'</span>')+'<span class="entryName">'+esc(a.label)+'</span>';
      return choice((who?person:topic)+ic('ChevronRight'),i);
    }).join('');
    const meta=x.meta||(who?x.label+(x.tag?' · '+x.tag:''):x.title?x.label:'');
    return '<div class="'+(who?'teamGrid':'explorer')+'"><div '+(who?'id="teamNav"':'class="refNav"')+'>'+options+'</div>'+
      '<article class="'+(who?'roleDetail':'spotlight detail')+'" aria-live="polite">'+
      (meta?'<div class="pub">'+ic(x.icon||(who?'UserRound':'BookOpen'))+esc(meta)+'</div>':'')+
      (x.title||!who?'<h3>'+esc(x.title||x.label)+'</h3>':'')+para(x.text)+picture(x)+facts(x)+showSource(x)+'</article></div>';
  }
  function scenes(p){
    const x=which();
    return '<div class="expTop"><div class="switch">'+p.items.map((a,i)=>choice((a.icon?ic(a.icon):'')+esc(a.label),i)).join('')+'</div>'+
      (p.notice?'<span class="sim">'+ic('CircleHelp')+esc(p.notice)+'</span>':'')+'</div>'+
      '<div class="expCols"><article class="log"><div class="docHead">'+ic(x.icon||'FileText')+esc(p.input||tr('情景','Scenario'))+'</div>'+
      '<h3>'+esc(x.title||x.label)+'</h3>'+para(x.text)+showSource(x)+'</article>'+
      '<article class="evidence"><div class="evidHead"><h3>'+esc(p.output||tr('过程','Sequence'))+'</h3>'+
      '<button class="textBtn" data-play>'+ic('CirclePlay')+tr('回放','Replay')+'</button></div>'+
      '<div id="track">'+x.rows.map(([a,b])=>'<div class="lineItem">'+ic('CircleCheck')+'<b>'+esc(a)+'</b><span>'+esc(b)+'</span></div>').join('')+
      '</div><div id="verdict" aria-live="polite">'+esc(x.result)+'</div></article></div>';
  }
  function replay(){
    clearInterval(timer);
    const rows=all('.lineItem,#verdict');
    const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
    let n=0;
    function step(){
      rows.forEach((r,i)=>{r.classList.toggle('pending',i>n);r.classList.toggle('active',i===n)});
      if(++n>=rows.length)clearInterval(timer);
    }
    timer=setInterval(step,reduced?420:850);step();
  }
  function metrics(p){
    return '<div class="metrics'+(p.items.length===1?' one':'')+'">'+p.items.map(x=>
      '<div class="metric"><div class="mTop"><span>'+(x.icon?ic(x.icon):'')+esc(x.label)+'</span><b>'+esc(x.value)+'<small>'+esc(p.unit)+'</small></b></div>'+
      '<div class="bar" aria-hidden="true"><div style="width:'+(p.ceiling?x.value/p.ceiling*100:0)+'%"></div></div>'+para(x.text)+showSource(x)+'</div>').join('')+'</div>';
  }
  function table(p){
    return '<div class="sheet" tabindex="0" role="region" aria-label="'+esc(p.title)+'"><table><thead><tr>'+
      p.columns.map(s=>'<th scope="col">'+esc(s)+'</th>').join('')+'</tr></thead><tbody>'+
      p.items.map(row=>'<tr>'+row.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
  }
  const draw={points,flow,explore:browse,scenes,people:browse,metrics,table};
  function body(p){
    return '<section class="section sub"><div class="head"><h2>'+esc(p.title)+(part(p)?'<small>'+part(p)+'</small>':'')+
      '</h2>'+para(p.lead)+'</div>'+draw[p.kind](p)+
      (p.source||p.takeaway?'<div class="endline"><span>'+esc(p.takeaway)+'</span>'+showSource(p)+'</div>':'')+'</section>';
  }
  const notes=pages.some(p=>p.note)?tr('讲解提纲','Outline'):tr('目录','Contents');
  function dialog(title,content,wide=false){
    panel.classList.toggle('wide',wide);
    panel.innerHTML='<div class="dlgHead"><h2 id="dialogTitle">'+esc(title)+'</h2><button class="iconbtn" data-close aria-label="'+tr('关闭','Close')+'">'+ic('X')+'</button></div>'+content;
    panel.showModal();panel.scrollTop=0;
  }
  function outline(){
    dialog(notes,'<div id="noteItems">'+pages.map((p,i)=>'<button data-go="'+i+'"'+(i===active?' aria-current="page"':'')+'><span>'+num(i+1)+'</span><div><b>'+esc(label(p))+'</b>'+para(p.note)+'</div></button>').join('')+'</div>'+
    '<div class="keylist"><span><kbd>←</kbd><kbd>→</kbd>'+tr('翻页','Navigate')+'</span><span><kbd>N</kbd>'+notes+'</span><span><kbd>F</kbd>'+tr('全屏','Fullscreen')+'</span><span><kbd>Esc</kbd>'+tr('退出','Exit')+'</span></div>');
  }
  function zoom(){
    const x=current().kind==='points'?current():which();
    dialog(x.title||x.label||x.alt,picture(x,true)+para(x.caption||x.alt||x.text)+showSource(x),true);
  }
  const isFocus=()=>document.body.classList.contains('focusMode');
  function fullLabel(){
    const on=document.fullscreenElement||isFocus();
    const t=isFocus()?tr('退出专注','Exit focus'):on?tr('退出全屏','Exit fullscreen'):tr('全屏','Fullscreen');
    btn('#full',ic(on?'Minimize':'Maximize')+'<span>'+t+'</span>',t);
    size();
  }
  async function fullscreen(){
    if(isFocus())document.body.classList.remove('focusMode');
    else if(document.fullscreenElement)await document.exitFullscreen();
    else try{await document.documentElement.requestFullscreen()}catch{document.body.classList.add('focusMode')}
    fullLabel();
  }
  function menu(open=false){
    top.classList.toggle('open',open);
    $('#hamb').setAttribute('aria-expanded',String(open));
    btn('#hamb',ic(open?'X':'Menu'),open?tr('关闭导航','Close menu'):tr('展开导航','Open menu'));
  }
  function size(){
    const was=top.classList.contains('open');
    top.classList.remove('short','open');
    const wide=$('#brand').offsetWidth+toc.scrollWidth+$('.right-tools').offsetWidth+60+top.offsetWidth*.04;
    const short=total>1&&(wide>top.offsetWidth||window.innerWidth<=760);
    top.classList.toggle('short',short);
    menu(short&&was);
  }
  const position=()=>Math.max(0,pages.findIndex(p=>p.id===location.hash.slice(1)));
  function go(i,save=true){
    if(panel.open)panel.close();
    clearInterval(timer);menu();
    active=Math.min(total-1,Math.max(0,i));
    const p=current();
    if(save&&location.hash!=='#'+p.id)location.hash=p.id;
    document.body.classList.toggle('cover',p.kind==='home');
    stage.innerHTML=p.kind==='home'?cover():body(p);
    $('#now').textContent=num(active+1);
    for(const b of all('#toc button,#progress button')){
      if(Number(b.dataset.go)===active)b.setAttribute('aria-current','page');
      else b.removeAttribute('aria-current');
    }
    if($('.meter div'))$('.meter div').style.width=(active+1)/total*100+'%';
    $('#prev').disabled=active===0;
    btn('#next',ic(active===total-1?'RotateCcw':'ArrowRight'),active===total-1?tr('返回开头','Restart'):tr('下一页','Next page'));
    $('#announce').textContent=(active+1)+' / '+total+' · '+label(p);
    if(save)stage.focus({preventScroll:true});
    window.scrollTo(0,0);
  }
  function select(i,b){
    clearInterval(timer);
    const next=b.classList.contains('compact');
    selected.set(active,i);
    stage.innerHTML=body(current());
    const target=next?$('.compact') : $('main [data-pick="'+i+'"]');
    if(target)target.focus({preventScroll:true});
  }
  const brand=c.brand||c.title;
  btn('#brand',(c.brandIcon?ic(c.brandIcon):svg('brandMark','mark'))+'<span>'+esc(brand)+'</span>',brand);
  toc.setAttribute('aria-label',tr('页面导航','Navigation'));
  toc.innerHTML=pages.map((p,i)=>'<button data-go="'+i+'" title="'+esc(label(p))+'"><span>'+num(i+1)+'</span>'+esc(nav(p))+(part(p)?' '+p.part:'')+'</button>').join('');
  toc.hidden=total===1;
  $('#total').textContent=num(total);
  $('#progress').innerHTML=total>10?'<div class="meter"><div></div></div>':pages.map((p,i)=>'<button data-go="'+i+'" aria-label="'+esc(label(p))+'" title="'+esc(label(p))+'"></button>').join('');
  $('#keyhint').innerHTML='<kbd>←</kbd><kbd>→</kbd>'+tr('切换页面','Navigate');
  btn('#outline',ic('NotebookText')+notes,notes+' (N)');
  btn('#prev',ic('ArrowLeft'),tr('上一页','Previous page'));
  if(total===1)for(const el of all('#progress,#prev,#next,.fsep,.keyhint'))el.hidden=true;
  if(total===1&&!pages[0].note)$('#outline').hidden=true;
  fullLabel();go(position(),false);
  addEventListener('resize',size);
  document.fonts.ready.then(size);
  document.addEventListener('fullscreenchange',fullLabel);
  addEventListener('hashchange',()=>{if(position()!==active)go(position(),false)});
  document.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!top.contains(e.target))menu();
    if(e.target===panel){
      const r=panel.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close();
    }
    if(!b)return;
    if(b.hasAttribute('data-go'))go(+b.dataset.go);
    else if(b.hasAttribute('data-pick'))select(+b.dataset.pick,b);
    else if(b.hasAttribute('data-zoom'))zoom();
    else if(b.hasAttribute('data-close'))panel.close();
    else if(b.hasAttribute('data-play'))replay();
    else if(b.id==='prev')go(active-1);
    else if(b.id==='next')go((active+1)%total);
    else if(b.id==='outline')outline();
    else if(b.id==='full')fullscreen();
    else if(b.id==='hamb')menu(!top.classList.contains('open'));
  });
  document.addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey||e.isComposing)return;
    if(e.target.closest('input,textarea,select,[contenteditable],[data-local-keys]'))return;
    if(panel.open){if(e.key.toLowerCase()==='n')panel.close();return}
    if(e.key==='Escape'){menu();document.body.classList.remove('focusMode');fullLabel();return}
    if(e.target.closest('.sheet')&&['ArrowLeft','ArrowRight'].includes(e.key))return;
    const action={ArrowLeft:()=>go(active-1),PageUp:()=>go(active-1),ArrowRight:()=>go(active+1),PageDown:()=>go(active+1),Home:()=>go(0),End:()=>go(total-1),n:outline,f:fullscreen};
    if(e.key===' '&&!e.target.closest('button,a,.sheet')){e.preventDefault();go(active+1);return}
    const key=e.key.length===1?e.key.toLowerCase():e.key;
    if(Object.hasOwn(action,key)){e.preventDefault();action[key]()}
  });
  let touch;
  stage.addEventListener('touchstart',e=>{
    touch=e.touches.length===1&&!e.target.closest('.sheet,button,a,input,textarea,select,[contenteditable],[data-local-keys]')?e.touches[0]:null;
  },{passive:true});
  stage.addEventListener('touchend',e=>{
    if(!touch||panel.open)return;
    const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;
    if(Math.abs(dx)>64&&Math.abs(dx)>Math.abs(dy)*1.8)go(active+(dx<0?1:-1));
    touch=null;
  },{passive:true});
})();
