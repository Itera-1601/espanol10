'use strict';
/* ===== 定数・状態 ===== */
const SC = window.SCENES;
const LS_KEY = 'espanol10_v1';
const TARGET_SEC = 5 * 60;

let S = defaultState();
let view = 'home', run = null;

function defaultState(){
  return {v:1, cur:0, next:null, nextDate:'', streak:{last:'', n:0}, done:{}, und:{},
    reps:2, loopMin:3, rate:0.9, voiceA:'', voiceB:''};
}
function today(off=0){const d=new Date();d.setDate(d.getDate()+off);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
function load(){try{const r=localStorage.getItem(LS_KEY);if(r)S=Object.assign(defaultState(),JSON.parse(r))}catch(e){}if(!S.done)S.done={};if(!S.und)S.und={}}
function save(){try{localStorage.setItem(LS_KEY,JSON.stringify(S))}catch(e){}}
function applyNext(){
  if(S.next!=null && S.nextDate && S.nextDate<today()){S.cur=Math.min(S.next,SC.length-1);S.next=null;S.nextDate='';save()}
}
function scene(){return SC[S.cur]}

/* ===== 音声（端末の読み上げ） ===== */
let voices = [], playTok = 0;
const PREF = ['es-MX','es-US','es-419','es-CO','es-AR','es-CL','es-ES'];
function loadVoices(){
  try{voices=speechSynthesis.getVoices().filter(v=>/^es/i.test(v.lang))}catch(e){voices=[]}
  voices.sort((a,b)=>rank(a)-rank(b));
}
function rank(v){const i=PREF.findIndex(p=>v.lang.replace('_','-').toLowerCase()===p.toLowerCase());return (i<0?50:i)*10+(v.localService?0:1)}
if('speechSynthesis' in window){
  loadVoices();
  speechSynthesis.onvoiceschanged=()=>{loadVoices();if(!run)render()};
  [400,1500].forEach(ms=>setTimeout(()=>{if(!voices.length){loadVoices();if(voices.length&&!run)render()}},ms));
}
function voiceFor(who){
  const byName=n=>voices.find(v=>v.name===n);
  const a=(S.voiceA&&byName(S.voiceA))||voices[0]||null;
  if(who!=='B')return a;
  return (S.voiceB&&byName(S.voiceB))||voices.find(v=>v!==a&&v.lang===(a&&a.lang))||voices.find(v=>v!==a)||a;
}
function cleanTTS(t){return t.replace(/\.\.\./g,', ').replace(/["“”]/g,'')}
function say(text,{who='A',slow=false}={}){
  return new Promise(res=>{
    if(!('speechSynthesis' in window))return res();
    const u=new SpeechSynthesisUtterance(cleanTTS(text));
    const v=voiceFor(who);
    if(v){u.voice=v;u.lang=v.lang}else u.lang='es-MX';
    u.rate=slow?Math.max(.5,S.rate-.3):S.rate;
    if(who==='B'&&v&&v===voiceFor('A'))u.pitch=1.25; // 声が1つしかないときは高さで区別
    let fin=false;const done=()=>{if(!fin){fin=true;res()}};
    u.onend=done;u.onerror=done;
    setTimeout(done,2500+text.length*(slow?260:170));
    speechSynthesis.speak(u);
  });
}
function stopAudio(){playTok++;try{speechSynthesis.cancel()}catch(e){}}
function sleep(ms){return new Promise(r=>setTimeout(r,ms))}
async function playOne(text,opt){stopAudio();const t=playTok;await sleep(30);if(t!==playTok)return;await say(text,opt)}
async function playLines(lines,{onLine}={}){
  stopAudio();const tok=playTok;await sleep(30);
  for(let i=0;i<lines.length;i++){
    if(tok!==playTok)return false;
    onLine&&onLine(i);
    await say(lines[i][1],{who:lines[i][0]});
    if(tok!==playTok)return false;
    await sleep(400);
  }
  onLine&&onLine(-1);
  return true;
}

/* ===== 学習の流れ =====
   STEP 1：1文ずつ、日本語つきで数回くり返し流す（口ずさみながら理解する）
   STEP 2：最後に通して流し、意味がわかったかを自己判定する */
function startRun(){
  stopAudio();
  run={step:'loop',t0:Date.now(),ls:Date.now(),pass:1,li:0,rep:0,playing:false,slow:false,showText:false,played:false,playingLine:-1,result:null};
  render();
  loopPlay();
}
async function loopPlay(){
  const st=run;if(!st)return;
  stopAudio();const tok=playTok;await sleep(30);
  if(tok!==playTok)return;
  st.playing=true;render();
  const L=scene().L;
  while(st.li<L.length){
    while(st.rep<S.reps){
      if(tok!==playTok||run!==st)return;
      render();
      const ln=L[st.li];
      await say(ln[1],{who:ln[0],slow:st.slow});
      if(tok!==playTok||run!==st)return;
      // 口ずさむための間（文の長さに合わせる）
      await sleep(900+ln[1].length*35);
      if(tok!==playTok||run!==st)return;
      st.rep++;
    }
    st.li++;st.rep=0;
    // 設定した時間（3分など）になるまで、最初の文からもう1周
    if(st.li>=L.length&&(Date.now()-st.ls)<S.loopMin*60000){st.pass++;st.li=0}
  }
  st.playing=false;st.step='check';st.li=L.length-1;render();
}
function pauseLoop(){stopAudio();if(run){run.playing=false;render()}}
function jump(d){
  if(!run)return;
  const L=scene().L;
  run.li=Math.max(0,Math.min(L.length-1,run.li+d));run.rep=0;
  loopPlay();
}
function finishRun(level){
  stopAudio();
  const t=today();
  S.und[S.cur]=level;
  S.done[t]=true;
  Object.keys(S.done).sort().slice(0,-60).forEach(d=>delete S.done[d]);
  if(S.streak.last!==t){S.streak.n=(S.streak.last===today(-1))?S.streak.n+1:1;S.streak.last=t}
  // 「わかった」「だいたい」なら明日は次の会話、「まだ」ならもう1日同じ会話
  S.next=level==='no'?S.cur:Math.min(S.cur+1,SC.length-1);S.nextDate=t;
  save();
  run.step='done';run.result=level;render();
}

/* タイマー（合計の目安 5分） */
setInterval(()=>{
  const el=document.getElementById('timer');if(!el||!run||run.step==='done')return;
  const sec=Math.floor((Date.now()-run.t0)/1000);
  el.textContent=fmt(sec)+' / '+fmt(TARGET_SEC);el.classList.toggle('over',sec>=TARGET_SEC);
},1000);
function fmt(s){return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}

/* ===== 描画 ===== */
const $app=()=>document.getElementById('app');
function render(){
  const app=$app();
  document.getElementById('nav').hidden=!!run;
  document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.v===view));
  if(run){app.innerHTML=run.step==='done'?renderDone():renderRunHead()+(run.step==='loop'?renderLoop():renderCheck());return}
  app.innerHTML=view==='list'?renderList():view==='settings'?renderSettings():renderHome();
}
function head(){return `<header><h1>Español <span>5</span>分</h1><div class="streak">🔥 ${S.streak.n}日連続</div></header>`}
function voiceWarn(){
  if(!('speechSynthesis' in window))return `<div class="warn">このブラウザは読み上げに対応していません。iPhoneのSafariで開いてください。</div>`;
  if(!voices.length)return `<div class="warn">スペイン語の音声が見つかりません。iPhoneの「設定 → アクセシビリティ → リーダーと読み上げ → 声 → スペイン語」から音声（例：Paulina／メキシコ）をダウンロードしてください。</div>`;
  return '';
}
function renderHome(){
  applyNext();
  const s=scene(), doneT=!!S.done[today()];
  const nextNote=S.next!=null?(S.next!==S.cur?`明日は Día ${S.next+1}「${esc(SC[S.next].t)}」に進みます。`:'明日もこの会話で聞き込みます。'):'';
  return head()+voiceWarn()+`
  <div class="panel">
    <div class="day">DÍA ${S.cur+1} / ${SC.length}</div>
    <div class="scene-t">${esc(s.t)}</div>
    <div class="scene-s">${esc(s.sc)}</div>
    <button class="btn primary" data-a="start">${doneT?'もう一度聞く':'今日の5分をはじめる'}</button>
    ${doneT?`<p class="muted" style="margin:10px 0 0">今日の分は完了！🎉 ${nextNote}</p>`:''}
    <div class="parts">
      <div class="part ${doneT?'ok':''}"><span class="ic">🔁</span><span><div class="nm">STEP 1　1文ずつ聞く</div><div class="ds">日本語つきで1文${S.reps}回ずつ。口ずさみながら何周も</div></span><span class="mn">約${S.loopMin}分</span></div>
      <div class="part ${doneT?'ok':''}"><span class="ic">🎧</span><span><div class="nm">STEP 2　通して聞く</div><div class="ds">最後に全部流して、意味がわかるか確認</div></span><span class="mn">1分</span></div>
    </div>
  </div>
  <div class="panel"><div class="stats">
    <div><b>${S.cur+1}/${SC.length}</b>会話</div>
    <div><b>${Object.values(S.und).filter(v=>v!=='no').length}</b>わかった会話</div>
    <div><b>${S.streak.n}</b>連続日数</div>
  </div></div>`;
}
function renderRunHead(){
  const L=scene().L;
  const pct=run.step==='loop'?Math.min(100,Math.round((Date.now()-run.ls)/(S.loopMin*600))):100;
  return `<div class="topbar"><button class="x" data-a="quit" aria-label="やめる">×</button>
    <div class="progress" style="flex:1"><i style="width:${pct}%"></i></div>
    <div class="timer" id="timer">${fmt(Math.floor((Date.now()-run.t0)/1000))} / ${fmt(TARGET_SEC)}</div></div>`;
}
function renderLoop(){
  const L=scene().L, ln=L[run.li];
  const dots=Array.from({length:S.reps},(_,i)=>`<i class="${i<run.rep?'pd':i===run.rep&&run.playing?'pn':''}"></i>`).join('');
  return `<div class="card">
    <span class="step">STEP 1 / 2　1文ずつ聞く（${run.pass}周目・${run.li+1}/${L.length}）</span>
    <div class="who" style="margin-top:16px">話し手 ${ln[0]}</div>
    <div class="es">${esc(ln[1])}</div>
    <div class="ja" style="font-size:17px">${esc(ln[2])}</div>
    <div class="dots" style="margin:18px 0 4px;max-width:160px">${dots}</div>
    <div class="cnt">1文${S.reps}回ずつ・約${S.loopMin}分くり返します</div>
    <p class="hint">聞きながら、小さく口ずさんでみよう。意味は日本語で確認すればOK。</p>
    <div class="spacer"></div>
    <div class="row">
      <button class="chip" data-a="prev" ${run.li===0?'disabled':''}>⏮ 前の文</button>
      <button class="chip ${run.playing?'on':''}" data-a="toggle">${run.playing?'⏸ 一時停止':'▶ 再生'}</button>
      <button class="chip" data-a="nextLine">次の文 ⏭</button>
    </div>
    <div class="row"><button class="chip ${run.slow?'on':''}" data-a="slow">🐢 ゆっくり</button>
      <button class="chip" data-a="toCheck">STEP 2へ進む →</button></div>
  </div>`;
}
function renderCheck(){
  const L=scene().L;
  return `<div class="card">
    <span class="step">STEP 2 / 2　通して聞く</span>
    <p class="hint">文字を見ずに最後まで聞いて、意味がわかるか確かめよう。</p>
    <button class="bigplay ${run.playingLine>=0?'on':''}" data-a="playAll">${run.playingLine>=0?'■':'▶'}</button>
    ${run.showText?`<div class="lines">${L.map((l,i)=>`<div class="ln ${run.playingLine===i?'play':''}"><span class="w">${l[0]}</span><span class="e">${esc(l[1])}</span><div class="j">${esc(l[2])}</div></div>`).join('')}</div>`:''}
    <div class="row"><button class="chip ${run.showText?'on':''}" data-a="text">${run.showText?'字幕を隠す':'字幕を見る'}</button>
      <button class="chip" data-a="again">🔁 STEP 1をもう1周</button></div>
    <div class="spacer"></div>
    ${run.played?`<p class="hint center" style="margin-bottom:8px">意味はわかった？</p>
    <div class="grade">
      <button class="g-again" data-a="res" data-r="no">まだ<small>明日も同じ会話</small></button>
      <button class="g-hard" data-a="res" data-r="mid">だいたい<small>次の会話へ</small></button>
      <button class="g-good" data-a="res" data-r="yes">わかった<small>次の会話へ</small></button></div>`
    :`<p class="hint center">▶ を押して聞いてみよう</p>`}
  </div>`;
}
function renderDone(){
  const last=S.cur>=SC.length-1;
  return `<div class="done"><div class="big">🎉</div><h2>今日の分、完了！</h2>
    <p>🔥 ${S.streak.n}日連続です。<br>${last?'用意した会話はこれで最後です。':S.next===S.cur?'明日もこの会話を聞きます。':`明日は Día ${S.cur+2} に進みます。`}</p>
    ${last?'':`<div class="actions">
      <button class="btn ${S.next!==S.cur?'primary':'ghost'}" data-a="setNext" data-n="1">明日は次の会話へ</button>
      <button class="btn ${S.next===S.cur?'primary':'ghost'}" data-a="setNext" data-n="0">明日もこの会話で</button></div>`}
    <div class="actions"><button class="btn ghost" data-a="home">ホームへ</button></div></div>`;
}

/* ===== 一覧・設定 ===== */
function renderList(){
  const lbl={yes:['わかった','ok'],mid:['だいたい','now'],no:['まだ','']};
  return head()+`<div class="muted" style="margin-bottom:4px">タップで会話を開けます（今日の会話より先は、設定から選べます）</div>`+SC.map((s,i)=>{
    const u=S.und[i];const st=i===S.cur?['今日','now']:u?lbl[u]:['',''];
    return `<div class="item ${i>S.cur?'lock':''}" data-a="openScene" data-i="${i}"><span class="n">${i+1}</span><div><div class="t">${esc(s.t)}</div><div class="m">${esc(s.sc)}</div></div>${st[0]?`<span class="s ${st[1]}">${st[0]}</span>`:''}</div>`}).join('');
}
function sceneSheet(i){
  const s=SC[i];
  const d=sheet(`<div class="day">DÍA ${i+1}</div><div class="scene-t">${esc(s.t)}</div><div class="scene-s">${esc(s.sc)}</div>
    <div class="lines">${s.L.map((l,j)=>`<div class="ln" data-j="${j}"><span class="w">${l[0]}</span><span class="e">${esc(l[1])}</span><div class="j">${esc(l[2])}</div></div>`).join('')}</div>
    <div class="actions" style="grid-template-columns:1fr 1fr"><button class="btn soft" data-all>▶ 通して聞く</button>
    ${i!==S.cur?`<button class="btn ghost" data-go>この会話を今日やる</button>`:'<button class="btn ghost" data-close>閉じる</button>'}</div>`);
  d.querySelectorAll('.ln').forEach(el=>el.onclick=()=>{const l=s.L[+el.dataset.j];playOne(l[1],{who:l[0]})});
  d.querySelector('[data-all]').onclick=()=>playLines(s.L);
  const go=d.querySelector('[data-go]');if(go)go.onclick=()=>{stopAudio();S.cur=i;S.next=null;save();d.remove();view='home';render()};
  const cl=d.querySelector('[data-close]');if(cl)cl.onclick=()=>{stopAudio();d.remove()};
}
function renderSettings(){
  const vopts=sel=>`<option value="">自動</option>`+voices.map(v=>`<option value="${esc(v.name)}" ${sel===v.name?'selected':''}>${esc(v.name)}（${esc(v.lang)}）</option>`).join('');
  return head()+voiceWarn()+`<div class="panel">
  <label class="set">STEP 1の長さ<select id="loopMin">${[2,3,4].map(n=>`<option value="${n}" ${S.loopMin===n?'selected':''}>約${n}分</option>`).join('')}</select></label>
  <label class="set">1文あたりのくり返し<select id="reps">${[1,2,3].map(n=>`<option value="${n}" ${S.reps===n?'selected':''}>${n}回</option>`).join('')}</select></label>
  <label class="set">話す速さ<select id="rate">${[[.75,'ゆっくり'],[.9,'ふつう'],[1,'速め']].map(([v,l])=>`<option value="${v}" ${S.rate===v?'selected':''}>${l}</option>`).join('')}</select></label>
  <label class="set">声（話し手A）<select id="voiceA">${vopts(S.voiceA)}</select></label>
  <label class="set">声（話し手B）<select id="voiceB">${vopts(S.voiceB)}</select></label>
  <div class="row" style="justify-content:flex-start"><button class="chip" data-a="testVoice">🔊 試しに聞く</button></div>
  </div>
  <div class="panel"><label class="set" style="border:0;padding-top:0">今日の会話<select id="cur">${SC.map((s,i)=>`<option value="${i}" ${S.cur===i?'selected':''}>Día ${i+1} ${esc(s.t)}</option>`).join('')}</select></label>
  <p class="muted" style="margin:0">簡単すぎる・難しすぎるときは、ここで会話を変えられます。</p></div>
  <div class="panel"><p class="muted" style="margin:0 0 10px">学習の記録はこの端末の中だけに保存されます。ときどきバックアップしておくと安心です。</p>
  <div class="actions" style="grid-template-columns:1fr 1fr;margin-top:0"><button class="btn ghost" data-a="export">バックアップ</button><button class="btn ghost" data-a="import">復元</button></div>
  <input type="file" id="file" accept="application/json,.json" hidden></div>
  <div class="panel"><button class="btn ghost" data-a="reset">進捗をすべてリセット</button></div>
  <p class="muted center">Español 5分 · 会話${SC.length}本</p>`;
}
function sheet(html){
  const d=document.createElement('div');d.className='sheet';d.innerHTML=`<div class="in">${html}</div>`;
  d.addEventListener('click',e=>{if(e.target===d){stopAudio();d.remove()}});document.body.appendChild(d);return d;
}

/* ===== 操作 ===== */
const A={
  start(){startRun()},
  quit(){stopAudio();run=null;render()},
  home(){stopAudio();run=null;view='home';render()},
  toggle(){if(run.playing)pauseLoop();else loopPlay()},
  prev(){jump(-1)},
  nextLine(){
    if(run.li>=scene().L.length-1){A.toCheck();return}
    jump(1);
  },
  slow(){run.slow=!run.slow;render()},
  toCheck(){stopAudio();run.playing=false;run.step='check';render()},
  again(){stopAudio();run.step='loop';run.ls=Date.now()-S.loopMin*60000+1;run.pass=1;run.li=0;run.rep=0;run.playingLine=-1;render();loopPlay()},
  text(){run.showText=!run.showText;render()},
  async playAll(){
    const st=run;
    if(st.playingLine>=0){stopAudio();st.playingLine=-1;render();return}
    const ok=await playLines(scene().L,{onLine:i=>{if(run===st){st.playingLine=i;render()}}});
    if(run===st){st.playingLine=-1;if(ok)st.played=true;render()}
  },
  res(el){finishRun(el.dataset.r)},
  setNext(el){S.next=el.dataset.n==='1'?Math.min(S.cur+1,SC.length-1):S.cur;S.nextDate=today();save();render()},
  openScene(el){const i=+el.dataset.i;if(i>S.cur)return;sceneSheet(i)},
  testVoice(){playLines([["A","Hola, ¿cómo estás?"],["B","Muy bien, gracias. ¿Y tú?"]])},
  export(){
    const blob=new Blob([JSON.stringify(S)],{type:'application/json'});
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`espanol-backup-${today()}.json`;
    document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);
  },
  import(){
    const f=document.getElementById('file');
    f.onchange=()=>{const file=f.files[0];if(!file)return;const r=new FileReader();
      r.onload=()=>{try{const d=JSON.parse(r.result);if(typeof d!=='object'||d.v!==1)throw 0;S=Object.assign(defaultState(),d);save();render();alert('復元しました')}catch(e){alert('このファイルは読み込めませんでした')}};
      r.readAsText(file)};
    f.click();
  },
  reset(){
    const d=sheet(`<p style="font-weight:700">本当にリセットしますか？</p><p class="muted">学習の記録がすべて消えます。</p>
      <div class="actions" style="grid-template-columns:1fr 1fr"><button class="btn ghost" data-n>やめる</button><button class="btn primary" data-y>リセット</button></div>`);
    d.querySelector('[data-n]').onclick=()=>d.remove();
    d.querySelector('[data-y]').onclick=()=>{const keep={reps:S.reps,loopMin:S.loopMin,rate:S.rate,voiceA:S.voiceA,voiceB:S.voiceB};S=Object.assign(defaultState(),keep);save();d.remove();render()};
  },
};
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-a]');
  if(!el||!$app().contains(el)||el.disabled)return;
  const f=A[el.dataset.a];if(f)f(el);
});
document.addEventListener('change',e=>{
  const id=e.target.id,v=e.target.value;
  if(id==='reps'){S.reps=+v;save()}
  else if(id==='loopMin'){S.loopMin=+v;save()}
  else if(id==='rate'){S.rate=+v;save()}
  else if(id==='voiceA'){S.voiceA=v;save()}
  else if(id==='voiceB'){S.voiceB=v;save()}
  else if(id==='cur'){S.cur=+v;S.next=null;save();render()}
});
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{stopAudio();view=b.dataset.v;render()});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&run&&run.playing)pauseLoop()});

/* ===== 起動 ===== */
load();applyNext();render();
if('serviceWorker' in navigator&&location.protocol!=='file:'){navigator.serviceWorker.register('sw.js').catch(()=>{})}
