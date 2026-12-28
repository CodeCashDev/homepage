// GitHub Pages serves solo and daily play. The room link opens the hosted two-player client.
const partyUI=(()=>{
 const button=(id,label,style='cta',extra='')=>`<button type="button" class="${style}" data-party="${id}" ${extra}>${label}</button>`;

 const route=hash=>{try{history.replaceState(null,'',location.pathname+hash)}catch{}};
 function stop(){
  leaveDaily();root.inert=false;panel.close();window.scrollTo(0,0)
 }
 function home(){
  stop();route('#home');
  root.innerHTML=`<div class="front"><div class="cover">
    <div class="tools"><a class="portalBack" href="/games/#list"><img src="/games/art/logo.svg?v=2" width="25" height="25" alt="">ゲーム一覧</a>${btn('help',icon('help'),'','aria-label="遊び方"')}${btn('menu',icon('gear',19)+'設定','homeSettings','aria-label="設定"')}</div>
    <div class="ribbon">そのピンチ、どう切り抜ける？</div>
    <h1>${gameLogo}</h1>
    <svg class="cast" viewBox="0 0 420 205" aria-hidden="true">
     <g transform="translate(6 27) rotate(-9 78 110) scale(.88)">${speakerPortrait(0,true)}</g>
     <g transform="translate(254 27) rotate(9 80 114) scale(.89)">${speakerPortrait(3)}</g>
     <g transform="translate(110 3) scale(1.11)">${speakerPortrait(4,false,true)}</g>
    </svg>
    <strong class="shout">本当に？</strong><strong class="shout right">待って！</strong>
   </div>
   <section class="choices">
    <div class="best">${icon('star',19)}自己ベスト <b>${s.best}</b> 回</div>
    ${button('solo','ひとりで遊ぶ','cta mainplay')}
    <a class="cta gold mainplay" href="${roomHost}/#friends" target="_blank" rel="noopener noreferrer" aria-label="友達と遊ぶ、2人用の対戦サイトを新しいタブで開く">友達と遊ぶ<span>2人 ↗</span></a>
    ${button('daily',icon('calendar',23)+'今日のお題<span id="todayLabel">'+dailyLabel()+'</span>','cta sky mainplay')}
    ${soloStarted&&s.last?.kind!=='no'&&(s.turns||s.hand.length>5||draft)?button('continue','続きから','logs'):''}
   </section>
  </div>`
 }

 function action(id){
  if(waiting)return;
  if(id==='home')return home();
  if(id==='daily'){stop();route('#daily');beginDaily();return}
  if(id==='solo'||id==='continue'){
   stop();
   // A deliberate new start draws from the same unused pool. Restoring
   // #solo on refresh must leave both the prompt and the streak alone.
   if(id==='solo'&&soloStarted){
    s=replay(s);draft='';
   }
   soloStarted=true;save();route('#solo');render();return
  }
 }
 document.addEventListener('click',e=>{
  const button=e.target.closest('[data-party]');
  if(button)action(button.dataset.party)
 });
 function launch(){
  if(location.hash==='#daily'||new URLSearchParams(location.search).get('daily')==='1')return action('daily');
  if(location.hash==='#solo')return action('continue');
  home()
 }
 // Refresh the entry point at Japan midnight without deleting an answer in progress.
 function dailyLabel(){
  const record=dailyRecord();
  return record?.cleared?'クリア済み':record?.state?.chats?.length?'挑戦中':dayLabel(japanDay())
 }
 let dayTimer;
 function checkDate(){
  clearTimeout(dayTimer);
  if($('todayLabel'))$('todayLabel').textContent=dailyLabel();
  if(daily&&daily.day!==japanDay()&&!waiting&&!panel.open){
   if(!draft&&!s.chats.length)beginDaily();
   else if(s.last){
    root.querySelector('[data-do=dailyRetry]').textContent='今日のお題に挑戦'
   }
   else if(!$('newDay'))root.querySelector('.dailyStats').innerHTML='<b>'+dayLabel(daily.day)+'のお題</b><button id="newDay" data-party="daily">今日のお題へ</button>'
  }
  dayTimer=setTimeout(checkDate,dayMs-(Date.now()+japanOffset)%dayMs+50)
 }
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkDate()});
 panel.addEventListener('close',checkDate);
 window.addEventListener('pageshow',checkDate);
 window.addEventListener('hashchange',launch);
 launch();
 return {home}
})();
