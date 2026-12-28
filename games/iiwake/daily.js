// The UTC day number offset by 9 hours is the same on every device at a given instant.
const dailyKey='iiwake.daily.v1',dailyLink='https://www.codetas.com/games/iiwake/#daily';
const dayMs=86400000,japanOffset=9*3600000;
const japanDay=(ms=Date.now())=>Math.floor((ms+japanOffset)/dayMs);
function dayLabel(day){
 const d=new Date(day*dayMs);
 return (d.getUTCMonth()+1)+'月'+d.getUTCDate()+'日'
}
// Everyday situations with a single, visible surprise. Bind each to an
// existing incident so the question, speaker, follow-ups and judge agree.
const dailyThemes=`
パジャマで来た|結婚式 卒業式 デート 同窓会 お見合い 入学式 初詣 成人式 花火大会 お誕生日会 お花見 お茶会
注文する量を間違えた|餃子 プリン ピザ おにぎり ハンバーガー 唐揚げ ドーナツ たこ焼き オムライス 肉まん ハンバーグ シュークリーム
冷凍庫に入れた|教科書 漫画 日記帳 手紙 アルバム 賞状 辞書 チケット ノート 写真 雑誌 手帳
突然走り出した|水族館 図書館 映画館 動物園 商店街 遊園地 近所のスーパー 美術館 博物館 デパート お化け屋敷 駅前のカフェ
勝手に色を塗った|スニーカー 水筒 目覚まし時計 ゲーム機 帽子 リュック イヤホン ぬいぐるみ カメラ サングラス 腕時計 マグカップ
見当違いの返事をした|バーベキュー 結婚式 お花見 キャンプ 文化祭 クラス会 パーティー 合宿 ハイキング お茶会 バス旅行 新年会
勝手にワサビを入れた|シュークリーム プリン たこ焼き ハンバーグ ドーナツ クッキー 肉まん 大福 ピザ たい焼き サンドイッチ オムライス
練習中に変顔をした|合唱 バレエ 野球 空手 ダンス 演劇 バスケ 剣道 卓球 テニス サッカー ミュージカル
巨大なぬいぐるみを持参した|お見合い デート 入学式 花火大会 卒業式 お花見 結婚式 同窓会 初詣 成人式 ドライブ お茶会
カレーの匂いがついた|手紙 教科書 漫画 日記帳 辞書 アルバム チケット ノート 楽譜 手帳 卒業文集 地図
入り口で靴を脱いだ|映画館 水族館 近所のスーパー 動物園 パン屋 デパート 図書館 美術館 遊園地 博物館 植物園 ゲームセンター
人の分を食べた|プリン ショートケーキ 唐揚げ シュークリーム ハンバーグ ピザ たい焼き 大福 メロンパン ドーナツ 肉まん どら焼き
借り物を出品した|ゲーム機 リュック サングラス ネクタイ スニーカー カメラ マフラー 腕時計 イヤホン 帽子 充電器 バッグ
写真を白黒にした|運動会 お花見 キャンプ 文化祭 結婚式 卒業旅行 バーベキュー 新年会 遠足 パーティー クラス会 祭り
左右違う靴を履いた|デート 卒業式 お見合い 結婚式 成人式 入学式 同窓会 初詣 花火大会 家族旅行 お花見 お誕生日会
弁当しか持ってこなかった|野球 テニス 剣道 卓球 サッカー 柔道 バスケ バドミントン 水泳 ダンス 体操 バレーボール
一人分だけ激辛にした|オムライス お好み焼き ハンバーグ ピザ おにぎり たこ焼き コロッケ 餃子 エビフライ 唐揚げ 肉まん サンドイッチ
知らない人に手を振った|バス停 映画館 動物園 商店街 水族館 デパート 海辺の公園 遊園地 近所のスーパー 空港のロビー パン屋 駅前のカフェ
タイムカプセルに入れた|充電器 腕時計 帽子 イヤホン ゲーム機 スニーカー 目覚まし時計 リュック サングラス お守り 水筒 ぬいぐるみ
髪を緑に染めた|卒業式 結婚式 デート 成人式 初詣 同窓会 お見合い お花見 花火大会 入学式 クリスマス会 家族旅行
深夜に何度も連絡した|お花見 クラス会 運動会 試食会 合宿 文化祭 遠足 バーベキュー お茶会 読書会 キャンプ パーティー
勝手に形を変えた|ピザ サンドイッチ お好み焼き ホットケーキ ハンバーグ オムライス どら焼き コロッケ ショートケーキ カステラ おにぎり クッキー
顔を見て隠れた|近所のスーパー 映画館 遊園地 商店街 図書館 水族館 パン屋 駅前のカフェ 動物園 ゲームセンター デパート バス停
勝手に名前を書いた|ノート 教科書 辞書 漫画 手帳 参考書 アルバム 日記帳 本 地図 楽譜 スケッチブック
サングラスを外さなかった|お見合い 結婚式 卒業式 食事会 同窓会 デート 入学式 お茶会 記念撮影 お誕生日会 初詣 オフ会
人の分をあげた|ハンバーガー プリン おにぎり シュークリーム たい焼き ドーナツ 大福 ピザ 肉まん サンドイッチ どら焼き ショートケーキ
泥だらけにした|ぬいぐるみ マフラー ネクタイ 腕時計 サングラス リュック カメラ 手袋 帽子 お守り 目覚まし時計 イヤホン
後ろを向いていた|ダンス 合唱 テニス サッカー 卓球 バスケ 空手 バレエ 野球 ミュージカル 体操 演劇
人のふりをしていた|駅前のカフェ 映画館 図書館 パン屋 水族館 動物園 デパート 遊園地 美術館 ラーメン屋 博物館 近所のスーパー
知らない人を連れてきた|デート 家族旅行 結婚式 同窓会 お見合い クリスマス会 お茶会 お誕生日会 お花見 食事会 ドライブ 初詣
一口だけ残した|ショートケーキ オムライス ハンバーグ どら焼き シュークリーム プリン ピザ メロンパン おにぎり たい焼き ハンバーガー ドーナツ
暗号を送った|運動会 お茶会 バーベキュー キャンプ 文化祭 読書会 卒業旅行 お花見 クラス会 ハイキング 遠足 新年会
`.trim().split('\n').map(row=>{
 const [impact,subjects]=row.split('|');
 return {impact,subjects:subjects.split(' ')}
});
const dailyEpoch=Date.UTC(2026,11,13)/dayMs;
function dailyScene(day){
 // Rotate the starting theme each month-sized block. Each pass uses
 // a different set of subjects, including across the cycle boundary.
 const n=dailyThemes.length,cycle=n*dailyThemes[0].subjects.length;
 const offset=((day-dailyEpoch)%cycle+cycle)%cycle;
 const pass=Math.floor(offset/n);
 const {impact,subjects}=dailyThemes[(offset+pass*8)%n];
 return impacts.findIndex((value,i)=>value===impact&&incidentInfo[i].subject===subjects[pass])
}
function dailyDeal(day){
 const scene=dailyScene(day),hand=[];
 // Disperse adjacent days before the first draw as well as the later draws.
 let seed=(day^0x71ab29^(day<<26))>>>0;
 function index(n){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  return Math.floor(seed*n/4294967296)
 }
 // One everyday word plus four from the full collection. No overlapping words.
 for(let i=0;i<5;i++){
  const pool=(i?deck:deck.slice(0,64)).filter(w=>!hand.some(x=>x.includes(w)||w.includes(x))&&!scenes[scene][1].includes(w));
  hand.push(pool[index(pool.length)])
 }
 return {scene,hand}
}
function dailyRecord(day=japanDay()){
 try{
  const r=JSON.parse(localStorage.getItem(dailyKey));
  if(r?.day===day&&r.state?.scene===dailyScene(day))return r
 }catch{}
 return null
}
let daily=null;
function beginDaily(retry=false){
 const day=japanDay(),{scene,hand}=dailyDeal(day),record=dailyRecord(day);
 const solo=daily?.solo||{state:s,draft};
 const saved=!retry&&record?.state?restoreGame(record.state):null;
 const expected=hand.filter(w=>w!==saved?.chats[0]?.word);
 const resume=saved&&saved.scene===scene&&saved.archive.length<=1&&
  (!saved.chats.length||hand.includes(saved.chats[0].word))&&
  JSON.stringify(saved.hand)===JSON.stringify(expected);
 daily={day,solo,cleared:!!record?.cleared};
 s=resume?saved:{...fresh(),scene,hand,seen:[scene],dealt:hand.slice()};
 s.mute=solo.state.mute;
 draft='';save();render();window.scrollTo(0,0)
}
function saveDaily(){
 if(daily.day!==japanDay())return;
 daily.cleared=!!(daily.cleared||s.round||dailyRecord()?.cleared);
 localStorage.setItem(dailyKey,JSON.stringify({day:daily.day,cleared:daily.cleared,state:s}))
}
function leaveDaily(){
 if(!daily)return;
 ({state:s,draft}=daily.solo);
 daily=null
}
function dailyStats(){
 return '<div class="stats dailyStats"><b>'+icon('calendar',18)+dayLabel(daily.day)+'のお題</b><span>全員共通の1問</span></div>'
}
function dailyOutcome(){
 return wordBadge(successWords(s.archive[0]))+'<div class="dailyAnswer"><div class="sp"><b>お題</b><span>使用カード　'+safe(s.chats[0].word)+'</span></div><p>'+safe(scenes[s.scene][1])+'</p></div>'+
  '<div class="mine">'+safe(s.chats.at(-1).text)+'</div>'+feedback(s.last)+
  momentButton(0,'cta gold')+
  btn('dailyRetry',daily.day===japanDay()?'同じ手札でもう一度':'今日のお題に挑戦','cta')+
  '<div class="homeLinks"><button class="logs" data-party="home">ホーム</button>'+btn('dailyLink','お題のリンクをコピー','logs')+'</div>'
}
async function copyDailyLink(){
 try{await navigator.clipboard.writeText(dailyLink);say('今日のお題のリンクをコピーしました')}
 catch{modal('今日のお題のリンク','<input id="link" aria-label="今日のお題のリンク" readonly value="'+dailyLink+'">'+btn('close','閉じる','cta gold'));$('link').select()}
}
