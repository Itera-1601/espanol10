'use strict';
/* ===== 定数・状態 ===== */
const SC = window.SCENES;
const PARTS = [
  {k:'listen', icon:'🎧', name:'耳から聞く', ds:'文字なしで聞く → 1行ずつ聞き取り', min:3},
  {k:'words',  icon:'📇', name:'単語',       ds:'今日の新しい語＋復習', min:2},
  {k:'speak',  icon:'💬', name:'瞬間スペイン語', ds:'日本語を見て声に出す', min:2},
  {k:'shadow', icon:'🎙', name:'シャドーイング', ds:'マネして言う・録音で聞き比べ', min:3},
];
const INTERVALS = [1,3,7,14,30,60,120,240];
const LS_KEY = 'espanol10_v1';
const PHRASES_PER_DAY = 2;

let S = defaultState();
let view = 'home', run = null, listTab = 'scenes';

function defaultState(){
  return {v:1, cur:0, next:null, nextDate:'', w:{}, p:{}, nw:{}, np:{}, perDay:3,
    pdone:{}, streak:{last:'', n:0}, lis:{}, rate:0.9, voiceA:'', voiceB:''};
}
function today(off=0){const d=new Date();d.setDate(d.getDate()+off);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
function load(){try{const r=localStorage.getItem(LS_KEY);if(r)S=Object.assign(defaultState(),JSON.parse(r))}catch(e){}}
function save(){try{localStorage.setItem(LS_KEY,JSON.stringify(S))}catch(e){}}
function applyNext(){
  if(S.next!=null && S.nextDate && S.nextDate<today()){S.cur=Math.min(S.next,SC.length-1);S.next=null;S.nextDate='';save()}
}
function scene(){return SC[S.cur]}
function doneToday(){return S.pdone[today()]||[]}

/* ===== 音声（端末の読み上げ） ===== */
let voices = [], playTok = 0;
const PREF = ['es-MX','es-US','es-419','es-CO','es-AR','es-CL','es-ES'];
function loadVoices(){
  try{voices=speechSynthesis.getVoices().filter(v=>/^es/i.test(v.lang))}catch(e){voices=[]}
  voices.sort((a,b)=>rank(a)-rank(b));
}
function rank(v){const i=PREF.findIndex(p=>v.lang.replace('_','-').toLowerCase()===p.toLowerCase());return (i<0?50:i)*10+(v.localService?0:1)}
if('speechSynthesis' in window){loadVoices();speechSynthesis.onvoiceschanged=()=>{loadVoices();if(!run)render()};[400,1500].forEach(ms=>setTimeout(()=>{if(!voices.length){loadVoices();if(voices.length&&!run)render()}},ms))}
function voiceFor(who){
  const byName=n=>voices.find(v=>v.name===n);
  const a=(S.voiceA&&byName(S.voiceA))||voices[0]||null;
  if(who!=='B')return a;
  const b=(S.voiceB&&byName(S.voiceB))||voices.find(v=>v!==a&&v.lang===(a&&a.lang))||voices.find(v=>v!==a)||a;
  return b;
}
function cleanTTS(t){return t.replace(/\.\.\./g,', ').replace(/["“”]/g,'')}
function say(text,{who='A',slow=false}={}){
  return new Promise(res=>{
    if(!('speechSynthesis' in window))return res();
    const u=new SpeechSynthesisUtterance(cleanTTS(text));
    const v=voiceFor(who);
    if(v){u.voice=v;u.lang=v.lang}else u.lang='es-MX';
    u.rate=slow?Math.max(.5,S.rate-.3):S.rate;
    // 同じ声しかないときは、Bの声の高さを変えて区別する
    if(who==='B'&&v&&v===voiceFor('A'))u.pitch=1.25;
    let fin=false;const done=()=>{if(!fin){fin=true;res()}};
    u.onend=done;u.onerror=done;
    setTimeout(done,2500+text.length*(slow?260:170));
    speechSynthesis.speak(u);
  });
}
function stopAudio(){playTok++;try{speechSynthesis.cancel()}catch(e){};if(recAudio){recAudio.pause();recAudio=null}}
function sleep(ms){return new Promise(r=>setTimeout(r,ms))}
async function playOne(text,opt){stopAudio();const t=playTok;await sleep(30);if(t!==playTok)return;await say(text,opt)}
async function playLines(lines,{slow=false,onLine}={}){
  stopAudio();const tok=playTok;await sleep(30);
  for(let i=0;i<lines.length;i++){
    if(tok!==playTok)return false;
    onLine&&onLine(i);
    await say(lines[i][1],{who:lines[i][0],slow});
    if(tok!==playTok)return false;
    await sleep(slow?550:380);
  }
  onLine&&onLine(-1);
  return true;
}

/* ===== 録音 ===== */
let recStream=null, recorder=null, recChunks=[], recURL=null, recAudio=null;
async function startRec(){
  try{
    if(!recStream)recStream=await navigator.mediaDevices.getUserMedia({audio:true});
    recChunks=[];recorder=new MediaRecorder(recStream);
    recorder.ondataavailable=e=>{if(e.data&&e.data.size)recChunks.push(e.data)};
    recorder.onstop=()=>{if(recURL)URL.revokeObjectURL(recURL);recURL=URL.createObjectURL(new Blob(recChunks,{type:recorder.mimeType||'audio/mp4'}));render()};
    recorder.start();return true;
  }catch(e){alert('マイクが使えませんでした。設定でマイクの使用を許可してください。');return false}
}
function stopRec(){if(recorder&&recorder.state==='recording')recorder.stop()}
function playRec(){if(!recURL)return;stopAudio();recAudio=new Audio(recURL);recAudio.play().catch(()=>{})}
function closeRec(){stopRec();if(recStream){recStream.getTracks().forEach(t=>t.stop());recStream=null}if(recURL){URL.revokeObjectURL(recURL);recURL=null}}

/* ===== SRS（単語・フレーズ共通） ===== */
const ALLW=[], ALLP=[];
SC.forEach((s,si)=>{
  s.W.forEach((w,wi)=>ALLW.push({id:`s${si}w${wi}`,si,t:w[0],m:w[1],li:w[2],n:w[3]||''}));
  s.K.forEach((li,ki)=>ALLP.push({id:`s${si}k${ki}`,si,li}));
});
function due(store,all){const t=today();return all.filter(it=>{const c=store[it.id];return c&&c.d<=t})}
function newOnes(store,all,limit){return all.filter(it=>it.si<=S.cur&&!store[it.id]).slice(0,Math.max(0,limit))}
function gradeCard(store,ndKey,it,g){
  const t=today();let c=store[it.id];
  if(!c){c={b:0,d:t};store[it.id]=c;S[ndKey][t]=(S[ndKey][t]||0)+1}
  if(g==='again'){c.b=0;c.d=today(1)}
  else if(g==='hard'){c.d=today(Math.max(1,Math.floor(INTERVALS[c.b]/2)))}
  else{c.d=today(INTERVALS[Math.min(c.b,INTERVALS.length-1)]);c.b=Math.min(c.b+1,INTERVALS.length)}
  save();
}
function previewIv(store,it,g){
  const c=store[it.id]||{b:0};
  if(g==='again')return '明日';
  const d=g==='hard'?Math.max(1,Math.floor(INTERVALS[c.b]/2)):INTERVALS[Math.min(c.b,INTERVALS.length-1)];
  return d===1?'明日':d<30?d+'日後':Math.round(d/30)+'ヶ月後';
}
function buildQueue(kind){
  const store=kind==='w'?S.w:S.p, all=kind==='w'?ALLW:ALLP;
  const lim=kind==='w'?S.perDay-(S.nw[today()]||0):PHRASES_PER_DAY-(S.np[today()]||0);
  const d=due(store,all).sort(()=>Math.random()-.5).map(it=>({it,isNew:false}));
  const n=newOnes(store,all,lim).map(it=>({it,isNew:true}));
  const q=kind==='w'?n.concat(d):d.concat(n); // 単語は新しい語から、フレーズは復習から
  return {q,total:q.length,done:0,revealed:false};
}

/* ===== 実行（今日の10分） ===== */
function startRun(keys){
  stopAudio();
  run={keys,pi:0,t0:Date.now(),finished:false};
  initPart();render();
  onPartEnter();
}
function partKey(){return run.keys[run.pi]}
function initPart(){
  run.t0=Date.now();
  const k=partKey();
  if(k==='listen')run.st={step:'blind',plays:0,li:0,revealed:false,res:[],playing:-1,slow:false};
  if(k==='words')run.st=buildQueue('w');
  if(k==='speak')run.st=buildQueue('p');
  if(k==='shadow')run.st={step:'line',li:0,hide:false,recording:false,playing:-1,slow:false};
}
function onPartEnter(){
  // ボタン操作の直後に呼ばれるので、ここで自動再生してよい
  const k=partKey(),st=run.st;
  if(k==='words'&&st.q.length)autoWord();
  if(k==='shadow')playOne(scene().L[0][1],{who:scene().L[0][0]});
}
function finishPart(){
  stopAudio();
  const k=partKey(),t=today();
  S.pdone[t]=S.pdone[t]||[];
  if(!S.pdone[t].includes(k))S.pdone[t].push(k);
  // 古い記録は30日分だけ残す
  Object.keys(S.pdone).sort().slice(0,-30).forEach(d=>delete S.pdone[d]);
  if(k==='shadow')closeRec();
  const allDone=PARTS.every(p=>S.pdone[t].includes(p.k));
  if(allDone&&S.streak.last!==t){S.streak.n=(S.streak.last===today(-1))?S.streak.n+1:1;S.streak.last=t}
  if(allDone&&S.next==null){S.next=Math.min(S.cur+1,SC.length-1);S.nextDate=t}
  save();
  if(run.pi<run.keys.length-1){run.pi++;initPart();render();onPartEnter()}
  else{run.finished=true;run.allDone=allDone;render()}
}
function quitRun(){stopAudio();closeRec();run=null;render()}

/* タイマー */
setInterval(()=>{
  const el=document.getElementById('timer');if(!el||!run||run.finished)return;
  const sec=Math.floor((Date.now()-run.t0)/1000), lim=PARTS.find(p=>p.k===partKey()).min*60;
  el.textContent=fmt(sec)+' / '+fmt(lim);el.classList.toggle('over',sec>=lim);
},1000);
function fmt(s){return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}

/* ===== 描画 ===== */
const $app=()=>document.getElementById('app');
function render(){
  const app=$app();
  document.getElementById('nav').hidden=!!run;
  document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.v===view));
  if(run){app.innerHTML=run.finished?renderFinished():renderRunHead()+renderPart();return}
  app.innerHTML=view==='list'?renderList():view==='settings'?renderSettings():renderHome();
}
function head(){return `<header><h1>Español <span>10</span>分</h1><div class="streak">🔥 ${S.streak.n}日連続</div></header>`}
function voiceWarn(){
  if(!('speechSynthesis' in window))return `<div class="warn">このブラウザは読み上げに対応していません。iPhoneのSafariで開いてください。</div>`;
  if(!voices.length)return `<div class="warn">スペイン語の音声が見つかりません。iPhoneの「設定 → アクセシビリティ → 読み上げコンテンツ → 声 → スペイン語」から音声（例：Paulina／メキシコ）をダウンロードしてください。ダウンロードしておけばオフラインでも鳴ります。</div>`;
  return '';
}
function renderHome(){
  applyNext();
  const s=scene(), dt=doneToday(), all=PARTS.every(p=>dt.includes(p.k));
  const wl=Object.keys(S.w).length, pl=Object.keys(S.p).length;
  const nextNote=S.next!=null?(S.next!==S.cur?`明日は Día ${S.next+1}「${esc(SC[S.next].t)}」に進みます。`:'明日もこの会話を続けます。'):'';
  return head()+voiceWarn()+`
  <div class="panel">
    <div class="day">DÍA ${S.cur+1} / ${SC.length}</div>
    <div class="scene-t">${esc(s.t)}</div>
    <div class="scene-s">${esc(s.sc)}</div>
    <button class="btn primary" data-a="startAll">${all?'もう一度10分やる':dt.length?'続きからやる':'今日の10分をはじめる'}</button>
    ${all?`<p class="muted" style="margin:10px 0 0">今日の分は完了！🎉 ${nextNote}</p>`:''}
    <div class="parts">${PARTS.map(p=>`<button class="part ${dt.includes(p.k)?'ok':''}" data-a="startOne" data-k="${p.k}">
      <span class="ic">${p.icon}</span><span><div class="nm">${p.name}</div><div class="ds">${p.ds}</div></span>
      <span class="mn">${dt.includes(p.k)?'✓ 完了':p.min+'分'}</span></button>`).join('')}</div>
  </div>
  <div class="panel">
    <div class="stats">
      <div><b>${S.cur+1}/${SC.length}</b>会話</div>
      <div><b>${wl}/${ALLW.length}</b>単語</div>
      <div><b>${pl}/${ALLP.length}</b>フレーズ</div>
    </div>
  </div>
  <p class="muted">毎日1つの会話を、①聞く ②単語 ③言う ④マネする の4通りで使います。4つ全部終わると、翌日は次の会話に進みます（「明日もこの会話」も選べます）。</p>`;
}
function renderRunHead(){
  const p=PARTS.find(x=>x.k===partKey());
  const dots=run.keys.map((k,i)=>`<i class="${i<run.pi?'pd':i===run.pi?'pn':''}"></i>`).join('');
  return `<div class="topbar"><button class="x" data-a="quit" aria-label="やめる">×</button>
    <div class="dots">${dots}</div><div class="timer" id="timer">0:00 / ${p.min}:00</div></div>
    <div class="ph"><b>${p.icon} ${p.name}</b><span>目安 ${p.min}分</span></div>`;
}
function renderPart(){
  const k=partKey();
  if(k==='listen')return renderListen();
  if(k==='words')return renderCards('w');
  if(k==='speak')return renderCards('p');
  if(k==='shadow')return renderShadow();
}
function nextLabel(){
  if(run.pi>=run.keys.length-1)return '完了する';
  return '次へ：'+PARTS.find(p=>p.k===run.keys[run.pi+1]).name+' →';
}

/* ① 耳から聞く */
function renderListen(){
  const st=run.st,s=scene(),L=s.L;
  if(st.step==='blind')return `<div class="card">
    <span class="step">STEP 1 / 3　文字なしで聞く</span>
    <p class="hint">場面：<b>${esc(s.sc)}</b><br>文字は見ずに、2〜3回聞いて「何の話か」「知ってる単語」を拾ってみよう。全部わからなくてOK。</p>
    <button class="bigplay ${st.playing>=0?'on':''}" data-a="lPlayAll">${st.playing>=0?'■':'▶'}</button>
    <div class="center cnt">聞いた回数：${st.plays}回</div>
    <div class="row"><button class="chip ${st.slow?'on':''}" data-a="lSlow">🐢 ゆっくり</button></div>
    <div class="spacer"></div>
    <div class="actions"><button class="btn ${st.plays>=2?'primary':'ghost'}" data-a="lToLine">1行ずつ聞き取りへ →</button></div>
  </div>`;
  if(st.step==='line'){
    const ln=L[st.li];
    return `<div class="card">
      <span class="step">STEP 2 / 3　1行ずつ聞き取る（${st.li+1}/${L.length}）</span>
      <div class="who" style="margin-top:14px">話し手 ${ln[0]}</div>
      ${st.revealed?`<div class="es">${esc(ln[1])}</div><div class="ja">${esc(ln[2])}</div>`:`<div class="mystery">? ? ?</div>`}
      <div class="row">
        <button class="chip" data-a="lLine">🔁 もう一度</button>
        <button class="chip" data-a="lLineSlow">🐢 ゆっくり</button>
      </div>
      <p class="hint center">${st.revealed?'聞き取れたかどうか、正直に選ぼう。':'何て言ってる？ 頭の中で言ってみてから答えを見よう。'}</p>
      <div class="spacer"></div>
      <div class="actions">${st.revealed?`<div class="grade">
        <button class="g-again" data-a="lRes" data-r="0">ダメ<small>聞き取れず</small></button>
        <button class="g-hard" data-a="lRes" data-r="1">半分<small>一部わかった</small></button>
        <button class="g-good" data-a="lRes" data-r="2">できた<small>聞き取れた</small></button></div>`
        :`<button class="btn primary" data-a="lReveal">答えを見る</button>`}</div>
    </div>`;
  }
  const ok=st.res.filter(r=>r===2).length, half=st.res.filter(r=>r===1).length;
  const prev=S.cur>0?SC[S.cur-1]:null;
  return `<div class="card">
    <span class="step">STEP 3 / 3　字幕つきで通して聞く</span>
    <div class="sum"><div><b>${ok}</b>できた</div><div><b>${half}</b>半分</div><div><b>${L.length-ok-half}</b>ダメ</div></div>
    <p class="hint" style="margin-top:0">文字を目で追いながら聞こう。行をタップすると、その行だけ再生します。</p>
    <div class="lines">${L.map((l,i)=>`<div class="ln ${st.playing===i?'play':''}" data-a="lTap" data-i="${i}">
      <span class="mk">${['❌','🔺','⭕'][st.res[i]]??''}</span><span class="w">${l[0]}</span><span class="e">${esc(l[1])}</span><div class="j">${esc(l[2])}</div></div>`).join('')}</div>
    <div class="row"><button class="chip ${st.playing>=0?'on':''}" data-a="lPlayAll">${st.playing>=0?'■ 停止':'▶ 通して再生'}</button>
    ${prev?`<button class="chip" data-a="lPrev">↩ 前回の会話も聞く</button>`:''}</div>
    <div class="spacer"></div>
    <div class="actions"><button class="btn primary" data-a="next">${nextLabel()}</button></div>
  </div>`;
}

/* ②③ カード（単語・フレーズ） */
function wordDir(it){const c=S.w[it.id];return c&&c.b>=2?'rev':'fwd'}
function hl(sentence,head){
  const key=head.split(' / ')[0].replace(/[¿?¡!]|\.\.\.|\+.*$/g,'').trim();
  const out=esc(sentence);
  if(!key)return out;
  const i=sentence.toLowerCase().indexOf(key.toLowerCase());
  if(i<0)return out;
  return esc(sentence.slice(0,i))+'<mark>'+esc(sentence.slice(i,i+key.length))+'</mark>'+esc(sentence.slice(i+key.length));
}
function renderCards(kind){
  const st=run.st;
  if(!st.q.length)return `<div class="card"><div class="done"><div class="big">✅</div><h2>${kind==='w'?'今日の単語は完了':'今日のフレーズは完了'}</h2>
    <p>${st.total?'おつかれさま！':'今日は新しいものも復習もありません。'}</p></div><div class="spacer"></div>
    <div class="actions"><button class="btn primary" data-a="next">${nextLabel()}</button></div></div>`;
  const q=st.q[0],it=q.it,store=kind==='w'?S.w:S.p;
  const pct=Math.round(st.done/st.total*100);
  const tag=q.isNew?'<span class="tag new">NEW</span>':'<span class="tag rev">復習</span>';
  const prog=`<div style="display:flex;align-items:center;gap:8px;margin-bottom:10px"><div class="progress" style="flex:1"><i style="width:${pct}%"></i></div><span class="cnt">${st.done}/${st.total}</span></div>`;
  let body;
  if(kind==='w'){
    const s=SC[it.si],ln=s.L[it.li],dir=wordDir(it);
    if(dir==='fwd'){
      body=`<div>${tag}<span class="tag dir">聞いて意味を思い出す</span></div>
        <div class="term">${esc(it.t)}</div><p class="ex">${hl(ln[1],it.t)}</p>
        <button class="speak" data-a="cSpeak">🔊 聞く</button>
        ${st.revealed?`<div class="back"><div class="meaning">${esc(it.m)}</div><div class="ja">${esc(ln[2])}</div>${it.n?`<div class="note">💡 ${esc(it.n)}</div>`:''}</div>`:''}`;
    }else{
      body=`<div>${tag}<span class="tag dir">日本語 → スペイン語で言う</span></div>
        <div class="term" style="font-family:inherit;font-size:26px">${esc(it.m)}</div><p class="ja">${esc(ln[2])}</p>
        ${st.revealed?`<div class="back"><div class="term" style="margin-top:0">${esc(it.t)}</div><p class="ex">${hl(ln[1],it.t)}</p>
          <button class="speak" data-a="cSpeak">🔊 聞く</button>${it.n?`<div class="note">💡 ${esc(it.n)}</div>`:''}</div>`:`<div class="say">🗣 声に出して言ってから答えを見よう</div>`}`;
    }
  }else{
    const ln=SC[it.si].L[it.li];
    body=`<div>${tag}<span class="tag dir">Día ${it.si+1}「${esc(SC[it.si].t)}」</span></div>
      <div class="term" style="font-family:inherit;font-size:24px;line-height:1.45">${esc(ln[2])}</div>
      ${st.revealed?`<div class="back"><div class="es" style="margin-top:0">${esc(ln[1])}</div><button class="speak" data-a="cSpeak">🔊 もう一度聞く</button></div>`
        :`<div class="say">🗣 スペイン語で声に出して言ってみよう</div><p class="hint">完璧じゃなくてOK。言えそうな部分だけでも口に出すのが大事。</p>`}`;
  }
  const good=kind==='w'&&wordDir(it)==='fwd'?'覚えた':'言えた';
  return prog+`<div class="card">${body}<div class="spacer"></div></div>
  <div class="actions">${st.revealed?`<div class="grade">
    <button class="g-again" data-a="cGrade" data-g="again">もう一回<small>${previewIv(store,it,'again')}</small></button>
    <button class="g-hard" data-a="cGrade" data-g="hard">あやふや<small>${previewIv(store,it,'hard')}</small></button>
    <button class="g-good" data-a="cGrade" data-g="good">${good}<small>${previewIv(store,it,'good')}</small></button></div>`
    :`<button class="btn primary" data-a="cReveal">答えを見る</button>`}</div>`;
}
function cardAudio(){
  const k=partKey(),it=run.st.q[0].it;
  if(k==='words'){const ln=SC[it.si].L[it.li];(async()=>{stopAudio();const t=playTok;await sleep(30);await say(it.t.replace(/\+.*$/,'').split(' / ')[0]);if(t!==playTok)return;await sleep(300);if(t!==playTok)return;await say(ln[1],{who:ln[0]})})()}
  else{const ln=SC[it.si].L[it.li];playOne(ln[1],{who:ln[0]})}
}
function autoWord(){const it=run.st.q[0].it;if(wordDir(it)==='fwd')cardAudio()}

/* ④ シャドーイング */
function renderShadow(){
  const st=run.st,L=scene().L;
  if(st.step==='line'){
    const ln=L[st.li];
    return `<div class="card">
      <span class="step">STEP 1 / 2　1行ずつマネする（${st.li+1}/${L.length}）</span>
      <div class="who" style="margin-top:14px">話し手 ${ln[0]}</div>
      <div class="es ${st.hide?'hide':''}">${esc(ln[1])}</div><div class="ja">${esc(ln[2])}</div>
      <div class="row">
        <button class="chip" data-a="sPlay">▶ お手本</button>
        <button class="chip" data-a="sSlow">🐢 ゆっくり</button>
        <button class="chip ${st.recording?'rec':''}" data-a="sRec">${st.recording?'■ 録音停止':'🎙 録音'}</button>
        ${recURL&&!st.recording?`<button class="chip" data-a="sMine">▶ 自分の声</button>`:''}
      </div>
      <div class="row"><button class="chip ${st.hide?'on':''}" data-a="sHide">${st.hide?'文字を表示':'文字を隠す'}</button></div>
      <p class="hint">お手本を聞いたら、すぐに同じリズムでマネして言おう。慣れたら文字を隠して、耳だけでマネする。録音してお手本と聞き比べると、違いがよくわかります。</p>
      <div class="spacer"></div>
      <div class="actions" style="grid-template-columns:1fr 2fr">
        <button class="btn ghost" data-a="sPrev" ${st.li===0?'disabled':''}>← 前</button>
        <button class="btn primary" data-a="sNext">${st.li<L.length-1?'次の行 →':'通しで重ねて読む →'}</button>
      </div>
    </div>`;
  }
  return `<div class="card">
    <span class="step">STEP 2 / 2　通しで重ねて読む</span>
    <p class="hint">再生に合わせて、文字を見ながら同時に声に出そう（オーバーラッピング）。2回できたら完了。</p>
    <div class="lines">${L.map((l,i)=>`<div class="ln ${st.playing===i?'play':''}" data-a="sTap" data-i="${i}"><span class="w">${l[0]}</span><span class="e">${esc(l[1])}</span></div>`).join('')}</div>
    <div class="row"><button class="chip ${st.playing>=0?'on':''}" data-a="sAll">${st.playing>=0?'■ 停止':'▶ 通して再生'}</button>
      <button class="chip ${st.slow?'on':''}" data-a="sAllSlow">🐢 ゆっくり</button></div>
    <div class="spacer"></div>
    <div class="actions"><button class="btn primary" data-a="next">${nextLabel()}</button></div>
  </div>`;
}

function renderFinished(){
  stopAudio();
  if(!run.allDone)return `<div class="done"><div class="big">👍</div><h2>おつかれさま！</h2><p>このパートが終わりました。</p><button class="btn primary" data-a="home">ホームへ</button></div>`;
  const last=S.cur>=SC.length-1;
  return `<div class="done"><div class="big">🎉</div><h2>今日の10分、完了！</h2>
    <p>🔥 ${S.streak.n}日連続です。<br>${last?'用意した会話はこれで最後です。復習は引き続き出てきます。':'明日はどうする？'}</p>
    ${last?'':`<div class="actions">
      <button class="btn ${S.next!==S.cur?'primary':'ghost'}" data-a="setNext" data-n="1">明日は次の会話へ（Día ${S.cur+2}）</button>
      <button class="btn ${S.next===S.cur?'primary':'ghost'}" data-a="setNext" data-n="0">明日もこの会話で（もっと聞き込む）</button></div>`}
    <div class="actions"><button class="btn ghost" data-a="home">ホームへ</button></div></div>`;
}

/* ===== 一覧・設定 ===== */
function renderList(){
  const tabs=`<div class="tabs"><button class="chip ${listTab==='scenes'?'on':''}" data-a="tab" data-t="scenes">会話</button><button class="chip ${listTab==='words'?'on':''}" data-a="tab" data-t="words">単語</button></div>`;
  if(listTab==='words'){
    const rows=ALLW.filter(w=>w.si<=S.cur);
    return head()+tabs+`<div class="muted" style="margin-bottom:4px">ここまでの会話に出てきた単語 ${rows.length}語（タップで発音）</div>`+
      rows.map(w=>{const c=S.w[w.id];const st=!c?['未学習','']:c.b>=5?['定着','ok']:['学習中','now'];
        return `<div class="item" data-a="sayWord" data-id="${w.id}"><div><div class="t">${esc(w.t)}</div><div class="m">${esc(w.m)}</div></div><span class="s ${st[1]}">${st[0]}</span></div>`}).join('');
  }
  return head()+tabs+SC.map((s,i)=>{
    const lock=i>S.cur+0&&!(S.next!=null&&i===S.next);
    const st=i<S.cur?['済','ok']:i===S.cur?['今日','now']:['',''];
    return `<div class="item ${i>S.cur?'lock':''}" data-a="openScene" data-i="${i}"><span class="n">${i+1}</span><div><div class="t">${esc(s.t)}</div><div class="m">${esc(s.sc)}</div></div>${st[0]?`<span class="s ${st[1]}">${st[0]}</span>`:''}</div>`}).join('');
}
function sceneSheet(i){
  const s=SC[i];
  const d=sheet(`<div class="day">DÍA ${i+1}</div><div class="scene-t">${esc(s.t)}</div><div class="scene-s">${esc(s.sc)}</div>
    <div class="lines">${s.L.map((l,j)=>`<div class="ln" data-j="${j}"><span class="w">${l[0]}</span><span class="e">${esc(l[1])}</span><div class="j">${esc(l[2])}</div></div>`).join('')}</div>
    <p class="muted" style="margin:6px 0">単語：${s.W.map(w=>`<b>${esc(w[0])}</b>（${esc(w[1])}）`).join('、')}</p>
    <div class="actions" style="grid-template-columns:1fr 1fr"><button class="btn soft" data-all>▶ 通して聞く</button>
    ${i!==S.cur&&i<=S.cur?`<button class="btn ghost" data-go>この会話を今日やる</button>`:'<button class="btn ghost" data-close>閉じる</button>'}</div>`);
  d.querySelectorAll('.ln').forEach(el=>el.onclick=()=>{const l=s.L[+el.dataset.j];playOne(l[1],{who:l[0]})});
  d.querySelector('[data-all]').onclick=()=>playLines(s.L);
  const go=d.querySelector('[data-go]');if(go)go.onclick=()=>{stopAudio();S.cur=i;S.next=null;save();d.remove();view='home';render()};
  const cl=d.querySelector('[data-close]');if(cl)cl.onclick=()=>{stopAudio();d.remove()};
}
function renderSettings(){
  const vopts=sel=>`<option value="">自動</option>`+voices.map(v=>`<option value="${esc(v.name)}" ${sel===v.name?'selected':''}>${esc(v.name)}（${esc(v.lang)}）</option>`).join('');
  return head()+voiceWarn()+`<div class="panel">
  <label class="set">1日の新しい単語<select id="perDay">${[2,3].map(n=>`<option ${S.perDay===n?'selected':''}>${n}</option>`).join('')}</select></label>
  <label class="set">話す速さ<select id="rate">${[[.75,'ゆっくり'],[.9,'ふつう'],[1,'速め']].map(([v,l])=>`<option value="${v}" ${S.rate===v?'selected':''}>${l}</option>`).join('')}</select></label>
  <label class="set">声（話し手A）<select id="voiceA">${vopts(S.voiceA)}</select></label>
  <label class="set">声（話し手B）<select id="voiceB">${vopts(S.voiceB)}</select></label>
  <div class="row" style="justify-content:flex-start"><button class="chip" data-a="testVoice">🔊 試しに聞く</button></div>
  <p class="muted" style="margin:10px 0 0">中南米の声（es-MX など）を優先して選びます。iPhoneでは「設定 → アクセシビリティ → 読み上げコンテンツ → 声 → スペイン語」で高音質版（拡張）をダウンロードすると聞きやすくなります。</p>
  </div>
  <div class="panel"><label class="set" style="border:0;padding-top:0">今日の会話<select id="cur">${SC.map((s,i)=>`<option value="${i}" ${S.cur===i?'selected':''}>Día ${i+1} ${esc(s.t)}</option>`).join('')}</select></label>
  <p class="muted" style="margin:0">簡単すぎる・難しすぎるときは、ここで会話を変えられます。</p></div>
  <div class="panel"><p class="muted" style="margin:0 0 10px">学習の記録はこの端末の中だけに保存されます。機種変更やデータ消去に備えて、ときどきバックアップしておくと安心です。</p>
  <div class="actions" style="grid-template-columns:1fr 1fr;margin-top:0"><button class="btn ghost" data-a="export">バックアップ</button><button class="btn ghost" data-a="import">復元</button></div>
  <input type="file" id="file" accept="application/json,.json" hidden></div>
  <div class="panel"><button class="btn ghost" data-a="reset">進捗をすべてリセット</button></div>
  <p class="muted center">Español 10分 · 会話${SC.length}本 / 単語${ALLW.length}語</p>`;
}
function sheet(html){
  const d=document.createElement('div');d.className='sheet';d.innerHTML=`<div class="in">${html}</div>`;
  d.addEventListener('click',e=>{if(e.target===d){stopAudio();d.remove()}});document.body.appendChild(d);return d;
}

/* ===== 操作 ===== */
const A={
  startAll(){const dt=doneToday();let keys=PARTS.map(p=>p.k).filter(k=>!dt.includes(k));if(!keys.length)keys=PARTS.map(p=>p.k);startRun(keys)},
  startOne(el){startRun([el.dataset.k])},
  quit(){quitRun()},
  home(){run=null;view='home';render()},
  next(){finishPart()},
  setNext(el){S.next=el.dataset.n==='1'?Math.min(S.cur+1,SC.length-1):S.cur;S.nextDate=today();save();render()},
  // listen
  async lPlayAll(){
    const st=run.st;
    if(st.playing>=0){stopAudio();st.playing=-1;render();return}
    if(st.step==='blind')st.plays++;
    const ok=await playLines(scene().L,{slow:st.step==='blind'&&st.slow,onLine:i=>{if(run&&run.st===st){st.playing=i;render()}}});
    if(run&&run.st===st&&!ok){st.playing=-1;render()}
  },
  lSlow(){run.st.slow=!run.st.slow;render()},
  lToLine(){stopAudio();const st=run.st;st.playing=-1;st.step='line';st.li=0;st.revealed=false;render();A.lLine()},
  lLine(){const l=scene().L[run.st.li];playOne(l[1],{who:l[0]})},
  lLineSlow(){const l=scene().L[run.st.li];playOne(l[1],{who:l[0],slow:true})},
  lReveal(){run.st.revealed=true;render()},
  lRes(el){
    const st=run.st;st.res[st.li]=+el.dataset.r;
    if(st.li<scene().L.length-1){st.li++;st.revealed=false;render();A.lLine()}
    else{st.step='full';const s=S.lis[S.cur]||[0,0];S.lis[S.cur]=[s[0]+st.res.filter(r=>r===2).length,s[1]+st.res.length];save();render()}
  },
  lTap(el){const st=run.st,i=+el.dataset.i,l=scene().L[i];st.playing=i;render();playOne(l[1],{who:l[0]}).then(()=>{if(run&&run.st===st&&st.playing===i){st.playing=-1;render()}})},
  lPrev(){const st=run.st;st.playing=-1;render();playLines(SC[S.cur-1].L)},
  // cards
  cSpeak(){cardAudio()},
  cReveal(){run.st.revealed=true;render();const k=partKey(),it=run.st.q[0].it;if(k==='speak'||(k==='words'&&wordDir(it)==='rev'))cardAudio()},
  cGrade(el){
    const st=run.st,q=st.q.shift(),kind=partKey()==='words'?'w':'p',g=el.dataset.g;
    gradeCard(kind==='w'?S.w:S.p,kind==='w'?'nw':'np',q.it,g);
    if(g==='again')st.q.push({it:q.it,isNew:false});else st.done++;
    st.revealed=false;stopAudio();render();
    if(kind==='w'&&st.q.length)autoWord();
  },
  // shadow
  sPlay(){const l=scene().L[run.st.li];playOne(l[1],{who:l[0]})},
  sSlow(){const l=scene().L[run.st.li];playOne(l[1],{who:l[0],slow:true})},
  async sRec(){
    const st=run.st;
    if(st.recording){st.recording=false;stopRec();render();return}
    stopAudio();if(await startRec()){st.recording=true;render()}
  },
  sMine(){playRec()},
  sHide(){run.st.hide=!run.st.hide;render()},
  sPrev(){const st=run.st;stopRec();st.recording=false;if(recURL){URL.revokeObjectURL(recURL);recURL=null}st.li=Math.max(0,st.li-1);render();A.sPlay()},
  sNext(){
    const st=run.st,L=scene().L;stopRec();st.recording=false;if(recURL){URL.revokeObjectURL(recURL);recURL=null}
    if(st.li<L.length-1){st.li++;render();A.sPlay()}else{st.step='all';stopAudio();render()}
  },
  async sAll(){
    const st=run.st;
    if(st.playing>=0){stopAudio();st.playing=-1;render();return}
    const ok=await playLines(scene().L,{slow:st.slow,onLine:i=>{if(run&&run.st===st){st.playing=i;render()}}});
    if(run&&run.st===st&&!ok){st.playing=-1;render()}
  },
  sAllSlow(){run.st.slow=!run.st.slow;render()},
  sTap(el){const l=scene().L[+el.dataset.i];playOne(l[1],{who:l[0],slow:run.st.slow})},
  // list
  tab(el){listTab=el.dataset.t;render()},
  openScene(el){const i=+el.dataset.i;if(i>S.cur)return;sceneSheet(i)},
  sayWord(el){const w=ALLW.find(x=>x.id===el.dataset.id);playOne(w.t.replace(/\+.*$/,'').split(' / ')[0])},
  // settings
  testVoice(){playLines([["A","Hola, ¿cómo estás?"],["B","Muy bien, gracias. ¿Y tú?"]])},
  export(){
    const blob=new Blob([JSON.stringify(S)],{type:'application/json'});
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`espanol10-backup-${today()}.json`;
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
    d.querySelector('[data-y]').onclick=()=>{const keep={perDay:S.perDay,rate:S.rate,voiceA:S.voiceA,voiceB:S.voiceB};S=Object.assign(defaultState(),keep);save();d.remove();render()};
  },
};
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-a]');
  if(!el||!$app().contains(el))return;
  if(el.disabled)return;
  const f=A[el.dataset.a];if(f)f(el);
});
document.addEventListener('change',e=>{
  const id=e.target.id,v=e.target.value;
  if(id==='perDay'){S.perDay=+v;save()}
  else if(id==='rate'){S.rate=+v;save()}
  else if(id==='voiceA'){S.voiceA=v;save()}
  else if(id==='voiceB'){S.voiceB=v;save()}
  else if(id==='cur'){S.cur=+v;S.next=null;save();render()}
});
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{stopAudio();view=b.dataset.v;render()});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){stopAudio();if(run&&run.st&&run.st.recording){run.st.recording=false;stopRec()}}});

/* ===== 起動 ===== */
load();applyNext();render();
if('serviceWorker' in navigator&&location.protocol!=='file:'){navigator.serviceWorker.register('sw.js').catch(()=>{})}
