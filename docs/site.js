'use strict';
const $ = selector => document.querySelector(selector);
const demos = [
  {
    id: 'showcase', category: 'Open Agent Skill',
    label: ['技能介绍','Skill tour'], name: ['HTML Showcase','HTML Showcase'],
    title: [['一份 HTML，','一场互动演示。'], ['One file.','A live presentation.']],
    description: ['用你熟悉的智能体，把提纲做成可点击、可回放的演示。一个文件，离线也能打开。','Use your preferred agent to turn an outline into an interactive talk. Present it offline in any modern browser.']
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
  localizePicker();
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
$('#install').onclick = () => { renderInstall(); $('#get').showModal(); };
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
}

// Keep local file previews usable. This registry is bundled with the gallery.
const agentSelect = $('#agent');
const shared = ['通用 Agent Skills', 'Shared Agent Skills'];
const manual = ['其他工具或纯对话助手', 'Other tools or chat-only assistants'];
function renderInstall() {
  const id = agentSelect.value;
  const generic = id === 'manual';
  $('#place').hidden = generic;
  $('#folder').textContent = generic ? '' : (skillTargets[id]?.[1] ?? '.agents/skills') + '/html-showcase/';
  $('#installGuide').textContent = generic
    ? translate('解压技能包。让助手阅读 SKILL.md 和编排指南。只支持文字的助手可以先给出提纲。','Extract the ZIP. Share SKILL.md and the authoring guide with your assistant. A chat-only tool can draft the outline.')
    : translate('解压后，将整个 html-showcase 文件夹放到项目中的以下位置。已有同名文件夹时请先备份。','Unzip and place the entire html-showcase folder at this project path. Back up an existing copy first.');
  $('#promptLead').textContent = generic
    ? translate('拿到 deck.json 后，在解压出的技能目录中运行 python3 scripts/build.py deck.json -o talk.html','Save deck.json in the extracted skill folder and run python3 scripts/build.py deck.json -o talk.html')
    : translate('在该项目中新开对话，试试这句话。','Start a new chat in the project and try this prompt.');
  $('#prompt').textContent = generic
    ? translate('请按 HTML Showcase 字段规范，输出五分钟月相课堂的完整 deck.json。用内置图标，不引用外部图片。','Follow the HTML Showcase field guide. Return complete deck.json for a five-minute Moon lesson using built-in icons and no external images.')
    : translate('用 HTML Showcase 做一份五分钟的月相互动课，加入动手实验，交付一个离线 HTML 文件。','Use HTML Showcase to create a five-minute lesson on Moon phases with a hands-on activity. Deliver a single offline HTML file.');
  $('.copyStatus').textContent = '';
}
function localizePicker() {
  const current = agentSelect.value || 'shared';
  agentSelect.replaceChildren(new Option(shared[en], 'shared'));
  for (const [id, [title]] of Object.entries(skillTargets)) {
    agentSelect.add(new Option(title,id));
  }
  agentSelect.add(new Option(manual[en], 'manual'));
  agentSelect.value = current;
  renderInstall();
}
agentSelect.addEventListener('change',renderInstall);
for (const button of document.querySelectorAll('[data-copy]')) {
  button.addEventListener('click',async () => {
    const source = document.getElementById(button.dataset.copy);
    try {
      await navigator.clipboard.writeText(source.textContent);
      $('.copyStatus').textContent = translate('已复制','Copied');
    } catch {
      const range = document.createRange();
      range.selectNodeContents(source);
      const selection = getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      $('.copyStatus').textContent = translate('已选中文字，请手动复制。','Text selected. Use your copy shortcut.');
    }
  });
}
localize();
show(active,false);
