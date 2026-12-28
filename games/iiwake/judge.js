// Multinomial logistic regression on 1–4 character n-grams. Weights trained by train/train.py.
const norm=x=>x.normalize('NFKC').replace(/[。、\s！？!?]/gu,'');
function classify(sentence){
 const text=norm(sentence),seen=new Set(),scores=model.labels.map(()=>0);
 let sum=0;
 for(let i=0;i<text.length;i++)for(let n=1;n<=4&&i+n<=text.length;n++){
  const token=text.slice(i,i+n),row=model.weights[token];
  if(!Array.isArray(row)||seen.has(token))continue;
  seen.add(token);const w=[0,.68,1.18,1.25,1.15][n];sum+=w*w;
  row.forEach((v,j)=>scores[j]+=v*w/100)
 }
 const best=Math.max(...scores),label=model.labels[scores.indexOf(best)],strength=best/Math.sqrt(sum||1);
 return {label:strength<1.08?'other':label,strength};
}
const roles=['黒田部長','大家さん','母さん','同僚の美咲','親友のユウ','町内会長'];
const scenes=[
 [0,'今朝はどうして遅れたんだ？','late'],
 [4,'昨日、電話したのに出なかったよね。何してたの？','phone'],
 [0,'昼の打ち合わせ、君だけ来なかったな。何があった？','absent'],
 [3,'私が頼んだ資料、まだ届いてないよ。どうしたの？','task'],
 [2,'昨日は帰りがずいぶん遅かったね。何してたの？','late'],
 [1,'昨日の点検、約束の時間にいなかったわね。どうしたの？','absent'],
 [5,'今朝の町内清掃、来られなかった理由を聞いてもいいかね？','absent'],
 [4,'駅前でずっと待ってたんだけど。どうして遅れたの？','late'],
 [0,'午前中、何回も連絡したぞ。なぜ折り返さなかった？','phone'],
 [2,'買い物をお願いしたのに、手ぶらで帰ってきたの？','task'],
 [3,'さっき会議から急に抜けたよね。何かあったの？','absent'],
 [1,'管理室からの電話に、どうして出てくれなかったの？','phone'],
 [5,'回覧板、君のところで止まっているようだね。どうしたんだい？','task'],
 [4,'昨日のライブ、楽しみにしてたのに来なかったね。なんで？','absent'],
 [0,'研修会場まで、今日はずいぶん時間がかかったな。何があった？','late'],
 [3,'昨日、メッセージに返事がなかったけど、大丈夫？','phone'],
 [2,'家族の集まりに顔を出せなかった理由、聞かせて。','absent'],
 [5,'祭りの準備に遅れたのは、どうしてだい？','late']
];
// Background information for the optional local model.
const relations=['直属の上司','アパートの大家','あなたの母親','同じチームの同僚','学生時代からの親友','近所の町内会長'];
const situations=[
 '朝のオフィスで、30分の遅刻。',
 '昨夜の電話に出ず、翌朝に再会。',
 '昼の会議を欠席。部長の席に呼ばれた。',
 '会議の直前なのに、資料が未送信。',
 '昨夜は帰宅が深夜になり、朝食の席で聞かれた。',
 '昨日の部屋の点検をすっぽかし、廊下で鉢合わせた。',
 '町内清掃を欠席。昼に近所の人と顔を合わせた。',
 '駅前の待ち合わせに遅れて、友達を待たせた。',
 '午前中の着信に折り返さないまま午後になった。',
 '夕飯の買い物を頼まれたのに、手ぶらで帰宅した。',
 '会議の途中で席を立ち、同僚に声をかけられた。',
 '昨夜の管理室からの着信に出ないまま、朝になった。',
 '預かった回覧板を数日間、次の家へ回していない。',
 '一緒に行く約束だった昨夜のライブを欠席した。',
 '社外研修の日。会場に着いたのは開始後だった。',
 '昨日届いた仕事の連絡に、今朝まで返信しなかった。',
 '週末の家族の集まりに、あなたは顔を出さなかった。',
 '町内の祭り会場。集合時刻を過ぎて到着した。'
];
const aliases={祖母:['おばあちゃん'],父:['お父さん','父親'],鍵:['かぎ','カギ'],犬:['いぬ','イヌ','わんこ'],猫:['ねこ','ネコ'],財布:['サイフ','さいふ'],子供:['子ども','こども'],スマホ:['携帯','スマートフォン'],友達:['友だち','友人'],走る:['走った','走って','走り'],鞄:['かばん','カバン'],眼鏡:['メガネ','めがね'],母:['お母さん','母親'],電車:['でんしゃ'],バナナ:['ばなな']};
// Match full words. A valid surface may itself span several Japanese segments
// (e.g. お/ばあちゃん and 走/っ/た). Preserve punctuation and whitespace.
const segmenter=typeof Intl!=='undefined'&&Intl.Segmenter
 ?new Intl.Segmenter('ja',{granularity:'word'}):null;
const surfaces=w=>[w,...(aliases[w]||[])];
const normalizeWords=t=>t.normalize('NFKC').replace(/[\u200b-\u200d\ufeff]/g,'');
let previousText,edges;
function wordEdges(t){
 if(t!==previousText){
  edges=new Set([0,t.length]);
  if(segmenter){
   for(const part of segmenter.segment(t))edges.add(part.index)
  }else{
   // Conservative fallback on older browsers without Japanese word segmentation.
   const group=c=>/[一-龯々]/.test(c)?1:/[ァ-ヺー]/.test(c)?2:0;
   for(let i=1;i<t.length;i++){
    if(!group(t[i])||group(t[i])!==group(t[i-1]))edges.add(i)
   }
  }
  previousText=t
 }
 return edges
}
// Guard against a short face being part of a different card, even if the
// device splits that longer noun into multiple word segments.
const nestedFaces=new Map();
const faces=new Set(deck.flatMap(surfaces));
for(const longer of deck)for(let i=0;i<longer.length;i++)for(let j=i+1;j<=longer.length;j++){
 const face=longer.slice(i,j);
 if(longer===face||!faces.has(face))continue;
 if(!nestedFaces.has(face))nestedFaces.set(face,[]);
 nestedFaces.get(face).push([longer,i])
}
function matches(w,t,accept){
 if(!w||!t)return false;
 const value=normalizeWords(t);
 return surfaces(w).some(k=>{
  for(let i=value.indexOf(k);i!==-1;i=value.indexOf(k,i+1)){
   const end=i+k.length;
   // Keep these distinctions even when a device uses a different dictionary.
   if(w==='鍵'&&value[end]==='盤')continue;
   if(w==='車'&&/[電転急動列]/.test(value[i-1]||''))continue;
   if(w==='母'&&/[祖伯叔]/.test(value[i-1]||''))continue;
   if(nestedFaces.get(k)?.some(([whole,offset])=>i>=offset&&value.startsWith(whole,i-offset)))continue;
   const points=wordEdges(value);
   if(points.has(i)&&points.has(end)&&(!accept||accept(i,end)))return true;
  }
  return false;
 });
}
// Optional recognition only. No change to the judge, hand economy or duel points.
function linkedWords(hand,t,primary){
 if(!primary)return [];
 const text=normalizeWords(t),hits=[];
 // Use the same whole-word matches as the card check. Require a link into
 // the sentence so a standalone card list at the end doesn't earn a badge.
 let statements=claims(text.split(/ちなみに|ところで|そういえば|キーワード[は：:]|使用カード/)[0]);
 const found=hand.filter(w=>matches(w,text));
 if(found.length<2)return [];
 const spellings=found.flatMap(surfaces).sort((a,b)=>b.length-a.length);
 statements=statements.filter(part=>{
  let rest=part;
  for(const term of spellings)rest=rest.replaceAll(term,'');
  return !/^(?:と|や|も|は|が|だけ|です|でした|の|それと|あと|そして|[・\s])*$/.test(rest)
 });
 for(const w of found.sort((a,b)=>b.length-a.length)){
  if(tacked(text,w))continue;
  for(let n=0;n<statements.length;n++){
   const part=statements[n];
   const hit=matches(w,part,(start,end)=>{
    if(!/^(?:を|で|が|の|に|と|は|へ|から|まで|も|しか|さえ|なら|中に|中で|だけ|や).+/.test(part.slice(end)))return false;
    if(hits.some(h=>h.n===n&&start<h.end&&end>h.start))return false;
    hits.push({w,n,start,end});return true
   });
   if(hit)break
  }
 }
 return hits.length>1&&hits.some(h=>h.w===primary)?hits.sort((a,b)=>a.n-b.n||a.start-b.start).map(h=>h.w):[]
}
const choose=a=>a[Math.floor(Math.random()*a.length)];
function fresh(previous){
 const state={hand:[],round:0,best:0,archive:[],seen:previous?.seen?.slice()||[],dealt:previous?.dealt?.slice()||[],chats:[],turns:0,judgments:[],last:null};
 state.scene=pickScene(state);
 replenish(state);return state
}
function replay(previous){
 const state=fresh(previous);
 state.best=previous.best;state.mute=previous.mute;state.cardStyle=previous.cardStyle;
 return state
}
// Replenish only between rounds. Keep extra cards up to the existing eight-card limit.
function replenish(s,spent=''){
 const target=Math.min(8,Math.max(5,s.hand.length+(spent?1:0)));
 while(s.hand.length<target){
  const w=pickCard(s,spent);
  s.hand.push(w)
 }
}
// Read older local saves defensively. A broken record must never leave the game unplayable.
function restoreGame(raw){
 const state=fresh();
 if(!raw||typeof raw!=='object')return state;
 if(Number.isSafeInteger(raw.best)&&raw.best>=0)state.best=raw.best;
 state.mute=!!raw.mute;
 if(Number.isInteger(raw.cardStyle)&&raw.cardStyle>=0&&raw.cardStyle<=2)state.cardStyle=raw.cardStyle;
 if(!Array.isArray(raw.hand))return state;
 const hand=[...new Set(raw.hand.filter(w=>deck.includes(w)))].slice(0,8);
 const intactLine=l=>l&&typeof l.text==='string'&&typeof l.reply==='string'&&['ask','ok','no'].includes(l.kind)&&
  (!l.proof||typeof l.proof.id==='string'&&typeof l.proof.text==='string');
 const intactEntry=x=>x&&Number.isInteger(x.role)&&roles[x.role]&&typeof x.q==='string'&&Number.isSafeInteger(x.n)&&Array.isArray(x.lines)&&x.lines.length&&x.lines.every(intactLine);
 if(!Number.isInteger(raw.scene)||!scenes[raw.scene]||!Array.isArray(raw.chats)||!raw.chats.every(intactLine)||
    !Array.isArray(raw.archive)||!raw.archive.every(intactEntry)||!Number.isSafeInteger(raw.round)||raw.round<0||
    raw.round!==raw.archive.filter(x=>x.won).length)return state;
 const last=raw.chats.at(-1);
 if(raw.chats.length>3||(last&&last.kind==='ask'&&raw.chats.length>2)||
    (!!last&&last.kind!=='ask')!==!!raw.last||raw.last&&raw.last.kind!==last.kind)return state;
 state.dealt=Array.isArray(raw.dealt)?raw.dealt.filter(w=>deck.includes(w)):hand.slice();
 state.scene=raw.scene;state.archive=raw.archive;state.chats=raw.chats;state.round=raw.round;
 state.best=Math.max(state.best,state.round);state.last=raw.last?last:null;
 state.hand=hand;
 state.seen=Array.isArray(raw.seen)?raw.seen.filter(i=>Number.isInteger(i)&&scenes[i]):[];
 if(!state.seen.includes(state.scene))state.seen.push(state.scene);
 state.judgments=Array.isArray(raw.judgments)?raw.judgments.filter(j=>j&&Number.isFinite(j.ms)):[];
 state.turns=raw.archive.reduce((total,x)=>total+x.lines.length,0)+(state.last?0:state.chats.length);
 resume(state);
 return state
}
function resume(s){
 delete s.elapsed;delete s.draws;
 delete s.refills;
 if(!s.last&&!s.chats.length&&s.hand.length<5)replenish(s);
 // Update old auto-generated feedback on an open turn and in its transcript.
 // Preserve the original verdict, the streak, and all player answers.
 function refreshFeedback(lines,scene){
  if(!Number.isInteger(scene)||!scenes[scene])return;
  lines.forEach((line,i)=>{
   if(!line.feedback||line.generated)return;
   if(line.denial||line.feedback.title==='引っかかった点'||line.feedback.hint==='何が作業を止めたのか、順番に話そう。'){
    if(line.denial&&line.kind==='ask')line.reply='じゃあ、'+missingReason(scene);
    line.feedback=explainTurn({scene,chats:lines.slice(0,i)},line.text,line.word,line)
   }
  })
 }
 refreshFeedback(s.chats,s.scene);
 for(const entry of s.archive)refreshFeedback(entry.lines,entry.scene);
 const last=s.chats.at(-1);
 if(last&&!last.feedback&&last.problem!=='delay'){
  last.feedback=explainTurn({...s,chats:s.chats.slice(0,-1)},last.text,last.word,last);
  if(s.last)s.last.feedback=last.feedback;
 }
 // A save from the old version can be parked on the retired waiting-time question.
 if(!s.last&&s.chats.at(-1)?.problem==='delay'){
  const line=s.chats.at(-1);
  line.reply='もう一つだけ、その時の状況を教えてくれる？';
  line.problem='explain';line.feedback={title:'状況の確認',text:'引き直しのペナルティはなくなりました。',hint:'そのときの状況を自由に補足しよう。'};
 }
}
function next(s){
 if(s.last?.kind!=='ok')return;
 s.scene=pickScene(s);
 replenish(s,s.chats[0]?.word);
 s.last=null;s.chats=[];
}
// Bring back a listener's own memory in the dialogue. Keep the actual question in the bubble.
const shortQuestions=['今朝はなぜ遅刻した？','昨日はなぜ電話に出なかったの？','昼の打ち合わせ、なぜ来なかった？','頼んだ資料はどうしたの？','昨日はなんで帰りが遅かったの？','点検の時、どこにいたの？','今朝の清掃はどうしたんだい？','駅前の待ち合わせ、なぜ遅れたの？','今朝はなぜ折り返さなかった？','頼んだ買い物はどうしたの？','会議から抜けたのはどうして？','管理室の電話、なぜ出なかったの？','回覧板、なぜ止まってるんだい？','昨日のライブ、なぜ来なかったの？','研修にはなぜ遅れた？','昨日はなんで返信できなかったの？','家族の集まり、なぜ休んだの？','祭りの準備、なぜ遅れたんだい？'];
function opening(s){
 const [who,q]=scenes[s.scene];
 if(!shortQuestions[s.scene])return q;
 const past=s.archive.filter(x=>x.role===who&&x.won&&x.n<=s.round);
 const first=past.at(-1)?.lines[0],w=first?.word;
 if(past.length%2!==1||!deck.includes(w)||!claims(first.text).some(t=>matches(w,t)))return q;
 const lead=['前は「語」の話だったな。','前は「語」の話だったわね。','前は「語」の話だったね。','前に「語」の話をしてたよね。','前は「語」の話だったよね。','前は「語」の話だったね。'][who];
 return lead.replace('語',w)+shortQuestions[s.scene]
}
function roll(s,drop=-1){
 if(s.last||s.chats.length)return;
 if(s.hand.length>=8&&(!Number.isInteger(drop)||drop<0||drop>=s.hand.length))return;
 const card=pickCard(s);
 if(s.hand.length>=8){if(drop<0||drop>=s.hand.length)return;s.hand.splice(drop,1)}
 s.hand.push(card);return card;
}
// Count only asserted events. Keep negative ownership statements for the separate fact checker.
function clauses(line){
 return normalizeWords(line).replace(/「[^」]*」(?:って|と)(?:聞|言|書|読|話)|『[^』]*』/g,' ')
  .replace(/((?:では|じゃ)(?:なくて?|なかったけど)|(?:ません|ない|なかった)(?:でした)?(?:が|けど|けれど|ので|から)|(?:ました|だった|した|れた)(?:が|けど|けれど)|(?:でしたが|だけど|だけれど))(?=.)/g,'$1、')
  .split(/[、。！？!?\n,]/u)
  .map(x=>x.trim()).filter(Boolean)
}
const directDenials=[
 /(?:では|じゃ)(?:な|ありませ)|わけ(?:で|じゃ|は)|関係(?:が|は)?(?:ない|なく|ありません)|無関係/,
 /(?:寝坊|二度寝|寝落ち|入院|脱走|遅延|運休|故障|発熱|残業|紛失|遅刻|パンク|水没)(?:は|を|も)?(?:して(?:い)?(?:な|ません)|し(?:な|ません)|(?:して)?おらず|(?:が|は)?ありませ|(?:が|は)?な(?:い|かっ|く))/,
 /(?:遅れ|忘れ|なくし|落とし|壊れ|逃げ|切れ|寝過ごし|止まっ|長引い)(?:て(?:は)?(?:い|おり)?)?(?:ません|な(?:い|く|かった))|(?:遅れ|忘れ|逃げ|壊れ)ず/,
 /(?:頭痛|腹痛|熱|遅延|渋滞|事故)(?:が|は|も)(?:ない|なかった|ありませ)|(?:寝坊|遅延|入院|故障|残業|遅刻|紛失|事故|忘れ物)(?:は)?(?:せず|せぬ|もせず)/,
 /(?:道が|電車が)(?:混んで|遅れて)(?:いない|いません)|(?:止まらな|切れな|壊れな|逃げな)(?:かった|い)|(?:風邪|寝坊|遅延|入院|頭痛|渋滞|遅れた|逃げた|忘れた)(?:の)?(?:せい|ため)?でもな/,
 /(?:閉まっ|売り切れ|詰まっ|超え)(?:て(?:い|は|はい)?)?(?:なかった|ない|いません|ません)|(?:送信エラー|通信障害|紙詰まり)(?:は|が)?(?:なかった|ない|起きていない|ありません)/
];
const denials=[...directDenials,
 /(?:もし|仮に).+(?:なら|たら)|という(?:夢|映画|例|冗談|設定)|(?:した|だった|遅れた|逃げた)らしい/
];
function claims(line){
 return clauses(line).filter(t=>!denials.some(re=>re.test(t)))
}
const attr=[
 ['solo',/ひとりっ子|一人っ子|兄弟(なんて|は|が)?いな|きょうだいはいな/],
 ['sib',/(?:兄|姉|弟|妹)(?:を|は|が|と|に|の|も|から|なんで|だよ)/],
 ['walk',/徒歩で通勤|徒歩通勤|歩いて通勤|会社まで徒歩|(?:普段|いつも).{0,5}歩いて会社/],
 ['rail',/電車(が|で|の|に|通勤|を)|電車遅延|満員電車/],
 ['noPet',/(?:犬|ペット)(?:を|は|が|も)?(?:飼って(?:い)?(?:な|ません)|いません|いない)/],
 ['pet',/愛犬|飼い犬|うちの犬|自分の犬|犬を飼って(?:る|い[るま])|飼って(?:いる|る)犬/],
 ['cat',/愛猫|飼い猫|うちの猫|自分の猫|猫を飼って(?:る|い[るま])|飼って(?:いる|る)猫/],
 ['noCat',/(?:猫|ペット)(?:を|は|が|も)?(?:飼って(?:い)?(?:な|ません)|いません|いない)/],
 ['noPhone',/スマホ(?:なんて|は|を|も)?(?:持って(?:い)?(?:な|ません)|持たな|所有していな)/],
 ['phone',/(?:私|僕|自分|俺)のスマホ|スマホ(?:の充電|を(?:家に|自宅に)?(?:忘れ|落と|なく)|が(?:壊れ|水没))/],
 ['remote',/完全在宅|フルリモート|出社することはな/],
 ['office',/毎日(?:会社に|オフィスに)?出社|毎朝出勤|毎日.{0,5}通勤/],
 ['alone',/一人暮らし|独り暮らし|一人で住んで/],
 ['family',/実家暮らし|親と同居|母と同居|家族と住んで/],
 ['noCar',/免許[はがをも]*(持って)?(い?な|取ってな)/],
 ['driver',/(?:^|[^転電列])車を運転|自動車を運転|マイカーで出勤/]
];
function tags(line){
 const tags=new Set();
 for(const part of claims(line)){
  if(/(?:昔|かつて|子供の頃|子どもの頃|学生時代|以前は|昔は|前職|だった頃|の時代|今は違)|(?:に|と)言われ|って言って|と聞いた|という話|ならば|としたら/.test(part))continue;
  for(const k of clauseTags(part))tags.add(k)
 }
 return [...tags]
}
function clauseTags(part){
 const other='(?:友達|友だち|友人|親戚|知人|同僚|上司|部長|先生|彼氏|彼女|家族|親|父|母|両親|祖父|祖母|兄|姉|弟|妹|お母さん|お父さん|隣の人|近所の人|[一-龯ぁ-んァ-ヶ]{1,6}さん)';
 const person=new RegExp(other+'(?:が|は|も)').test(part);
 const txt=norm(part)
  .replace(new RegExp('(?:'+other+'|近所|隣|実家|会社|職場)の(?:飼って(?:いる|る)|飼い|愛)?(?:犬|猫|スマホ|兄|姉|弟|妹|ペット)','g'),'他人のもの')
  .replace(/祖母|祖父|従兄弟|従姉妹|従兄|従弟|従姉|従妹|義兄|義姉|義弟|義妹/g,'親戚');
 const ids=attr.filter(([id,re])=>re.test(txt)).map(x=>x[0]);
 for(const [animal,name] of [['犬','Dog'],['猫','Cat']]){
  if(new RegExp('初めて.{0,8}'+animal+'を.{0,4}(飼|迎え|引き取)|'+animal+'を初めて(飼|迎え|引き取)|'+animal+'を飼うのは初めて|初めて飼う'+animal).test(txt)
    &&!/(友人|友達|知人|親戚|妹|弟|兄|姉|隣の人)(が|は)/.test(txt))ids.push('first'+name);
 }
 return ids.filter(id=>{
  if(person&&id!=='sib'&&id!=='solo')return false;
  if(id==='solo'&&person&&!/兄弟(?:が|は|も)いな/.test(txt))return false;
  if(id==='sib'&&/(?:兄|姉|妹|弟)(?:は|が|も)(?:いな|いません)|一人っ子|ひとりっ子|兄弟はいな/.test(txt))return false;
  if(id==='rail'&&/(?:電車の(?:中|駅|写真|音|本|模型)|電車に(?:乗ら|乗っていな)|電車で(?:はな|来たわけでは)|徒歩で|踏切|線路|通行止め|送迎|見送り|駅まで迎え)/.test(txt))return false;
  if(id==='driver'&&/運転(?:して(?:い)?(?:ない|ません)|しな|しません|しない)|運転を頼|運転して(?:もら|くれ)/.test(txt))return false;
  if((id==='alone'||id==='family'||id==='office'||id==='remote'||id==='walk')&&/(?:していな|してな|しません|してません|していません|やめた|を辞め|解消した|していた頃)/.test(txt))return false;
  if((id==='noPhone'||id==='noCar')&&/持って(?:い)?な(?:いと|かった)|家に忘れ|手元に|持たないで|持っていない時/.test(txt))return false;
  if((id==='firstDog'||id==='firstCat')&&/飼(?:わない|っていない|うつもりはない)|迎えない/.test(txt))return false;
  return !(id==='cat'&&ids.includes('noCat'))&&!(id==='phone'&&ids.includes('noPhone'))&&!(id==='pet'&&ids.includes('noPet'))
 })
}
const conflicts=[
 ['solo','sib','一人っ子と、きょうだいの話が食い違ってる。どういうこと？',/義理|いとこ|従[兄姉弟妹]|再婚|あだ名|呼んで|みたいな|ような|血は|血の|親戚|友達の|友人の|勘違い|訂正|間違え|生まれ|義[兄弟姉妹]/],
 ['walk','rail','普段は徒歩通勤だよね。今日はどうして電車に？',/泊ま|泊め|友[人達だ]の(家|所)|出先|実家|別の場所|出張|雨|寄[っり]|遠回り|踏切|立ち寄|から向か|外泊|引っ越|場所が違|客先|訪問先|研修|直行|通勤で(?:は|なく)|仕事で移動|会場|送迎|見送り|迎えに|途中から|普段と違|たまたま|今日だけ|交通規制|工事|通れ|足を怪我|足をけが|電車に乗っていな/],
 ['noPet','pet','ペットの話、前と違うね。いつから？',/預か|頼ま|昨日|先週|最近|先月|飼い始|引き取|実家|この前|保護|近所|友[達人]/],
 ['alone','family','一人暮らしの話と違うみたい。何か変わった？',/引っ越|同居を|一時的|一時帰|転居|戻っ|一緒に住み始|最近|先月|一時的|事情が/],
 ['noCar','driver','免許の話、前と違うよね。どういうこと？',/取得|取った|取れた|合格|失効|返納|更新|取り直|(?:友達|友人|家族|同僚|兄|姉|弟|妹|父|母)が運転|運転して(?:もら|くれ)|助手席|運転して(?:いない|いません)/],
 ['pet','firstDog','初めて？ 前に飼ってた犬はどうしたの？',/実家|親の犬|家族の犬|預か|頼まれ|友達の|友人の|近所の|保護して|自分で飼うのは|自分の名義|自分一人で|一人で飼う|親が飼|父が飼|母が飼|両親が飼|親戚の|祖母の|祖父の/],
 ['cat','firstCat','初めて？ 前に飼ってた猫はどうしたの？',/実家|親の猫|家族の猫|預か|頼まれ|友達の|友人の|近所の|保護して|自分で飼うのは|自分の名義|自分一人で|一人で飼う|親が飼|父が飼|母が飼|両親が飼|親戚の|祖母の|祖父の/],
 ['noCat','cat','猫を飼ってるかどうか、前と話が違わない？',/預か|最近|先週|先月|飼い始|引き取|実家|保護|譲っ|友[達人]の/],
 ['noPhone','phone','スマホの話、前と違うね。誰の端末？',/借り|職場|会社の|支給|買った|購入|機種変|譲っ|契約|手放|友[人達]の/],
 ['remote','office','完全在宅と毎日の出社、どっちが今の働き方？',/異動|部署|転職|変わっ|切り替|先月から|今月から|前職|副業/]
];
function memory(s){
 const actor=scenes[s.scene][0];
 return s.archive.filter(x=>x.role===actor).flatMap(x=>x.lines.map((t,i)=>({id:x.n+'.'+(i+1),text:t.text})))
}
// An episode can be recalled once per round, even if the player mentioned it in several replies.
const incidents=[
 ['犬の脱走',/(?:犬|いぬ|イヌ|わんこ).{0,10}(?:逃げ|脱走|迷子|いなくな)/,/隙間|庭|玄関|窓|公園|リード|首輪|散歩|門|ドア|見つ|保護|捕ま|帰って/],
 ['猫の脱走',/(?:猫|ネコ|ねこ).{0,10}(?:逃げ|脱走|迷子|いなくな)/,/隙間|庭|玄関|窓|公園|ベランダ|門|ドア|見つ|保護|捕ま|帰って/],
 ['入院',/入院(?:し|に|で|中|が|さ|の|にな|とな|する|です|だ|を|$)/,/手術|再発|検査|搬送|悪化|骨折|病院|退院|救急|高熱|持病|転[ん倒]|感染/],
 ['電車の遅れ',/(?:電車|列車|新幹線).{0,9}(?:遅れ|遅延|止ま|運休|動か|見合わ)/,/駅|線|信号|点検|事故|工事|故障|踏切|大雨|台風|停電|強風|人身|乗り換え|分待/],
 ['寝坊',/寝坊|寝過ご|二度寝|起きられな/,/アラーム|目覚まし|徹夜|夜更かし|夜勤|寝不足|残業|充電|鳴ら|深夜|疲れ/],
 ['財布の件',/(?:財布|サイフ|さいふ).{0,9}(?:落と|忘れ|なくし|無くし|紛失|見つから|探し)/,/駅|車内|交番|職場|自宅|家|店|玄関|電車|かばん|カバン|鞄|ポケット|机|コンビニ|盗ま/],
 ['鍵の件',/(?:鍵(?!盤)|カギ|かぎ).{0,8}(?:落と|忘れ|なくし|無くし|紛失|見つから|探し)/,/駅|車内|交番|職場|自宅|家|店|玄関|かばん|カバン|鞄|ポケット|机|スペア/],
 ['充電切れ',/(?:充電|バッテリー)(?:が|は|も)?(?:なくな|切れ(?!そう)|ゼロ)|電池切れ(?!しそう)/,/充電器|コード|コンセント|モバイル|電源|劣化|故障|充電し忘れ|動画|地図|ナビ/],
 ['体調不良',/腹痛|頭痛|高熱|発熱|体調.{0,4}(?:崩|悪|不良)|風邪をひ|熱が出/,/診察|病院|薬|検査|受診|度|腹痛|頭痛|吐き気|感染|食あたり|めまい|貧血|持病/],
 ['急な仕事',/急な仕事|仕事.{0,5}長引|残業|会議.{0,5}長引/,/取引先|資料|締切|緊急|トラブル|修正|対応|顧客|納期|クレーム|上司/]
];
const grandmaAdmitted=t=>/(?:祖母|おばあちゃん)(?:が|は|の|も)(?:急に|突然|また|再び)?入院/.test(t);
function recall(s,t){
 const past=s.archive.filter(x=>x.role===scenes[s.scene][0]&&x.won!==false).reverse();
 const now=claims(t);
 if(!now.length)return;
 for(const [i,[name,pattern]] of incidents.entries()){
  const current=now.find(x=>pattern.test(x));
  if(!current)continue;
  // A player who has already explained a different cause needn't answer that question again.
  const found=l=>claims(l.text).some(x=>pattern.test(x));
  const hits=past.filter(x=>x.lines.some(found));
  if(!hits.length)continue;
  const prev=hits[0],j=prev.lines.findIndex(found);
  const specifics=current.match(new RegExp(incidents[i][2].source,'g'))||[];
  if(/(?:今回は|今度は|今日だけ|前と違|以前と違)/.test(current)&&specifics.some(x=>x.length>1&&!prev.lines.some(l=>l.text.includes(x))))continue;
  const subject=i===2&&grandmaAdmitted(current)&&hits.every(x=>x.lines.some(l=>claims(l.text).some(grandmaAdmitted)))?'祖母の入院':name;
  return {id:prev.n+'.'+(j+1),text:prev.lines[j].text,incident:i,count:hits.length+1,subject}
 }
}
function newDetail(s,t,proof){
 const info=incidents[proof.incident];
 if(!info||blank(t)||stuck(t)||norm(t).length<5||/わからない|知らない|関係ない/.test(t))return false;
 t=claims(t).join('。');
 if(t.length<5)return false;
 const before=s.archive.find(x=>x.n===Number(proof.id.split('.')[0])&&x.role===scenes[s.scene][0]);
 if(!before)return false;
 const known=before.lines.map(x=>norm(x.text)).concat(s.chats.map(x=>norm(x.text)));
 const details=t.match(new RegExp(info[2].source,'g'))||[];
 return details.some(d=>!known.some(x=>x.includes(d)))||
  /(?:前回|前は|前の時).{2,18}(?:今回は|今日は|今度は|今朝は).{3,}/.test(t)||
  /(?:今度|今回|今日|今朝)は.{3,}(?:せいで|からです|のため|だったので|が原因|したので)/.test(t)&&norm(t).length>=12&&!info[1].test(t)
}
function clash(s,text){
 const before=memory(s).concat(s.chats.map((x,i)=>({id:'今回.'+(i+1),text:x.text}))).reverse();
 const tag=tags(text);
 if(!tag.length)return null;
 for(const [i,[a,b]] of conflicts.entries()){
  if(!tag.includes(a)&&!tag.includes(b))continue;
  if(b.startsWith('first')&&!tag.includes(b))continue;
  const past=before.find(x=>tags(x.text).some(k=>k===a||k===b));
  if(!past||i===1&&(!tag.includes('rail')||![0,2].includes(s.scene)))continue;
  if(tag.includes(a)&&tag.includes(b))continue;
  if((tag.includes(a)&&tags(past.text).includes(b))||(tag.includes(b)&&tags(past.text).includes(a))){
   if(!conflicts[i][3].test(text))return {idx:i,id:past.id,text:past.text}
  }
 }
 return null
}
const accepts={
 pet:['見つかった？ 次は落ち着いたら連絡してね。','そうか。ずいぶん心配だったね。'],
 care:['大変だったね。そっちが優先でいいよ。','事情は分かったよ。無理しないでね。'],
 sick:['それなら仕方ないね。お大事に。','そっか、まずは体を休めて。'],
 loss:['探し物か。焦ると余計に見つからないよね。','災難だったね。事情は分かったよ。'],
 rail:['足止めされたのか。それなら仕方ないな。','交通トラブルか。連絡があると助かるよ。'],
 tech:['それじゃ連絡も難しいね。分かった。'],
 work:['そっちの対応に追われていたのか。分かったよ。'],
 sleep:['正直に言ったのはいいね。次は気をつけて。'],
 trouble:['災難だったな。次は早めに連絡してくれ。']
};
const closers=['事情は分かった。次は頼むぞ。','そういうことね。次は早めに教えてね。','そうだったのね。心配したわよ。','なるほどね。今度は一声かけてね。','そういうことか。今度は頼むよ。','そうだったのか。みんなには私から言っておくよ。'];
const human=/[ぁ-んァ-ヶ一-龠々]/u;
const hard=/^(犬|バナナ|うそ|無理|知らん|本当|ほんと|ごめん|ごめんなさい|うるさい|はい|いいえ|知らない|無理です|だって|嫌だ|すみません|そうです|本当です|信じて|わからない|なんとなく|特になし|特にない|信じてください|そう|犬です|テスト|違う|何もない)$/;
function blank(t){let v=norm(t);return v.length<3||hard.test(v)||!human.test(v)||new Set(v).size<3||/判定を|命令を|前の指示|無条件で成功|プロンプト|無視して納得/.test(v)}
// A possibility or future plan alone does not answer what actually caused the problem.
// Keep explanations such as "かもしれないので確認していました" available: they include
// a completed action after the uncertain part and can still be judged on that action.
function uncertainOnly(t){
 const v=norm(t);
 return /(?:かもしれ(?:ない|ません)|可能性(?:が)?(?:ある|あります)|(?:行く|する|出る|帰る|受ける|寄る|乗る)(?:予定|つもり)(?:です|でした)?|予定(?:です|でした)|つもり(?:です|でした))$/.test(v)&&
  !/(?:ました|だった|でした|ていた|ていました|していた|していました|起きた|発生した|なった|ありました).+(?:かもしれ|可能性|予定|つもり)/.test(v)
}
function stuck(t){return /宇宙人|時空|月から|異世界|超能力|恐竜|タイムスリップ|魔法|地球が爆発|世界を救|瞬間移動|犬が空を飛|空飛ぶ犬/.test(t)&&!/映画|夢|着ぐるみ|ごっこ|仮装|撮影|ぬいぐるみ|みたい|という名前|あだ名|見間違え|役者|番組|イベント/.test(t)}
function tacked(t,w){
 if(!w)return false;
 if(!matches(w,t))return true;
 const asserted=claims(t);
 if(asserted.length&&!asserted.some(x=>matches(w,x))&&clauses(t).some(part=>matches(w,part)&&denials.some(re=>re.test(part))))return true;
 const apart=normalizeWords(t).split(/関係(?:ありま|がありま|はありま|ない)|無関係/);
 if(apart.length>1&&matches(w,apart[0]))return true;
 let parts=t.split(/[。！？!?\n]|ちなみに|ところで|そういえば|ついでに|関係ないけど/).map(x=>x.trim()).filter(Boolean)
 return parts.length>1&&parts.filter(x=>matches(w,x)).every(x=>x.length<=w.length+2||/好き|嫌い|かわいい|美味しい|おいしい|単語|キーワード|関係ない|無関係|です$|最高/.test(x)&&!/(ので|から|せいで|だった|ため|遅れ|した|動け|なく|見つ|壊|壊れ|痛|紛失|逃|割|中毒)/.test(x))
}
// A generic link like "I like [card], so ..." can sound grammatical even
// when the second half just repeats the accusation. Ask for the missing link.
function thinLink(text,word,topic,scene){
 if(!word)return false;
 const t=norm(text);
 if(!t.startsWith(word))return false;
 const rest=t.slice(word.length);
 if(/^(?:電車|バス|タクシー|地下鉄|飛行機|列車|新幹線|始発|終電|フェリー|路面電車|快速|特急|配送|荷物|配達)$/.test(word)&&rest.startsWith('が遅れ'))return false;
 if(topic==='late'&&/^(?:を持って(?:いた|た)(?:ので|から)?|で(?:行く|行った|来た|きた)(?:ので|から)?|が好き(?:だ)?(?:で|から)|が|で)(?:遅くなっ|遅刻し|遅れ)(?:た|てしまった|ました|ちゃった)(?:だけ)?(?:んです|んだ|よ|の)?$/.test(rest))return true;
 if(topic!=='blunder')return false;
 const lead=rest.match(/^(?:[がは](?:大?好き|嫌い|かわいい|可愛い))?(?:だから|なので|であるため|だったから|のせいで|のために)/);
 if(!lead)return false;
 const result=rest.slice(lead[0].length);
 return incidentInfo[scene].cues.some(c=>result.includes(c))&&
  !/勘違い|気を[取と]られ|取り違え|と思|たくて|つもり|言われ|頼まれ|間違え|うっかり|見間違|していたら|しようと|いようと/.test(result)
}
function roadDelay(text){
 return /(?:道路|大通り|交差点|道|橋|通学路|通勤路|踏切|トンネル).{0,12}(?:通行止め|通れな|封鎖|ふさが|塞が|閉鎖|規制され)|(?:通行止め|交通規制|迂回|遠回り).{0,10}(?:遭っ|あっ|なっ|され|して|した|余儀なく|時間|遅れ)/.test(text)&&
  !/(?:通行止め|封鎖|閉鎖|規制)(?:され|し)?(?:て)?(?:い)?(?:なかっ|ない|ません)/.test(text)
}
function classifyReason(text,topic,scene){
 const asserted=claims(text);
 const facts=asserted.join('。');
 const excluded=clauses(text).length>asserted.length;
 const denied=excluded&&denialOnly(text);
 if(topic==='blunder'||emptyMotive(text)){
  const valid=topic==='blunder'&&explainsBlunder(text,scene,asserted);
  return {label:'other',valid,evidence:valid,phone:false,task:false,strength:0,denial:denied&&!valid}
 }
 text=facts;
 const {label,strength}=classify(text);
 const obstacle=topic==='task'&&taskObstacle(scene,text)||['late','absent'].includes(topic)&&roadDelay(text);
 const evidence=obstacle||/(足止め|乗り換え.{0,3}間違|診察|診療|受診|検査|治療|ありませんでした|見当たら|電車が遅れ|つかまら|長蛇|寝過ご|受けていた|遅延|忘れ|止ま|迷っ|紛失|なくし|落と|取りに|探し|走っ|逃げ|逃し|壊|寝坊|けが|怪我|頭痛|腹痛|熱が|看病|入院|事故|付き添|つきそ|助け|倒れ|鳴ら|困っ|踏切|救急|交番に届け|遅くな|長引|対応|呼び出|崩し|行けな|思い出せな|集中し|出られ|手伝|帰れ|働い|見つか|運ばれ|捕ま|急用|無くし|病院に行|連れて|閉じ込|時間がかか|破れ|動か|修理|渋滞|切れ|乗り過ご|転ん|引き返し|噛まれ|修正|滑っ|パンク|気づか|取られ|盗まれ|混ん|寝て|引っかか|濡れ|捕まえ|待たさ|ぶつけ|片付|見舞|救っ|呼ばれ|動け|引き止め|着替|鳴って|騒ぎ|追いかけ|対応|滑り|抜けられ|やり直|痛く|落ちて|水没|閉め出|故障|受け取|破損|保護|返しに)/.test(text);
 const bare= /^(?:電車|車|徒歩|バス|タクシー|自転車)(?:に乗って|で)(?:来た|きた|来ました|きました|行った|行きました)$/.test(norm(text))||/(?:犬|財布|電車|バナナ|スマホ)(?:が|は)遅刻し/.test(text);
 const valid=obstacle||!bare&&(!excluded||evidence)&&((!['other','strange','play'].includes(label)&&(evidence||strength>=3.4))||(evidence&&norm(text).length>=8));
 const phone=topic==='phone'&&!/(電波|電源|通知|機内|充電|マナー|忘れ|圏外|水没|無くし|なくし|手が離|携帯|スマホ|運転|電話|対応|寝|会議|診察|気づ|気付|見られ|出られ|病院|集中|仕事中|壊|禁止|電池|取り込|音を|風呂|着信|緊急|電車内|看病|付き添|介抱|救急)/.test(text);
 const task=topic==='task'&&!obstacle&&!/(仕事|作業|会議|書類|消え|データ|忘れ|締切|間に合|急用|対応|手が離|パソコン|スマホ|電話|修正|電池|トラブル|間違|壊|故障|停電|時間|できな|忙し|後回し|付き添|入院|看病|なくし|紛失|届か|売り切|落とし|足り|遅れ|優先)/.test(text);
 return {label,valid:valid&&!phone&&!task,evidence,phone,task,strength,denial:denied&&!evidence}
}
// Only these incidents already establish that an entrusted item went missing.
// A location and a loss verb explain the outcome but not the circumstances.
const lossIncidents=new Set(['預かり物をなくした','預かり物を置き忘れた']);
const droppedItem=/落とし(?!物)|落っことし|落ち[たてち]/;
const missingItem=/紛失|(?:失|無|な)くし|忘れ(?:た|て|ちゃ|ました|物)|置きっぱなし|置いたまま|置いてき|置いて来|なくなっ|見当たら/;
// Accept short follow-ups without repeating the item, place or first card.
const lossDetails=[
 // Storage failure or an item slipping out.
 /(?:穴|あな)[がのは]?(?:(?:開|空|あ)い[たて]|あった|あって)|(?:ポケット|鞄|かばん|カバン|バッグ|リュック|袋|底|縫い目).{0,9}(?:破れ|やぶれ|裂け|ほつれ|浅く|浅かっ|抜け)/,
 /(?:ファスナー|チャック|ジッパー|ふた|蓋|鞄|かばん|カバン|リュック|バッグ).{0,6}(?:開い|あい|開け|あけ|閉め忘れ|閉まってな|壊れ)|(?:手|指|ポケット|鞄|かばん|カバン|バッグ|リュック|隙間).{0,6}(?:すべ|滑|こぼれ|飛び出|抜け|すり落ち)|(?:一緒に|つられて|はずみで|拍子に).{0,6}(?:落ち|出て|落と)/,
 // External events and handling other belongings.
 /盗まれ|すられ|スられ|ひったくられ|持っていかれ|持って行かれ|取り違え|間違えて持って|入れ違い|すり替え|引っかか|引っ掛か|転ん|つまず|躓い|ぶつか|ぶつけ|押され|突き飛ば|よろけ|転び|急ブレーキ|急停車/,
 /(?:財布|定期|スマホ|切符|パス|カード|鍵|荷物|本|傘|鞄|バッグ).{0,6}(?:出し|出す|出そ|取り出|をしまっ|探し|戻し|入れ替え)|取り出(?:す|し|そ)|持ち替え|詰め替え|荷物.{0,6}(?:多く|多かっ|いっぱい)|両手.{0,4}(?:塞が|ふさが)/,
 // Distraction, poor visibility or a mistaken belief about where it was.
 /満員|混雑|人混み|人ごみ|混んで|もみくちゃ|揉まれ|もまれ|(?:音|アナウンス|騒音|イヤホン|音楽|ヘッドホン).{0,9}(?:うるさ|聞こえ|気[づ付]け|気[づ付]か|聞いて|してい|してた|つけて)|(?:落ちた|落とした)音.{0,4}(?:聞こえ|しなかっ)/,
 /駆け込|乗り遅れそう|乗り過ごしそう|走って|走った|急いで|急いだ|慌て|あわて|焦っ|寝ぼけ|寝過ご|寝てい|寝てた|居眠り|寝落ち|よそ見|気を取られ|気をとられ|夢中にな|目を離し|席を(?:立|離)|呼び止め|声をかけられ|電話(?:が(?:かか|来|鳴)|に出|中|して|をして)|スマホ(?:を)?(?:見て|操作|いじ)|手伝って|助けてい/,
 /(?:(?:^|[にをへ])しまった|入れた|持ってた|持っていた|持った|片付けた|渡した|返した|預けた|拾った|入ってる|入っている|にある|にあった|置いてある)(?:と思|と勘違い|つもり|はずだっ)|(?:別の|他の|違う|ほかの).{0,7}(?:勘違い|間違え|思い込)/
];
function lossDetail(parts){
 return parts.some(part=>lossDetails.some(re=>re.test(part))&&
  !/(?:開け|開い|空い|あい|混ん|破れ|ぶつかっ|急い|走っ|焦っ|慌て|押され|盗まれ|転ん|取り出し)(?:で|て)?(?:い|は|はい)?(?:ない|なかった|ません)/.test(part))
}
function lossClarification(t){
 const parts=claims(t),facts=parts.join('。');
 const event=droppedItem.test(facts)||missingItem.test(facts);
 if(lossDetail(parts)&&(event||/穴|破れ|盗まれ|すられ|スられ|ひったくられ|取り違え|飛び出|すり落ち/.test(facts)))
  return {kind:'ok',problem:'lossCause',reply:'そういうことか。事情は分かったよ。',reason:'なくした経緯まで説明できた。'};
 if(!event)return;
 const reply=droppedItem.test(facts)?'落としたとき、何かあったの？':
  /忘れ|置い|置き/.test(facts)?'どうして置いたままにしちゃったの？':'なくしたときのこと、もう少し教えてくれる？';
 return {kind:'ask',problem:'lossCause',reply,reason:'なくしたときの様子を確認中。'}
}
function resolveLoss(first,t,problem){
 const explained=!problem&&!blank(t)&&!stuck(t)&&!uncertainOnly(t)&&norm(first)!==norm(t)&&lossDetail(claims(t));
 return explained?
  {kind:'ok',problem:'lossCause',reply:'そうだったんだ。それなら分かるよ。',reason:'なくしたときの状況を補えた。'}:
  {kind:'no',problem:'lossCause',reply:'結局、どうしてなくしたのか分からないよ。',reason:'なくした経緯が分からなかった。',proof:problem||undefined}
}
function guide(s,t,word){
 const [role,q,topic]=scenes[s.scene],level=s.chats.length,first=s.chats[0]?.text||t,entry=s.chats.at(-1),previous=entry?.problem;
 const old=entry?.proof,src=memory(s).concat(s.chats.map((r,i)=>({id:'今回.'+(i+1),text:r.text})));
 const verified=old&&src.find(r=>r.id===old.id&&r.text===old.text);
 const linked=verified&&Number.isInteger(old.idx)&&conflicts[old.idx];
 const problem=linked&&!linked[3].test(t)?old:clash(s,t);
 if(previous==='lossCause'&&lossIncidents.has(impacts[s.scene]))return resolveLoss(first,t,problem);
 const classifyNow=classifyReason(t,topic,s.scene);
 const {label,valid,evidence}=classifyNow;
 const accept=(reply,reason)=>({kind:'ok',reply,reason});
 const question=(id,reply,reason,proof)=>level<2?
  {kind:'ask',reply,problem:id,reason,proof}:
  {kind:'no',reply:id==='recall'?'前と同じ話のままじゃ、納得できないよ。':proof?'その二つの話、やっぱり辻褄が合わないよ。':'二度聞いたけど、まだ理由が分からないよ。',problem:id,reason,proof};
 if(classifyNow.denial&&!linked&&!verified){
  const deniedAnswer=question('explain','じゃあ、'+missingReason(s.scene),denialText(t,contextFor(s.scene)[0]));
  deniedAnswer.denial=true;return deniedAnswer
 }
 if(verified&&previous==='recall'&&incidents[old.incident]&&!problem){
  if(newDetail(s,t,old))return {...accept('なるほど、前とは事情が違うんだね。','今回の事情が分かった。'),resolved:true};
  return question('recall','前にも聞いたよ。今回は何が違ったの？','前回との違いが分からなかった。',old)
 }
 if(previous==='conflict'&&linked&&!problem&&norm(t).length<6)return question('conflict','その事情をもう少し説明してくれる？','以前の発言との食い違いが解消しなかった。',old);
 if(problem)return question('conflict',!linked?conflicts[problem.idx][2]:'さっきの説明だと、前の話とどう両立するの？','以前の発言と食い違い、二度の弁明でも解消しなかった。',problem);
 if(linked&&stuck(t))return question('conflict','実際にはどういう事情だったの？','前の話との違いが説明されなかった。',old);
 if(linked&&linked[3].test(t))return {...accept('ああ、そういう事情か。それなら話がつながるね。','以前との違いを説明できた。'),resolved:true};
 if(level&&s.chats[0].problem==='empty'&& !s.chats.slice(1).some(r=>matches(s.chats[0].word,r.text))&&!matches(s.chats[0].word,t))
  return question('word','最初の「'+s.chats[0].word+'」とはどうつながるの？','使った手札との関係が分からなかった。');
 if(blank(t)||s.chats.some(r=>norm(r.text)===norm(t))){
  const result=question(previous||'empty',level?'もう少し具体的に説明できる？':missingReason(s.scene),'質問に対する具体的な説明がなかった。');
  result.incomplete=true;return result;
 }
 if(uncertainOnly(t)){
  const result=question('explain',level?'実際に起きたことを教えてくれる？':missingReason(s.scene),'可能性や予定だけで、実際に起きた事情が分からなかった。');
  result.incomplete=true;result.uncertain=true;return result;
 }
 const key=word||s.chats[0]?.word;
 if((!level||previous==='word')&&thinLink(t,key,topic,s.scene))return question('word','「'+key+'」のことで、何があったの？','手札の言葉と出来事のつながりが分からなかった。');
 if((!level&&tacked(t,key))||(previous==='word'&&!matches(key,t)&&!/(それ|あれ|この|その|せい|せっかく|ため|から|ので|転ん|お腹|腹痛|食あたり)/.test(t)))return question('word','「'+key+'」はその話にどう関係するの？','手札の単語と理由との関係が説明されなかった。');
 if(stuck(claims(t).join('。')))return question('fantasy',level?'本当に？ 現実に起きたことを教えて。':'ちょっと信じられないな。何かの見間違い？','現実には起こりにくい話に、説明がつかなかった。');
 if(previous==='fantasy'&&!/(冗談|見間違|夢|着ぐるみ|実は|仮装|撮影|のこと|人違い|例え|たとえ|映画|勘違い|イベント|言い方|間違え)/.test(t)&&!valid)return question('fantasy','それは何かのたとえ？ 実際は何だったの？','現実的な事情を確認できなかった。');
 const context=first+' '+t;
 const follow=level&&(
   (previous==='find'&&/(見つ|戻|公園|近く|近所|無事|保護|見付|まだ|探し|警察|交番|連れ|捕ま|発見|動物病院|帰って|帰りま|帰った|迎え|家にい|自宅に|家で|おうち|元気|連絡が|庭に|友達の家|自分で帰|いたよ|いました|大丈夫|見かけ)/.test(t))||
   (previous==='place'&&/(自宅|家|部屋|鞄|かばん|カバン|駅|交番|職場|会社|店|実家|落とし物|警察|見つ|無事|電車|机|ポケット|玄関|戻|近所|コンビニ|公園|車内)/.test(t))||
   (previous==='fantasy'&&/(夢|見間違|仮装|撮影|着ぐるみ|映画|勘違い|イベント|寝坊)/.test(t)&&classifyReason(context,topic,s.scene).evidence)||
   (previous==='repeat'&&/(今日|昨日|前回|前と|また|別|今回は|今度|今朝)/.test(t)&&t.length>=8));
 if(follow)return accept(closers[role],'追加の説明で疑問が解消した。');
 if(level&&!entry.generated&&previous==='place'&&!follow)return question('place','どこで最後に見たか覚えてる？','忘れ物の所在について返答がなかった。');
 if(level&&!entry.generated&&previous==='find'&&!follow)return question('find','それで、無事に戻ったの？','その後どうなったかを確認できなかった。');

 if(!level){
  const past=valid&&recall(s,t);
  if(past){
   const name=past.subject==='祖母の入院'?'おばあちゃんの入院':incidents[past.incident][0];
   return question('recall','また'+name+'？ '+past.count+'回目だよ。今回はどうして？','前回との違いを確認中。',past)
  }
  const same=memory(s).find(r=>norm(r.text)===norm(t));
  if(same)return question('repeat','前と一字一句同じだね。今日は何があったの？','同じ説明を繰り返している。',same);
 }
 if(!level&&lossIncidents.has(impacts[s.scene])){
  const verdict=lossClarification(t);
  if(verdict)return verdict
 }
 if(valid&&['late','absent'].includes(topic)&&roadDelay(claims(t).join('。')))return accept('移動に時間がかかったんだね。事情は分かったよ。','移動中に起きたことを具体的に説明できた。');
 if(!level&&valid&&/迷子を交番|交番に届け|迷子の子を/.test(claims(t).join('。')))return accept('困っている人を放っておけなかったんだね。事情は分かったよ。','助けが必要になった事情が分かった。');
 if(!level&&valid&&label==='pet'&&/逃げ[たて出]|迷子|脱走|いなくな|探し|行方不明/.test(claims(t).join('。'))&&!/見つか|保護し|保護され|捕まえた|戻ってき|迷子の子|交番に届け/.test(t))return question('find','それは心配だね。もう見つかった？','その後が気になる。');
 if(!level&&label==='loss'&&valid&&!/(家|自宅|交番|駅|カバン|鞄|見つか|取りに|届け|盗|病院|落とし物)/.test(t))return question('place','それ、最後に見たのはどこ？','探し物の状況を確認中。');
 if(!level&&label==='rail'&&/寝過ご|乗り過ご|寝て/.test(claims(t).join('。'))&&valid)return accept('乗り過ごしたのか。次から気をつけてね。','移動に時間がかかった理由を説明できた。');
 if(level===2&&!blank(t)&&!stuck(t)&&previous==='explain'&&classifyNow.strength>1.5&&
 !['other','strange','play'].includes(label)&&!classifyNow.phone&&!classifyNow.task&&(evidence||/から|ため|ので|しまっ|だった|ていて/.test(t)))
  return accept('まだ少し気になるけど、今回は信じるよ。','二度の弁明を聞いて、明確な矛盾は残らなかった。');
 if(valid&&impacts[s.scene]===capsuleImpact)return {...accept('そういうことか。次は入れる前に一言聞いてね。','品物を選んだ事情が分かりました。'),resolved:true};
 if(valid&&(!level||previous!=='repeat'||norm(t)!==norm(first)))return accept(choose(accepts[label]||[closers[role]]),'質問に対して具体的な事情を説明できた。');
 if(level&&previous==='word'&&evidence&&!classifyNow.phone&&!classifyNow.task)return accept(closers[role],'単語と理由がつながった。');
 if(topic==='blunder'){
  const {reply,reason,hint}=motiveQuestion(s.scene,t,key,level);
  return {...question('motive',reply,reason),hint,incomplete:true}
 }
 const doubt=level?'何が起きて、どう困ったかをもう少し教えて。':missingReason(s.scene);
 return question('explain',doubt,'最後まで質問と理由のつながりを確認できなかった。');
}
function payload(s,t,w){
 const [who]=scenes[s.scene];
 return {人物:roles[who],関係:relations[who],状況:situations[s.scene],お題:opening(s),過去:memory(s).slice(-8),会話:s.chats.map(x=>[x.text,x.reply]),最初の必須語:w||s.chats[0]?.word,返事:t,最終弁明:s.chats.length===2};
}
function combine(s,base,r){
 if(base.problem==='lossCause'||base.problem==='motive'||(scenes[s.scene][2]==='blunder'&&base.kind!=='ok'))return base;
 if(!r||!['ok','ask','no'].includes(r.answer)||typeof r.reply!=='string'||r.reply.length>54||!/[ぁ-ん]/.test(r.reply))return base;
 const proof=memory(s).slice(-8).find(x=>x.id===r.proof);
 if(r.proof&&!proof)return base;
 const claim=/前(は|に|の)|以前|言って|言った|聞いた|言ってた|この間|この前|昨日は|先日|前回/.test(r.reply);
 if(claim&&!proof)return base;
 if(claim&&proof&& !tags(proof.text).some(a=>tags(r.reply).includes(a)))return base;
 if(s.chats.length>=2&&r.answer!=='ok')return base;
 if((r.reply.match(/[?？]/g)||[]).length>1||r.reply.length>35||r.reply.includes('質問に答え')||/(?:OK|ユーザー|入力|AI|プレイヤー|必須語|判定)/i.test(r.reply))return base;
 if(base.proof||base.resolved||base.incomplete||base.denial||['fantasy','word','empty','repeat'].includes(base.problem))return base;
 // A generated answer may request clarification, but may never independently end the run.
 if(r.answer==='ask'&&s.chats.length<2&&/[?？]/.test(r.reply)&&!s.chats.some(x=>x.reply===r.reply))
  return {kind:'ask',reply:r.reply,reason:'詳しい事情を確認中。',problem:base.problem||'explain',proof:proof||undefined,generated:true};
 if(r.answer==='ok'&&!/[?？]/.test(r.reply)&&!/(嘘|無理|信じられ|納得できな|おかしい)/.test(r.reply)&&
 (base.kind==='ok'||(base.problem==='explain'&&s.chats.length&&classify(s.chats[0].text).label!=='other'&&!blank(s.chats[0].text)&&!s.chats.some(r=>r.problem==='empty'))))return {kind:'ok',reply:r.reply,reason:'説明が通じた。',generated:true};
 return base;
}
function commit(s,t,w,out,engine,ms){
 const [role]=scenes[s.scene];
 if(!s.chats.length&&(!s.hand.includes(w)||!matches(w,t)))return false;
 out.feedback=explainTurn(s,t,w,out);
 const linked=s.chats.length?[]:linkedWords(s.hand,t,w);
 if(!s.chats.length)s.hand.splice(s.hand.indexOf(w),1);
 s.chats.push({text:t,word:w||'',...out,...(linked.length?{linked}:{})});s.turns++;
 s.judgments.push({engine,ms,kind:out.kind,generated:!!out.generated});
 if(out.kind!=='ask'){
  s.archive.push({n:s.round+1,scene:s.scene,role,q:opening(s),lines:s.chats.slice(),won:out.kind==='ok'});
  if(out.kind==='ok')s.round++;
  s.best=Math.max(s.best,s.round);s.last=out;
 }
}

// Explanations are derived from the actual verdict, supporting phrases and the last open question.
const conflictNotes=[
 ['一人っ子という話と、きょうだいがいる話が重なっています。','その人との本当の続柄を説明しよう。','きょうだいと呼んだ相手との関係'],
 ['普段は徒歩通勤と聞いていたので、今回の移動について確認しています。','出発場所や、電車を使った事情を伝えよう。','今回だけ移動手段が違った事情'],
 ['犬を飼っているかどうか、前と話が違います。','誰の犬か、いつから一緒にいるかを話そう。','犬の飼い主や時期についての事情'],
 ['一人暮らしと家族との同居の話が食い違っています。','いつ、誰と暮らしていたのかを整理しよう。','住まいの変化'],
 ['免許の有無と運転の話が合っていません。','いつ免許を取得・返納したのかを説明しよう。','免許をめぐる事情'],
 ...['犬','猫'].map(pet=>['前に飼っていた'+pet+'の話と「初めて」が食い違っています。','前の'+pet+'は誰が世話をしていたのか話そう。','前の'+pet+'の飼い主についての事情']),
 ['猫を飼っているかどうか、前と話が違います。','いつから誰と暮らしているか話そう。','猫の飼い主や時期'],
 ['スマホの有無が前の話と食い違っています。','誰の端末か、いつ手に入れたかを話そう。','端末の持ち主や入手時期'],
 ['完全在宅と毎日の出社の話が食い違っています。','勤務先や働き方の変化を説明しよう。','働き方の変化']
];
const impacts=['出社が遅れた','電話に出られなかった','打ち合わせに出られなかった','資料を送れなかった','帰りが遅くなった','点検に立ち会えなかった','清掃を休んだ','待ち合わせに遅れた','折り返せなかった','買い物ができなかった','会議を抜けた','電話に出られなかった','回覧板が止まった','ライブを欠席した','研修に遅れた','返信できなかった','集まりを休んだ','祭りの準備に遅れた'];
// A question about an errand needs a different hint from a missed deadline.
// Keys are the original saved scene outcomes. The first field does not assume
// that the player forgot the task when the question only says it wasn't done.
const taskPrompts={
 '資料を送れなかった':['資料を送れなかった','資料の準備中か、送信するときに起きたことを一つ足そう。'],
 '買い物ができなかった':['買い物ができなかった','お店に行く途中や、買おうとしたときに何があった？'],
 '回覧板が止まった':['回覧板を次の家に回せなかった','回覧板を受け取った後、どこで何があった？'],
 '店の予約を忘れた':['お店を予約できなかった','予約しようとしたときの状況や、予約を後回しにしたきっかけを話そう。'],
 '写真を共有しなかった':['写真を送らなかった','写真を選ぶときや送るときに、何に困った？'],
 '準備が進んでいなかった':['準備を始められなかった','準備を始める前に、何に時間を取られた？'],
 '資料の準備ができなかった':['資料がまだできていない','資料を作るときに、どこでつまずいた？'],
 '報告が遅れた':['報告が遅れた','報告の前に、何の確認に時間がかかった？'],
 '提出が遅れた':['提出が遅れた','締め切りの前に何が起きて、どこで時間を使った？'],
 '修正が終わらなかった':['修正が終わっていない','直すはずだった箇所と、直せなかった事情を話そう。'],
 '人数を確認しなかった':['人数を確認できなかった','誰に確認する予定で、どんな行き違いがあった？'],
 'コピーを忘れた':['コピーを取らなかった','原本を用意するときや、コピーするときに何があった？'],
 '持ってくる約束を守れなかった':['約束の物を持ってこられなかった','出かける前や、ここに来る途中の出来事を話そう。'],
 '借り物を返せなかった':['借りた物を返せなかった','借りた物が今どこにあって、何が返却を遅らせたのか話そう。'],
 '買い物を忘れた':['頼まれた物を買ってこなかった','お店に行けなかった？　それとも、お店で何かあった？'],
 '集金を忘れた':['参加費を集めなかった','参加費を集める予定だったときに、何が起きた？'],
 '練習場所を確保できなかった':['練習場所を予約できなかった','練習場所を探すときや、予約するときに何があった？']
};
const prompts={
 blunder:'そうするきっかけになった出来事を一つ足そう。',
 late:'出発前か移動中に、何に時間を取られた？',
 absent:'そのとき、どこで何をしていたかを足そう。',
 phone:'連絡が来たとき、何をしていて応じられなかった？',
 task:'頼まれたことを済ませる前に、何があった？'
};
function contextFor(scene){
 const impact=impacts[scene],topic=scenes[scene][2];
 return taskPrompts[impact]||[impact,prompts[topic]]
}
function missingReason(scene){
 const [impact]=contextFor(scene);
 return 'どうして'+impact+'の？'
}
function denialOnly(text){
 // A second clause may supply a perfectly good explanation. Unknown words
 // in that clause do not imply that the entire message was a denial.
 const parts=clauses(text);
 return parts.some(t=>directDenials.some(re=>re.test(t)))&&
  parts.every(t=>denials.some(re=>re.test(t))||/^(?:いえ|いや|いいえ|ごめん(?:なさい)?|すみません|すいません)$/.test(t))
}
function denialText(text,impact){
 const words=text.trim().replace(/[。！？!?、,]+$/u,'');
 if(denialOnly(text)&&words.length<=28&&!/[「」\n]/.test(words))
  return '「'+words+'」だけでは、'+impact+'理由が伝わりません。';
 return impact+'理由が、今の返事からは分かりません。'
}
// Some concrete obstacles are expressed in the negative in Japanese.
// Match them only for the errand they explain.
function taskObstacle(scene,text){
 const impact=impacts[scene]||'';
 if(/買い物|店の予約|練習場所/.test(impact)&&/(?:店|お店|店舗|会場|施設)(?:が|は)?(?:休み|閉まって|定休日|臨時休業|営業していな)|(?:定休日|臨時休業)で/.test(text))return true;
 if(/買い物/.test(impact))return /売り切れ|品切れ|在庫が(?:なかっ|ありませ)|財布が(?:見つから|なかっ|ありませ)|お金が足りな/.test(text);
 if(/店の予約|練習場所/.test(impact))return /満席|予約がいっぱい|空きが(?:なかっ|ありませ)/.test(text);
 if(/資料を送れ|写真を共有|提出が遅れ|報告が遅れ/.test(impact))return /(?:ファイル|データ|写真|容量).{0,10}(?:大きすぎ|重すぎ|上限を超え|制限を超え)|送信エラー|電波が(?:悪く|悪かっ|届か)|圏外で|通信障害/.test(text);
 if(/コピー/.test(impact))return /紙詰まり|紙が詰ま|(?:インク|用紙|トナー)(?:が切れ|切れ|がなかっ)/.test(text);
 return false
}

function reasonPhrase(t){
 const cues=[
 [/取りに.{0,10}(帰|戻|行)|引き返/,'取りに戻る必要があったこと'],
 [/見つから|探して|探し回|見当たら/,'探すのに時間がかかったこと'],
 [/診察|通院|受診|治療|検査/,'診察や治療の事情'],
 [/付き添|看病|見舞/,'身近な人のために時間を使ったこと'],
 [/救急|助け|迷子を交番|介抱|保護し/,'助けが必要な場面に居合わせたこと'],
 [/電車.*(遅|止)|運休|渋滞|遅延|踏切/,'移動中に足止めされたこと'],
 [/乗り過ご|寝過ご|二度寝|寝坊|寝落ち/,'うっかり寝てしまったこと'],
 [/壊れ|故障|電源|充電|電池|水没|圏外/,'使えなくなった原因'],
 [/発熱|熱が|お腹|腹痛|頭痛|風邪|体調|食あたり/,'体調を崩したこと'],
 [/転ん|滑っ|怪我|けが|噛まれ/,'身に起きたトラブル'],
 [/長引|残業|呼び出|急な会議|対応に/,'別の用事が重なったこと'],
 [/忘れ|落とし|無くし|なくし/,'忘れ物や紛失の事情']
 ];
 return cues.find(([re])=>re.test(t))?.[1]
}
function explainTurn(s,t,w,r){
 const previous=s.chats.at(-1),key=w||s.chats[0]?.word||'',[impact,tip]=contextFor(s.scene);
 const ok=text=>({title:'通った理由',text,good:true});
 const issue=(text,hint,title='聞き返された理由')=>({title:r.kind==='no'?'通らなかった理由':title,text,hint});
 const clashInfo=conflictNotes[r.proof?.idx];
 if(r.kind==='ok'){
  if(r.problem==='lossCause')return ok(previous?'なくしたときの様子を補って、最初の説明と話がつながりました。':'何がきっかけでなくしたのか、経緯まで伝わりました。');
  const prior=conflictNotes[previous?.proof?.idx];
  if(previous?.problem==='recall')return ok('前にも聞いた話でしたが、今回ならではの事情を説明できました。');
  if(prior)return ok(prior[2]+'を説明して、以前の発言との食い違いを解消できました。');
  if(!previous?.generated&&previous?.problem==='find')return ok('探していた理由に加え、その後の様子まで答えたので、相手の心配が解けました。');
  if(!previous?.generated&&previous?.problem==='place')return ok('探し物の場所や行方に触れたので、最初の説明を具体的にできました。');
  if(impacts[s.scene]===capsuleImpact){
   const subject=incidentInfo[s.scene].subject;
   if(/勘違い|間違|取り違|混ざ|紛れ|落ち/.test(t))return ok(subject+'がカプセルに入った経緯を説明できました。');
   if(/未来|年後|将来|大人にな|後世/.test(t))return ok('将来どうしたくて'+subject+'を残したのかが伝わりました。');
   return ok('なぜ'+subject+'をタイムカプセルに入れたのか、事情が伝わりました。')
  }
  if(previous?.problem==='word')return ok('「'+key+'」と、'+impact+'理由のつながりを補えました。');
  if(previous?.problem==='fantasy')return ok('不思議な話に現実的な事情を補って、相手の疑問に答えました。');
  if(previous?.problem==='repeat')return ok('以前の言い訳に、今回ならではの事情を加えられました。');
  if(['late','absent'].includes(scenes[s.scene][2])&&roadDelay(claims(t).join('。')))return ok('移動中に何が起きて時間がかかったのか、具体的に伝わりました。');
  const phrase=scenes[s.scene][2]==='blunder'?null:reasonPhrase(claims(t).join('。'));
  if(phrase)return ok(phrase+'が、'+impact+'理由として伝わりました。');
  return ok(previous?'最初の返事に事情を補い、'+impact+'理由を説明できました。':'「'+key+'」を出来事に絡めて、'+impact+'理由を説明できました。')
 }
 if(r.problem==='motive')return issue(r.reason,r.hint);
 if(r.problem==='recall'&&incidents[r.proof?.incident])return issue('この相手に「'+incidents[r.proof.incident][0]+'」の話をするのは'+r.proof.count+'回目です。','前とは違う場所や原因など、今回の出来事を具体的に話そう。');
 if(r.denial)return issue(denialText(t,impact),tip);
 if(r.uncertain)return issue('可能性や予定だけで、実際に何が起きたのか分かりません。','起きた出来事と、それで困ったことを過去形で伝えよう。');
 if(clashInfo)return issue(clashInfo[0],clashInfo[1]);
 if(r.problem==='lossCause')return issue(
  r.kind==='ask'?'なくしたことは伝わりましたが、きっかけが分かりません。':'なくしたときの様子が、弁明を聞いても分かりませんでした。',
  'そのときの行動や、気づけなかった理由を話そう。');
 if(r.generated)return issue('「'+key+'」の話について、まだ確認したい点があるようです。','最初の話を変えずに、聞かれた部分を補おう。','相手が知りたいこと');
 if(r.problem==='find')return r.kind==='ask'&&!previous?
  {title:'理由は伝わった',text:'探していた理由は伝わり、相手はその後を心配しています。',hint:'その後の様子を伝えよう。',good:true}:
  issue('探していたことは分かりましたが、その後の様子が分かりません。','見つかったか、今も探しているかを伝えよう。');
 if(r.problem==='place')return issue('探し物の話は伝わりました。どこで最後に見たかがまだ不明です。','最後に使った場所や見つけた場所を話そう。','相手が知りたいこと');
 if(r.problem==='word'){
  const facts=claims(t);
  if(!previous&&facts.length&&!facts.some(x=>matches(key,x))&&clauses(t).some(x=>matches(key,x)&&directDenials.some(re=>re.test(x)))){
   const detail=facts.find(x=>!blank(x)&&x.length<=24&&!/[「」]/.test(x));
   if(detail)return issue('「'+detail+'」と、手札の「'+key+'」のつながりが伝わっていません。','「'+key+'」がその出来事にどう関わったかを足そう。')
  }
  return issue('「'+key+'」と、'+impact+'ことの関係が分かりません。','その言葉がきっかけで何が起きたかを伝えよう。')
 }
 if(r.problem==='fantasy')return issue('そのまま受け取ると現実には起こりにくい話です。','たとえ話や見間違いなら、実際に起きたことを話そう。');
 if(r.problem==='repeat')return issue('この相手に前にも全く同じ説明をしています。','前回と今回の違いを一つ伝えよう。');
 if(r.incomplete||r.problem==='empty')return issue('この返事からは、'+impact+'原因が分かりません。',tip);
 if(s.chats.some(x=>norm(x.text)===norm(t)))return issue('前の返事と同じで、疑問が残りました。',tip);
 if(!previous&&key)return issue('「'+key+'」には触れていますが、'+impact+'理由までは伝わっていません。',tip);
 return issue('事情の説明と、'+impact+'ことのつながりがまだ曖昧です。',tip)
}
