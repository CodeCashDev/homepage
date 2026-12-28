// A share card is rendered locally, only for the selected pair of lines.
function momentButton(index,style='quiet'){
 return index<0?'':btn('moment'+index,icon('share',18)+'この言い訳をシェア',style)
}
async function paintMoment(m){
 const actor=new Image();
 actor.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="540" height="714" viewBox="0 0 180 238">'+speakerPortrait(m.role,true,false)+'</svg>');
 // Decode before painting so WebKit never suspends a scaled drawing pass.
 try{await actor.decode()}catch{}
 const c=document.createElement('canvas');c.width=c.height=1080;
 const g=c.getContext('2d'),ink='#212039',gold='#ffd657',paper='#fffaf0',red='#ce3224';
 g.scale(3,3);
 function box(x,y,w,h,color,r=0,stroke=0){
  g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=color;g.fill();
  if(stroke){g.lineWidth=stroke;g.strokeStyle=ink;g.stroke()}
 }
 function type(size){g.font='900 '+size+'px "Hiragino Kaku Gothic ProN","Yu Gothic",Meiryo,sans-serif'}
 function label(text,x,y,size,color,max,align='left'){
  type(size);g.textAlign=align;g.textBaseline='middle';g.fillStyle=color;g.fillText(text,x,y,max)
 }
 function wrap(text,x,y,w,h,largest){
  const units=globalThis.Intl?.Segmenter?[...new Intl.Segmenter('ja').segment(text)].map(a=>a.segment):Array.from(text);
  for(let size=largest;size>=7;size--){
   type(size);const rows=[];let line='';
   for(const unit of units){
    if(line&&g.measureText(line+unit).width>w&&!/^[、。！？）」]/.test(unit)){rows.push(line);line=''}
    line+=unit
   }
   if(line)rows.push(line);
   if(rows.length*size*1.3>h)continue;
   rows.forEach((row,i)=>label(row,x,y+h/2+(i-(rows.length-1)/2)*size*1.3,size,ink,w));
   return
  }
 }
 box(0,0,360,360,paper);
 box(0,0,360,153,gold);
 for(let y=5;y<152;y+=7)for(let x=4;x<360;x+=7)box(x,y,1.4,1.4,'#241b392d');
 try{g.save();g.beginPath();g.rect(0,0,360,153);g.clip();g.drawImage(actor,0,31,102,135);g.restore()}catch{label('？',53,92,44,ink,64,'center')}
 box(12,9,111,23,ink,5);label(m.heading,67,21,12,'white',102,'center');
 box(98,41,246,98,ink,13);box(98,38,246,98,'white',13,2.5);
 label(roles[m.role],110,55,13,red,160);wrap(m.prompt,110,66,223,61,18);
 box(0,152,360,3,ink);
 box(16,177,328,117,ink,13);box(16,174,328,117,'#fff',13,2.5);
 box(26,163,66,24,ink,6);label(m.turn?'弁明':'言い訳',59,176,14,'white',60,'center');
 box(161,162,168,25,'#9ce4d6',6,2);
 label(m.badge||'使用カード　'+m.word,245,175,13,ink,155,'center');
 wrap(m.answer,30,190,300,93,21);
 label(document.title,16,325,17,ink,165);
 g.save();g.translate(265,325);g.rotate(-.045);
 box(-77,-19,154,38,m.won?'#b4eddf':'#ffddd1',7,2.5);
 label('最終判定',-67,0,11,ink,49);
 label(m.won?'成功！':'失敗！',28,0,22,m.won?'#075348':red,75,'center');g.restore();
 box(0,0,360,360,'transparent',0,7);
 return c.toDataURL('image/png')
}
function previewMoment(index){
 const entry=s.archive[index];
 if(!entry?.lines?.length)return;
 const old=panel.open?Array.from(panel.childNodes):null,position=panel.scrollTop;
 const date=daily?.day;
 const heading=daily?dayLabel(date)+'のお題':entry.n+'問目';
 const labels=entry.lines.map((line,i)=>btn('pair'+i,i?'追及'+i:'最初の返事','pair','aria-pressed="false"')).join('');
 modal('シェア画像を確認',`<div id="moment">
  ${entry.lines.length>1?'<div class="pairs">'+labels+'</div>':''}
  <div class="print" id="momentPreview"></div>
  <p class="hint" id="momentNote" role="status"></p>
  <div class="sharebar">${btn('sendMoment',icon('share',17)+'シェア','cta gold','disabled')}${btn('saveMoment','画像を保存','cta','disabled')}</div>
  ${old?btn('backMoment','振り返りに戻る','quiet'):''}</div>`);
 const view=$('moment'),target=$('momentPreview'),note=$('momentNote');
 const send=view.querySelector('[data-do=sendMoment]'),save=view.querySelector('[data-do=saveMoment]');
 let current=0,file,img;
 async function pick(i){
  current=i;send.disabled=save.disabled=true;
  const line=entry.lines[i],prompt=i?entry.lines[i-1].reply:entry.q;
  const words=successWords(entry);
  const badge=!i&&words.length?words.length+'語で成功！':'';
  const m={badge,heading,role:entry.role,word:entry.lines[0].word,turn:i,prompt,answer:line.text,won:entry.won};
  view.querySelectorAll('.pair').forEach((el,j)=>el.setAttribute('aria-pressed',String(j===i)));
  target.textContent='画像を準備中…';
  if(safetyWarning(line.text)){target.textContent='この返事には共有できない表現が含まれています。';note.textContent='';return}
  note.textContent='入力した返事も画像に載ります。個人情報がないか確認してね。';
  try{
   const data=await paintMoment(m);
   if(current!==i||!view.isConnected)return;
   img=new Image();img.src=data;img.alt=[m.heading,roles[m.role],prompt,badge||'使用カード '+m.word,m.answer,m.won?'成功':'失敗'].join('　');
   target.replaceChildren(img);
   file=pngFile(data,'iiwake-'+(date||entry.n)+'-'+(i+1)+'.png');
   send.hidden=!iosShare&&!(navigator.share&&navigator.canShare?.({files:[file]}));
   save.hidden=!!iosShare;
   if(iosShare)send.textContent='画像を保存・シェア';
   send.disabled=save.disabled=false
  }catch{target.textContent='画像を作れませんでした。';note.textContent='会話をスクリーンショットで保存できます。'}
 }
 view.onclick=e=>{
  const id=e.target.closest('button')?.dataset.do;
  if(!id)return;
  if(id.startsWith('pair'))return pick(+id.slice(4));
  if(id==='backMoment'){panel.replaceChildren(...old);panel.scrollTop=position;return}
  if(id==='saveMoment'||id==='sendMoment')return deliverImage(id==='sendMoment'?'share':'save',img,file,note)
 };
 pick(0)
}
