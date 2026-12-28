// Aggregates stay on the device and are only copied by explicit action.
const trialKey='iiwake.trials.v1';
const trialLabels={days:'遊んだ日数',solo:'ひとりで遊んだ回数',today:'今日のお題に挑戦',questions:'回答したお題',follow:'追及を受けた回数',won:'成功',lost:'失敗',design:'診断のデザイン変更',save:'画像の保存操作',share:'画像の共有操作'};
function trialRead(){
 const data={};
 try{
  const src=JSON.parse(localStorage.getItem(trialKey));
  for(const k of [...Object.keys(trialLabels),'last'])if(Number.isSafeInteger(src?.[k])&&src[k]>0)data[k]=src[k]
 }catch{}
 return data
}
function trialCount(...events){
 try{
  const d=trialRead(),day=japanDay();
  if(events.includes('answer')&&day>(d.last||0)){d.last=day;events.push('days')}
  for(const k of events)if(Object.hasOwn(trialLabels,k))d[k]=(d[k]||0)+1;
  localStorage.setItem(trialKey,JSON.stringify(d))
 }catch{}
}
function trialView(){
 const d=trialRead();
 modal('試遊レポート','<p>この端末のひとりプレイと今日のお題の集計です。回答文は含まず、自動送信もしません。</p>'+
 Object.entries(trialLabels).map(([k,label])=>'<div class="trialRow"><span>'+label+'</span><b>'+(d[k]||0)+'</b></div>').join('')+
 '<p>保存と共有はボタンを押した回数です。</p>'+btn('copyTrial','集計をコピー','cta gold')+btn('menu','設定に戻る','quiet'))
}
async function copyTrial(){
 const report=Array.from(panel.querySelectorAll('.trialRow'),row=>row.firstChild.textContent+' '+row.lastChild.textContent).join('\n');
 try{await navigator.clipboard.writeText('その言い訳、通る？　試遊レポート\n'+report);panel.querySelector('[data-do=copyTrial]').textContent='コピーしました'}
 catch{modal('集計を選択してコピー','<textarea aria-label="試遊レポート" rows="10" readonly>'+safe(report)+'</textarea>'+btn('trial','戻る','cta gold'));panel.querySelector('textarea').select()}
}
