// Titles use recorded outcomes only. Topic counters never affect the title.
function award(wins){
 const n=wins.length;
 const first=wins.filter(x=>x.lines.length===1).length;
 const last=wins.filter(x=>x.lines.length===3).length;
 const defended=wins.filter(x=>x.lines.some(l=>l.kind==='ask'&&['conflict','recall','repeat','word','fantasy','explain','empty','lossCause','motive'].includes(l.problem))).length;
 if(n===0)return ['言い訳見習い','次は最初の言い訳を通そう。'];
 if(last>=2&&last*2>=n)return ['逆転の達人','最後の回答で'+last+'回、相手を納得させた。'];
 if(defended>=2&&defended*2>=n)return ['弁明上手','追及を受けた後に'+defended+'回成功した。'];
 if(n>=3&&first===n)return ['一発回答の達人',n+'問連続で最初の返事が通った。'];
 if(n>=10)return ['言い訳名人',n+'問連続で相手を納得させた。'];
 if(n>=3)return ['言い訳上手',n+'問連続で相手を納得させた。'];
 return ['言い訳初級',n===1?'最初の言い訳を通した。':'2問続けて言い訳を通した。'];
}
const reportThemes=[
 ['家族の出番',/(?:祖父母|祖母|祖父|おばあちゃん|おじいちゃん|両親|親戚|家族|いとこ|兄弟|姉妹|子ども|子供|母親|父親|お母さん|お父さん|旦那|夫婦|息子|娘|母|父|兄|姉|弟|妹|妻|夫)(?:は|が|と|を|の|に|も|から|で).{0,15}(?:入院|通院|体調|発熱|病院|倒れ|付き添|看病|迎え|送っ|世話|手伝|けが|怪我|呼ばれ|頼まれ|連絡|探し|事故)/],
 ['動物の出番',/(?:犬|猫|いぬ|イヌ|ねこ|ネコ|ペット|わんこ|カラス|ハムスター|うさぎ)(?:は|が|と|を|の|に|も|から|で).{0,14}(?:逃げ|脱走|迷子|いなくな|探し|散歩|病院|世話|拾っ|保護|追いかけ|噛|かまれ|看病|助け|倒れ|預か|連れ|飼う|迎え|飼い始)/],
 ['体調不良',/腹痛|頭痛|高熱|風邪を(?:引|ひ)|体調(?:を崩|が悪|不良)|病気(?:で|に)|熱が出|食あたり|お腹.{0,4}(?:痛|壊)|発熱|吐き気|入院|めまい|具合が悪/],
 ['交通トラブル',/渋滞|遅延|運休|乗り過ご|乗り遅れ|パンク|(?:電車|列車|バス|新幹線)(?:が|は).{0,5}(?:遅れ|止ま|動かな)/],
 ['忘れ物・紛失',/忘れ物|(?:財布|スマホ|鞄|鍵|傘|書類|荷物|携帯|眼鏡|指輪|靴|弁当|時計|カード|サイフ|かばん|カバン|カギ)(?:を|が|は|の).{0,7}(?:忘れ|落と|なくし|無くし|紛失|見当たら|見つから|取りに.{0,4}(?:戻|帰))|置き忘れ/],
 ['寝坊・寝落ち',/寝坊|二度寝|寝過ご|寝落ち|朝起きられ/],
 ['機器トラブル',/電池切れ|充電.{0,3}切れ(?!そう)|水没|圏外|電源が入ら|電波が悪|フリーズ|(?:スマホ|携帯|パソコン|端末|目覚まし).{0,4}(?:故障|壊れ)/],
 ['仕事の都合',/残業|急な仕事|(?:会議|仕事|打ち合わせ|商談)(?:が|で|は).{0,6}(?:長引|終わら|忙し|手が離せ|抜けられな)/]
];
const failureLabels=['きょうだいの話を説明できず','電車を使った事情が伝わらず','犬を飼っているかが曖昧','同居の話を説明できず','免許と運転の話を説明できず','「初めての犬」と前の話が合わず','「初めての猫」と前の話が合わず','猫を飼っているかが曖昧','スマホの持ち主が分からず','働き方の違いを説明できず'];
function diagnosis(state){
 const wins=state.archive.filter(x=>x.won);
 const [title,line]=award(wins);
 const pressure=state.archive.filter(x=>x.lines.some(l=>l.proof&&/^\d+\./.test(l.proof.id))).length;
 const saves=wins.filter(x=>x.lines.length>1).length;
 // Do not turn a rejected possibility or a pure denial into an event that
 // supposedly happened. Mixed answers still use claims() to keep their asserted half.
 const rows=state.archive.map(x=>x.lines.flatMap(l=>l.uncertain||l.denial?[]:claims(l.text)));
 const themes=reportThemes.map(([name,re])=>({name,n:rows.filter(parts=>parts.some(t=>re.test(t))).length})).sort((a,b)=>b.n-a.n);
 const r=state.last,proof=r?.proof,incident=incidents[proof?.incident];
 const options=[...themes.filter(x=>x.n>0).slice(0,pressure&&saves?1:pressure||saves?2:3),{name:'過去の話を確認',n:pressure},{name:'追加回答で成功',n:saves},{name:'送った返事',n:state.turns}];
 const multi=wins.filter(x=>x.lines[0]?.linked?.length>1);
 if(multi.length)options.unshift({name:'2語以上で成功',n:multi.length});
 const stats=options.filter(x=>x.n).concat(options.filter(x=>!x.n)).slice(0,3);
 const failure=r?.uncertain?'可能性や予定だけで実際の出来事を説明できず':
  r?.denial?'実際に何があったか伝わらなかった':
  incident?('「'+(proof.subject==='祖母の入院'?'祖母の入院':incident[0])+'」が'+proof.count+'回目に突入'):
   failureLabels[proof?.idx]||({motive:'行動のきっかけや目的が伝わらず',lossCause:'なくした経緯が伝わらず',word:'手札と理由の関係が伝わらず',fantasy:'現実に何が起きたか伝わらず',repeat:'前とまったく同じ言い訳',find:'その後の行方は謎のまま',place:'最後に見た場所が謎のまま',empty:'肝心の理由を言いそびれた',conflict:'前の言い訳とつじつまが合わず'})[r?.problem]||'最後まで理由が伝わらなかった';
 return {title,line,score:state.round,stats,failure,role:scenes[state.scene][0]}
}
const cardStyles=['定番','夜空','号外'];
function reportDescription(d){
 return ['言い訳の才能診断',d.title,d.line,'連続成功 '+d.score+'回',...d.stats.map(x=>x.name+' '+x.n+'回'),'最後の敗因 '+d.failure]
  .map(x=>String(x).replace(/。+$/,'')).join('。')
}
function reportView(){
 const d=diagnosis(s);
 const desc=reportDescription(d);
 return '<section class="report" aria-label="言い訳の才能診断"><div class="print" id="print">'+safe(desc)+'</div>'+
 '<div class="styles" role="group" aria-label="診断カードのデザイン">'+
 cardStyles.map((label,i)=>btn('style'+i,label,'','aria-pressed="'+(i===(s.cardStyle||0))+'"')).join('')+'</div>'+
 '<div class="sharebar">'+btn('share',icon('share',19)+'結果をシェア','cta gold','disabled')+btn('save','画像を保存','cta','disabled')+'</div>'+
 '<p class="hint" id="shareNote" role="status">画像には入力した文章は含まれません。</p></section>'
}
async function paintReport(d,style=0){
 const actor=new Image();
 actor.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="540" height="714" viewBox="0 0 180 238">'+speakerPortrait(d.role,true,false)+'</svg>');
 // Decode before painting so WebKit never suspends a scaled drawing pass.
 try{await actor.decode()}catch{}
 const c=document.createElement('canvas');c.width=c.height=1080;
 const night=style===1,news=style===2;
 const g=c.getContext('2d'),ink=night?'#191b48':news?'#242421':'#212039',coral=night?'#5037a6':news?'#b02419':'#c63222';
 const paper=night?'#faf6ff':news?'#fffbee':'#fff9e9',gold=night?'#ffe589':news?'#ffdd79':'#ffda58';
 const headInk=night?'#fff8d7':ink;
 g.scale(3,3);
 function box(x,y,w,h,fill,border=0,r=0){
  g.fillStyle=fill;g.beginPath();g.roundRect(x,y,w,h,r);g.fill();
  if(border){g.lineWidth=border;g.strokeStyle=ink;g.stroke()}
 }
 function label(txt,x,y,size,color=ink,width=312,align='center'){
  g.fillStyle=color;g.textAlign=align;g.textBaseline='middle';
  g.font='900 '+size+'px "Hiragino Kaku Gothic ProN","Yu Gothic",Meiryo,sans-serif';
  g.fillText(txt,x,y,width)
 }
 box(0,0,360,360,ink);
 box(3,3,354,354,paper,0,12);
 g.save();g.beginPath();g.roundRect(3,3,354,164,[12,12,0,0]);g.clip();
 if(night){
  const sky=g.createLinearGradient(0,0,0,166);
  sky.addColorStop(0,'#191b48');sky.addColorStop(1,'#7255bb');
  box(0,0,360,168,sky);
  for(let i=0;i<65;i++){
   const x=6+i*67%347,y=5+i*41%155,r=i%5===0?3:1;
   g.fillStyle=i%4===0?'#ffe589':'#ebe5ff';g.beginPath();
   g.moveTo(x,y-1.6*r);g.lineTo(x+r*.38,y-r*.35);g.lineTo(x+r,y);g.lineTo(x+r*.38,y+r*.35);
   g.lineTo(x,y+1.6*r);g.lineTo(x-r*.38,y+r*.35);g.lineTo(x-r,y);g.lineTo(x-r*.38,y-r*.35);g.fill();
  }
  g.fillStyle='#ffe7a3';g.beginPath();g.arc(290,93,65,0,Math.PI*2);g.fill();
 }else if(news){
  box(0,0,360,168,'#f6efdb');
  for(let x=10;x<350;x+=13)box(x,0,.4,168,'#dfd5bb');
  box(12,10,336,2,ink);box(12,14,336,.7,ink);
  box(14,19,54,24,coral);label('号 外',41,32,15,'#fff');
  label('言い訳の才能診断',143,32,15,ink,134);box(12,47,212,1.5,ink);
  box(229,18,116,148,'#ede1c9',2);
 }else{
  box(0,0,360,167,'#8ae1cc');
  for(let y=0;y<169;y+=6)for(let x=y%12;x<360;x+=12){g.fillStyle='#278b873d';g.beginPath();g.arc(x,y,1,0,Math.PI*2);g.fill()}
 }
 try{if(news){g.filter='grayscale(100%)';g.drawImage(actor,232,18,110,146)}else g.drawImage(actor,228,8,123,163)}catch{label('！',290,92,78,ink,100)}
 g.restore();
 if(!news){g.save();g.translate(20,17);g.rotate(-.05);
 box(2,3,135,26,ink,0,4);box(0,0,135,26,gold,2,4);
 label('言い訳の才能診断',67,14,14);g.restore()}
 label('連続成功',22,76,16,headInk,74,'left');
 label(d.score+'回',107,73,34,headInk,116,'left');
 if(news){box(14,103,210,49,'#fffbee',2);box(18,107,202,41,'#fffbee',1)}
 else{box(15,105,212,50,ink,0,10);box(12,102,212,50,'#fff',2.5,10)}
 label(d.title,118,128,23,coral,196);
 box(3,165,354,3,ink);
 label(d.line,180,187,15);
 d.stats.forEach((v,i)=>{
  const x=15+i*111;
  box(x,205,107,56,night?'#eae2ff':news?'#f9f0d9':i===0?'#ffe99d':'#f3eada',news?1:0,news?0:7);
  label(v.name,x+53.5,220,12,ink,100);
  label(v.n+'回',x+53.5,244,21)
 });
 box(15,272,329,42,news?coral:ink,0,news?0:8);label('敗因',42,294,15,gold);label(d.failure,201,294,15,'white',258);
 label(document.title,18,335,16,ink,150,'left');
 label('相手　'+roles[d.role],341,335,13,ink,166,'right');
 return c.toDataURL('image/png')
}
let resultFile;
const iosShare=globalThis.webkit?.messageHandlers?.shareReport;
async function prepareReport(){
 const target=$('print');if(!target)return;
 resultFile=null;
 try{
  const data=await paintReport(diagnosis(s),s.cardStyle);
  if(target!==$('print'))return;
  const img=new Image();img.alt=target.textContent;img.src=data;img.id='reportImage';
  await img.decode();
  if(target!==$('print'))return;
  target.replaceChildren(img);
  resultFile=pngFile(data,'iiwake.png');
  const share=root.querySelector('[data-do=share]'),saveButton=root.querySelector('[data-do=save]');
  share.disabled=saveButton.disabled=false;
  if(iosShare){
   saveButton.hidden=true;
   share.innerHTML=icon('share',19)+'画像を保存・シェア';
  }
  else if(!navigator.share||!navigator.canShare?.({files:[resultFile]}))share.hidden=true;
 }catch{if(target===$('print'))$('shareNote').textContent='画像を作れませんでした。画面のスクリーンショットで保存できます。'}
}
function pngFile(data,name){
 const bytes=Uint8Array.from(atob(data.split(',')[1]),x=>x.charCodeAt(0));
 return new File([bytes],name,{type:'image/png'})
}
function useReport(action){
 return deliverImage(action,$('reportImage'),resultFile,$('shareNote'))
}
async function deliverImage(action,img,resultFile,note){
 if(!img||!resultFile)return;
 trialCount(iosShare?'share':action);
 try{
  if(iosShare)await iosShare.postMessage(img.src.split(',')[1]);
  else if(action==='share')await navigator.share({files:[resultFile]});
  else{
   const a=document.createElement('a');a.download=resultFile.name;
   const url=URL.createObjectURL(resultFile);a.href=url;
   document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
   note.textContent='保存した画像をSNSなどでシェアできます。';
  }
 }catch(e){
  if(e.name!=='AbortError')note.textContent='画像を長押し、または右クリックして保存できます。'
 }
}
