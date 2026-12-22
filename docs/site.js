'use strict';
const $ = selector => document.querySelector(selector);
const demos = [
  {
    id: 'showcase', category: 'OPEN SOURCE CODEX SKILL',
    label: ['技能介绍','Skill tour'], name: ['HTML Showcase','HTML Showcase'],
    title: [['一份 HTML，','一场互动演示。'], ['One file.','A live presentation.']],
    description: ['把提纲变成可以翻页、探索、回放的演示。只需一个文件，离线也能在浏览器里打开。','Turn an outline into a presentation you can click through, explore and replay. Open it offline in any modern browser.']
  },{
    id: 'signal', category: 'AI RESEARCH   /   SIGNAL LAB',
    label: ['AI 研究','AI research'], name: ['模型怎么选','Signal Lab'],
    title: [['准确率一样，','怎么选模型？'], ['Same score.','Which model?']],
    description: ['两个模型的准确率都是 90%。换一组成本假设，看看你的选择会不会变。数据为教学模拟。','Both models score 90%. Change the cost of a mistake and see when the better choice flips. Simulated data.']
  },{
    id: 'side-b', category: 'PRODUCT CONCEPT   /   SIDE B',
    label: ['产品发布','Product launch'], name: ['Side B 练习器','Side B'],
    title: [['再听一遍，','只听那两小节。'], ['Play it again.','Just those two bars.']],
    description: ['跟着吉他手和鼓手，看看他们如何练好同一段副歌。虚构音乐应用的交互演示，不含音频。','See how a guitarist and a drummer practise the same passage. A silent walkthrough of a fictional music app.']
  },{
    id: 'moon', category: 'SCIENCE CLASS   /   MOON LAB',
    label: ['科学课堂','Science lesson'], name: ['月球观察室','Moon Lab'],
    title: [['夜空中的月亮，','为何会变形？'], ['Why does the','Moon change?']],
    description: ['从一弯月牙看到一轮满月。点开月相图，再用一盏灯和一颗球，亲手做个小实验。','Look closely at three phases of the Moon. Then use a lamp and a ball to try the experiment yourself.']
  }
];
let en = Number(new URLSearchParams(location.search).get('lang') === 'en');
let active = Math.max(0, demos.findIndex(d => d.id === location.hash.slice(1)));
const translate = (zh, english) => en ? english : zh;
const path = () => 'decks/' + demos[active].id + translate('-zh.html','-en.html');
const label = (el, text) => {
  el.setAttribute('aria-label', text);
  el.title = text;
};
const choices = demos.map((demo,i) => {
  const button = document.createElement('button');
  const image = new Image();
  image.src = 'art/' + demo.id + '.webp';
  image.alt = '';
  button.append(image,document.createElement('span'),document.createElement('b'));
  button.className = 'choice';
  button.onclick = () => show(i);
  $('#rail').append(button);
  return button;
});
function show(index, update = true) {
  active = (index + demos.length) % demos.length;
  const d = demos[active];
  $('#number').textContent = '0' + (active+1);
  $('#line1').textContent = d.title[en][0];
  $('#line2').textContent = d.title[en][1];
  $('#description').textContent = d.description[en];
  $('#category').textContent = d.category;
  $('#art').src = 'art/' + d.id + '.webp';
  $('#save').href = $('#open').href = path();
  $('#viewerTitle').textContent = $('iframe').title = d.name[en];
  choices.forEach((button,i) => {
    button.setAttribute('aria-pressed',String(i===active));
    button.querySelector('span').textContent = demos[i].label[en];
    button.querySelector('b').textContent = demos[i].name[en];
  });
  if (update) {
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      for(const s of ['.art','.copy']) $(s).animate([{opacity:.15,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:360,easing:'ease-out'});
    }
    const url = new URL(location.href);
    url.hash = d.id;
    url.searchParams.set('lang', translate('zh','en'));
    // Local files cannot replace their query in some browsers.
    try { history.replaceState(null,'',url); } catch { location.hash = d.id; }
  }
}
function localize() {
  document.documentElement.lang = translate('zh-CN','en');
  document.title = 'HTML Showcase · ' + translate('单文件交互演示','Interactive presentations');
  document.querySelectorAll('[data-en]').forEach(el => {
    el.dataset.zh ??= el.textContent;
    el.textContent = translate(el.dataset.zh,el.dataset.en);
  });
  $('#language span').textContent = translate('EN','中文');
  label($('#language'),translate('Switch to English','切换为中文'));
  label($('#next'),translate('下一个案例','Next demo'));
  label($('#prev'),translate('上一个案例','Previous demo'));
  document.querySelectorAll('[data-close]').forEach(b=>label(b,translate('关闭','Close')));
  for(const s of ['#watch','#install','#open','#trailer a']) label($(s),$(s+' span').textContent);
}
$('#language').onclick = () => { en=1-en; localize(); show(active); };
$('#prev').onclick = () => show(active-1);
$('#next').onclick = () => show(active+1);
$('.brand').onclick = event => {event.preventDefault();show(0);};
window.addEventListener('hashchange',()=>show(Math.max(0,demos.findIndex(d=>d.id===location.hash.slice(1))),false));
document.addEventListener('keydown',event => {
  if ($('dialog[open]') || event.altKey || event.metaKey || event.ctrlKey) return;
  if (['ArrowLeft','ArrowRight'].includes(event.key)) {
    event.preventDefault();
    show(active+(event.key==='ArrowLeft'?-1:1));
    if (event.target.closest('.choice')) choices[active].focus();
  }
});
$('#try').onclick = () => {
  const frame = $('iframe');
  frame.onload = () => { if ($('#viewer').open) frame.focus(); };
  frame.src = path();
  $('#viewer').showModal();
};
$('#viewer').onclose = () => { $('iframe').removeAttribute('src'); };
$('#watch').onclick = () => {
  $('#trailer').showModal();
  $('video').play().catch(() => { /* Native controls remain available. */ });
};
$('#trailer').onclose = () => { $('video').pause(); $('video').currentTime = 0; };
$('#install').onclick = () => $('#get').showModal();
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{
  if(e.target!==d)return;
  const r=d.getBoundingClientRect();
  if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) d.close();
}));
if (location.protocol === 'file:') {
  // Chrome may ignore the download attribute on local HTML and media files.
  for (const selector of ['#save', '#trailer a']) {
    const link = $(selector);
    link.removeAttribute('download');
    link.target = '_blank';
    link.rel = 'noopener';
    link.querySelector('use').setAttribute('href','#ext');
    const text = link.querySelector('span');
    text.textContent = selector === '#save' ? '单独打开' : '打开 MP4';
    text.dataset.en = selector === '#save' ? 'Open file' : 'Open MP4';
  }
  $('#get p').textContent='演示文件已在 decks 文件夹内，可以单独打开。想用自己的材料制作演示，可以安装技能。';
  $('#get p').dataset.en='Open a file from the decks folder to present it. To make your own decks, install the skill.';
}
localize();
show(active,false);
