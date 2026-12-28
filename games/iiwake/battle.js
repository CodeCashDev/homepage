const $=id=>document.getElementById(id),root=$('game'),panel=$('panel'),storageKey='iiwake.cards.v1';
const safe=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const gameLogo=safe(document.title).replace('言い訳','<span>$&</span>');
let s,canSave=true;
try{s=JSON.parse(localStorage.getItem(storageKey))}catch{}
let soloStarted=Array.isArray(s?.hand);
s=restoreGame(s);
const muteKey='iiwake.mute.v1';
try{
 const muted=localStorage.getItem(muteKey);
 s.mute=muted===null?localStorage.getItem('oyatsu.sound')!=='true':muted==='1'
}catch{}
let draft='',waiting=false,timer,ac,composing=false;
const native=window.webkit?.messageHandlers?.judgeLife;
const engine=window.qwenLocal?'Qwen':native?'Apple AI':'軽量AI';
const btn=(id,label,cls='',more='')=>'<button type="button" class="'+cls+'" data-do="'+id+'" '+more+'>'+label+'</button>';
function save(){
 try{
  if(daily)saveDaily();
  else localStorage.setItem(storageKey,JSON.stringify(s))
 }catch{canSave=false}
}
function playSound(ns){
 if(s.mute)return;
 try{ac??=new(window.AudioContext||window.webkitAudioContext)();ac.resume();
 ns.forEach((n,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.072;o.type='triangle';o.frequency.value=n;
 g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.07,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+.18);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+.22)})}catch{}
}
function say(t){$('toast').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('toast').textContent='',1900)}
function usedWord(hand,text){
 return hand.filter(w=>matches(w,text)).sort((a,b)=>b.length-a.length)[0]||''
}
function chosen(){return s.chats.length?'':usedWord(s.hand,draft)}
function cardClass(selected){return 'word'+(selected?' chosen':'')}
function handCard(w,used=false){
 return '<span class="'+cardClass(used)+'">'+safe(w)+'</span>'
}
function chips(drop=false){
 const key=chosen();
 return s.hand.map((w,i)=>drop?btn('drop'+i,safe(w),'word'):handCard(w,w===key)).join('')
}
const handHint='<p id="handHint" class="handHint" role="status">手札の言葉を1つ以上入れてください</p>';
const safetyFeedback='<p class="wordWarning" id="safetyWarning" role="status" hidden></p>';
function checkText(el,ime){
 const warning=ime?'':safetyWarning(el.value);
 const note=$('safetyWarning');
 if(note){
  if(note.textContent!==warning)note.textContent=warning;
  note.hidden=!warning;
  el.setAttribute('aria-invalid',String(!!warning))
 }
 return !!warning
}
function successWords(entry){
 const words=entry?.won&&entry.lines[0]?.linked;
 return Array.isArray(words)&&words.length>1&&words.length<=8?words:[]
}
function wordBadge(words){
 if(!words?.length)return '';
 return '<div class="wordBadge"><b>'+icon('star',17)+words.length+'語で成功！</b><span>'+safe(words.join('・'))+'</span></div>'
}
function syncHand(key,hand,text){
 const hint=$('handHint');if(!hint)return;
 const linked=linkedWords(hand,text,key);
 const message=linked.length?linked.length+'語入り　'+(daily||$('msg')?'「'+key+'」にチェック':'消費は「'+key+'」だけ'):key?'「'+key+'」を使用します':'手札の言葉を1つ以上入れてください';
 if(hint.textContent!==message)hint.textContent=message;
 hint.classList.toggle('ready',!!key);
 root.querySelectorAll('.hand .word').forEach(v=>{
  v.classList.toggle('chosen',v.textContent===key);
  v.classList.toggle('linked',linked.includes(v.textContent)&&v.textContent!==key)
 })
}
function sync(){
 if(!$('line'))return;
 const w=chosen(),need=!s.chats.length;
 $('limit').textContent=draft.length+' / 100';
 $('send').disabled=checkText($('line'),composing)||composing||waiting||!norm(draft)||(need&&!w)||draft.length>100;
 syncHand(w,s.hand,draft)
}
function feedback(r){
 const f=r.feedback;
 if(!f)return r.kind==='ask'?'<div class="hint">聞かれたところを具体的に補おう。</div>':'<p class="reason">'+safe(r.reason)+'</p>';
 return '<section class="feedback '+(f.good?'good':'')+'"><h3>'+safe(f.title)+'</h3><p>'+safe(f.text)+'</p>'+
  (f.hint?'<p class="tip"><b>'+(r.kind==='no'?'次のコツ':'ヒント')+'</b>'+safe(f.hint)+'</p>':'')+'</section>'
}
function quote(r){
 const proof=r?.proof;
 if(!proof)return '';
 const when=proof.id.replace(/^(\d+)\.(\d+)$/,'$1問目・$2通目').replace(/^今回\.(\d+)$/,'今回の$1通目');
 return '<div class="proof"><b>'+safe(when)+'に言ったこと</b>「'+safe(proof.text)+'」</div>'
}
function checking(){
 const last=s.chats.at(-1);
 return last?.kind==='ask'&&(last.feedback?.good||last.problem==='place'||last.generated)
}
function form(){
 const follow=s.chats.length>0;
 const finalReply=s.chats.length===2||s.chats.at(-1)?.problem==='lossCause';
 return (follow?'<div class="mine">'+safe(s.chats.at(-1).text)+'</div>'+quote(s.chats.at(-1))+feedback(s.chats.at(-1)):
 `<div class="tray"><h2>言い訳カード${daily?'':' <small>'+s.hand.length+'枚</small>'}</h2>${daily?'<small>全員同じ5枚</small>':btn('roll',icon('cards',18)+(s.hand.length===8?'1枚交換':'1枚補充'),'mini')}</div>
 <div class="hand">${chips()}</div>${handHint}
`)+
 `
<div class="write"><textarea id="line" aria-describedby="${follow?'':'handHint '}safetyWarning" aria-label="あなたの返事" rows="2" maxlength="100" placeholder="${follow?'返事を書く…':'言い訳を書く…'}"></textarea><div class="inputfoot">${follow?'<b>'+(finalReply?'最後の回答・手札不要':'手札は不要です')+'</b>':''}<span class="count" id="limit"></span></div></div>
 ${safetyFeedback}
 <button class="cta" type="button" id="send" data-do="send" disabled>${follow?(checking()?'質問に答える':'弁明する'):'言い訳する'}</button>`
}
function outcome(){
 if(daily)return dailyOutcome();
 const r=s.last;
 const details='<div class="mine">'+safe(s.chats.at(-1).text)+'</div>'+quote(r)+feedback(r);
 if(r.kind==='no')return reportView()+btn('start','もう一度挑戦する','cta replay')+
  momentButton(s.archive.length-1)+'<section class="ending"><p>'+roles[scenes[s.scene][0]]+'「'+safe(r.reply)+'」</p>'+details+
  btn('archive',icon('book')+'言い訳を振り返る','cta gold')+'</section>';
 return wordBadge(successWords(s.archive.at(-1)))+details+btn('next','次のお題へ','cta')+momentButton(s.archive.length-1)
}
function render(){
 const previous=$('line');
 const selection=previous&&previous.value===draft?[previous.selectionStart,previous.selectionEnd]:null;
 composing=false;
 const [who]=scenes[s.scene],reply=s.chats.length?s.chats.at(-1).reply:opening(s),phase=s.last?.kind||'ask';
 const follow=s.chats.length;
 root.innerHTML=`<header><h1><button type="button" aria-label="ホーム" data-party="home">${gameLogo}</button></h1><div class="row">${btn('sound',icon(s.mute?'mute':'sound'),'','aria-label="効果音" aria-pressed="'+(!s.mute)+'"')}${btn('help',icon('help'),'','aria-label="遊び方"')}${btn('menu',icon('gear'),'','aria-label="設定"')}</div></header>
 ${daily?dailyStats():`<div class="stats"><b>${icon('star',17)} <em>${s.round}</em> 連続成功</b><span>自己ベスト　${s.best}回</span></div>`}
 ${phase==='no'&&!daily?'':`<section class="scene">${sceneArt(who,false,phase==='ok')}<div class="speech ${reply.length>29?'long':''}" aria-live="polite"><b>${roles[who]}</b><p>${safe(reply)}</p></div></section>
 ${follow?'<div class="turn '+phase+'"><span>'+(phase==='ok'?'言い訳成功！':phase==='no'?'言い訳失敗！':s.chats.at(-1).problem==='lossCause'?'追及はこの1回だけ':(checking()?'確認':'追及')+'　'+follow+' / 2')+'</span>'+btn('chat','今回の会話')+'</div>':''}`}
 <section class="wrap">${s.last?outcome():form()}</section>

 ${canSave?'':'<div class="hint wrap">この環境では保存できません。</div>'}`;
 if($('line')){$('line').value=draft;if(selection)$('line').setSelectionRange(...selection);sync()}
 if(phase==='no'&&!daily)prepareReport()
}
function modal(title,body){
 panel.innerHTML='<div class="sp"><h2 id="pTitle">'+title+'</h2>'+btn('close',icon('close'),'close','aria-label="閉じる"')+'</div>'+body;
 if(!panel.open)panel.showModal();panel.scrollTop=0
}
function logView(entry){
 const index=s.archive.indexOf(entry);
 return '<section class="archive"><h3>'+entry.n+'問目　'+roles[entry.role]+'</h3>'+wordBadge(successWords(entry))+'<p>'+safe(entry.q)+'</p>'+entry.lines.map(x=>'<div class="mine">'+safe(x.text)+'</div><p>'+safe(x.reply)+'</p>'+quote(x)+feedback(x)).join('')+(index>=0?momentButton(index):'')+'</section>'
}
function help(){
 modal('遊び方',`<h3>手札の言葉で言い訳しよう</h3>
 <p>手札の言葉を1つ以上入れてください。入力すると、使うカードにチェックがつきます。複数あるときは一番長い言葉を、同じ長さなら手札の先頭に近い1枚を使います。「鍵盤」の一部は「鍵」に数えません。</p>
 <p>最初の返事で手札の言葉を2つ以上つなげて成功すると「2語で成功！」と表示。単語だけの列挙や同じ言葉の繰り返しは数えません。消費は1枚、得点は同じです。</p>
 <p>暴言や差別、性的な嫌がらせにあたる表現は送れません。警告が出たら言い換えてください。</p>
 <p>カードは全${deck.length.toLocaleString('ja-JP')}語、お題は全${scenes.length.toLocaleString('ja-JP')}問。ひとりで遊ぶときは毎回ランダムです。</p>
 <h3>今日のお題</h3><p>日本時間の午前0時に更新。全員同じお題と5枚で何度でも挑戦できます。手札の交換や補充はできません。ひとりプレイの連続記録には影響しません。</p>
 <h3>聞き返されたら</h3><p>手札なしで2回まで回答できます。同じ相手は前の話を覚えています。食い違いを指摘されたら、事情の変化を説明しましょう。</p>
 <h3>何回続けられる？</h3><p>使った1枚は次のお題で自動補充。残りは持ち越せます。8枚までは自由に補充でき、8枚になったら1枚ずつ交換できます。</p>
 <details><summary>判定と称号について</summary><p>ひとりプレイと今日のお題は端末内で、友達対戦はサーバーで判定します。複雑な表現は誤判定することがあります。称号は成功数と返答の回数、追及を切り抜けた回数で決まります。話題は1問につき1回集計し、称号には影響しません。</p></details>
 ${btn('close','閉じる','cta gold')}`)
}
function judgeLabel(){
 const j=s.judgments.at(-1);
 if(!j)return engine;
 return j.generated?j.engine:'軽量AI'
}
function stats(){
 const n=s.judgments.length,ms=s.judgments.reduce((a,b)=>a+b.ms,0),gen=s.judgments.filter(x=>x.generated).length;
 modal('判定記録',`<div class="facts">${[['判定回数',n+'回'],['追加質問',s.judgments.filter(x=>x.kind==='ask').length+'回'],['平均の処理時間',n?(ms/n/1000).toFixed(3)+'秒':'未計測'],['外部AIのAPI利用料','0円']].map(([k,v])=>'<div class="sp"><span>'+k+'</span><b>'+v+'</b></div>').join('')}</div>
 <p>${engine==='軽量AI'?'この版は端末内で学習済みの短文分類モデルを動かし、話題・矛盾のルールと定型文を併用します。':'端末の生成AIと軽量AIを併用。生成した返事を採用した回数は'+gen+'回。生成できない場合や根拠を検証できない場合は、軽量AIで続けます。'}</p>
 ${n?'<p>直近の返事　'+judgeLabel()+' ／ '+(s.judgments.at(-1).ms/1000).toFixed(3)+'秒</p>':''}
 <p class="note">今回のプレイだけを集計。処理時間に演出の待ち時間は含みません。外部AIへ発言は送りません。</p>${btn('close','閉じる','cta gold')}`)
}
async function generate(input){
 if(native)return native.postMessage(JSON.stringify(input));
 if(window.qwenLocal){
  const r=await fetch('/judge',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(input)});
  if(!r.ok)throw Error();return r.json()
 }
}
async function send(){
 if(waiting||s.last||!$('line')||$('send').disabled)return;
 const t=draft.trim(),w=chosen();if(!t||safetyWarning(t)||(!s.chats.length&&!w))return;

 const started=performance.now();
 waiting=true;root.inert=true;$('line').blur();$('send').textContent='返事を考え中…';$('send').disabled=true;
 playSound([420,530]);
 try{
  let final=guide(s,t,w),which='軽量AI';
  if(!daily&&engine!=='軽量AI'&&!final.proof&&!final.resolved&&!final.incomplete&&final.problem!=='lossCause'){
   let timeout;
   try{
    const r=await Promise.race([generate(payload(s,t,w)),new Promise((_,reject)=>timeout=setTimeout(()=>reject(Error()),30000))]);
    if(r){which=engine;final=combine(s,final,r)}
   }catch{}finally{clearTimeout(timeout)}
  }
  const took=performance.now()-started;
  await new Promise(resolve=>setTimeout(resolve,Math.max(0,390-took)));
  const first=!s.chats.length,begin=first&&s.round===0;
  commit(s,t,w,final,which,took);
  trialCount('answer',first?'questions':'',begin?(daily?'today':'solo'):'',final.kind==='ask'?'follow':final.kind==='ok'?'won':'lost');
  draft='';save();render();window.scrollTo(0,0);
  playSound(final.kind==='ok'?[523,659,784]:final.kind==='ask'?[440,390]:[330,260,165]);
 }finally{waiting=false;root.inert=false;sync()}
}
function draw(drop){
 const w=roll(s,drop);if(!w)return;
 save();render();root.querySelector('.hand').lastElementChild.classList.add('spin');playSound([330,440,554,660])
}
function soundToggle(){
 return icon(s.mute?'mute':'sound',21)+'効果音<span class="soundState">'+(s.mute?'オフ':'オン')+'</span><span class="track" aria-hidden="true"></span>'
}
function toggleSound(){
 s.mute=!s.mute;
 if(daily)daily.solo.state.mute=s.mute;
 try{localStorage.setItem(muteKey,s.mute?'1':'0')}catch{say('効果音の設定を保存できませんでした。')}
 const shortcut=root.querySelector('[data-do=sound]'),toggle=$('soundSwitch');
 if(shortcut){
  shortcut.innerHTML=icon(s.mute?'mute':'sound');shortcut.setAttribute('aria-pressed',String(!s.mute))
 }
 if(toggle){
  toggle.innerHTML=soundToggle();toggle.setAttribute('aria-checked',String(!s.mute))
 }
 playSound([520,624])
}
const roomHost='https://uso-battle-r39x.auralblackbird32.chatgpt.site';
function serviceLinks(){
 return '<nav class="serviceLinks"><a href="/games/about/">お問い合わせ</a><a href="/games/privacy/">プライバシー</a><a href="'+roomHost+'/terms" target="_blank" rel="noopener noreferrer">対戦ルール</a></nav>'
}
function settings(){
 const home=!!root.querySelector('.front');
 const row=(id,key,text)=>btn(id,icon(key,20)+text,'settingRow');
 modal('設定',`<div class="settings">
  <div class="settingGroup">
   ${btn('sound',soundToggle(),'settingRow','id="soundSwitch" role="switch" aria-label="効果音" aria-checked="'+(!s.mute)+'"')}
   ${!daily&&s.archive.length?row('history','book','言い訳を振り返る'):''}
   ${home&&trialRead().days?row('trial','cards','試遊レポート'):''}
   ${daily?row('dailyLink','share','今日のお題のリンクをコピー'):''}
   ${!home&&!daily?row('stats','cards','判定の詳細')+row('restart','replay','最初から遊ぶ'):''}
  </div>
  ${home?'':'<button type="button" class="cta gold" data-party="home">ホームに戻る</button>'}
  ${btn('erase',icon('trash',19)+'プレイデータをリセット','resetLink')}
  ${serviceLinks()}
 </div>`)
}
function confirmReset(){
 modal('リセットしますか？',`<div class="confirmReset">
  <p>この端末の自己ベスト、手札、会話履歴、試遊の集計、「今日のお題」の進み具合を消去します。<strong>元に戻せません。</strong></p>
  <p>効果音の設定と対戦部屋の情報は残ります。</p>
  ${btn('cancelReset','キャンセル','cta gold')}
  ${btn('clear','リセットする','cta')}
 </div>`);
 panel.querySelector('[data-do=cancelReset]').focus({preventScroll:true})
}
function resetPlayData(){
 const home=!!root.querySelector('.front'),wasDaily=!!daily,mute=s.mute;
 try{
  localStorage.removeItem(trialKey);
  localStorage.removeItem(dailyKey);
  localStorage.removeItem(storageKey);
  if(mute)localStorage.setItem(muteKey,'1');
 }catch{
  modal('リセットできませんでした','<p>この端末の保存領域を確認してください。</p>'+btn('close','閉じる','cta gold'));
  return
 }
 panel.close();leaveDaily();resultFile=null;
 s=fresh();s.mute=mute;soloStarted=false;draft='';canSave=true;
 if(home)partyUI.home();
 else if(wasDaily)beginDaily(true);
 else{soloStarted=true;render();window.scrollTo(0,0)}
 say('プレイデータをリセットしました')
}
function act(id){
 if(waiting)return;
 if(/^style[012]$/.test(id)&&s.last?.kind==='no'){
  const choice=Number(id.at(-1));
  if(choice===(s.cardStyle||0))return;
  trialCount('design');s.cardStyle=choice;save();
  const wrap=root.querySelector('.report');
  wrap.outerHTML=reportView();
  root.querySelector('[data-do='+id+']').focus({preventScroll:true});prepareReport();return
 }
 if(/^moment[0-9]+$/.test(id))return previewMoment(+id.slice(6));
 if(id==='dailyLink')return copyDailyLink();
 if(daily&&id==='dailyRetry'){panel.close();return beginDaily(true)}
 if(id==='share'||id==='save')return useReport(id);

 if(id==='close')return panel.close();
 if(id==='trial')return trialView();
 if(id==='copyTrial')return copyTrial();
 if(id==='stats')return stats();
 if(id==='help')return help();
 if(id==='chat')return modal('今回の会話',logView({n:s.round+(s.last?.kind==='ok'?0:1),scene:s.scene,role:scenes[s.scene][0],q:opening(s),lines:s.chats}));
 if(id==='archive'&&s.last?.kind==='no')return modal('言い訳の記録',s.archive.slice().reverse().map(logView).join('')+btn('close','閉じる','cta gold'));
 if(id==='menu'||id==='cancelReset')return settings();
 if(id==='history')return modal('言い訳を振り返る',s.archive.slice().reverse().map(logView).join('')+btn('menu','設定に戻る','cta gold'));
 if(id==='restart')return modal('最初から遊びますか？','<p>今の会話と手札は消えます。自己ベストは残ります。</p>'+btn('start','最初から遊ぶ','cta')+btn('close','キャンセル','quiet'));
 if(id==='erase')return confirmReset();
 if(id==='clear')return resetPlayData();
 if(id==='sound')return toggleSound();
 if(id==='next'){next(s);draft='';save();render();window.scrollTo(0,0);return}
 if(id==='start'){
  panel.close();s=replay(s);draft='';save();render();window.scrollTo(0,0);return
 }
 if(id==='roll'){
  if(s.hand.length===8)return modal('どれを手放す？','<p>今の手札は上限の8枚です。選んだ1枚を新しい単語と交換します。</p><div class="hand">'+chips(true)+'</div>'+btn('close','キャンセル','cta gold'));
  return draw(-1)
 }
 if(id.startsWith('drop')){panel.close();return draw(+id.slice(4))}
 if(id==='send')return send()
}
document.addEventListener('compositionstart',e=>{if(e.target.id==='line'){composing=true;sync()}});
document.addEventListener('compositionend',e=>{if(e.target.id==='line'){composing=false;draft=e.target.value;sync()}});
document.addEventListener('input',e=>{if(e.target.id==='line'){draft=e.target.value;sync()}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(b)act(b.dataset.do)});
