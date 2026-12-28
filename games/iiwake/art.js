// The characters are drawn as inked vector layers. The eyes, ears and accessories change by speaker.
const paths={
trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
calendar:'M3 5h18v16H3zM3 10h18M8 3v4m8-4v4M8 14h1m3 0h1m3 0h1M8 17h1m3 0h1',
gear:'M9.5 3l.5-1h4l.7 2.2 2.1.9 2.1-1 2.5 3.6-1.6 1.9.3 2.4-.3 2.4 1.6 1.9-2.5 3.6-2.1-1-2.1.9L14 22h-4l-.7-2.2-2.1-.9-2.1 1-2.5-3.6 1.6-1.9-.3-2.4.3-2.4-1.6-1.9 2.5-3.6 2.1 1 2.1-.9ZM12 8.5a3.5 3.5 0 1 0 .01 0Z',
book:'M12 6C8 4 5 4 2 5v14q5-1 10 1 5-2 10-1V5q-5-1-10 1v14',
sound:'M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8m3-11q7 7 0 14',
mute:'M3 9h4l5-5v16l-5-5H3ZM16 9l6 6m0-6-6 6',
help:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20M9 9c0-5 8-4 6 0-.6 1.6-3 1.5-3 4m0 3v.5',
close:'M5 5l14 14M19 5 5 19',
cards:'M8 5h13v16H8zM4 17 2 3l12-2m0 10-2 2 2 2 2-2z',
heart:'M12 21 3 12C-2 4 7 0 12 7 17 0 26 4 21 12Z',
dice:'M4 3h16q1 0 1 1v16q0 1-1 1H4q-1 0-1-1V4q0-1 1-1M7 7h.3M17 17h.3M12 12h.3M17 7h.3M7 17h.3',
share:'M12 3v11m-4-7 4-4 4 4M6 10H3v11h18V10h-3',
replay:'M3 11a9 9 0 1 1 2 7M3 5v6h6',
star:'m12 2 3 7 7 .4-5.5 5 2 7L12 18l-6.5 3.4 2-7-5.5-5L9 9Z'
};
const icon=(key,size=22)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="'+(key==='heart'||key==='star'?'currentColor':'none')+'" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[key]+'"/></svg>';
function portrait(i,bad=false,happy=false){
 const fur=['#344060','#ea9759','#faf2de','#fff8eb','#ca8956','#9891ab'][i],coat=['#394469','#a55670','#448477','#e68755','#579399','#544c6b'][i],ink='#1d1d38',light='#fff9ea';
 const ears=i===3?'<path d="M58 78Q15 2 43 3Q61 0 83 68M123 75Q160 -5 134 2Q114 7 99 68"/><path d="M62 58 46 19M119 58l13-39" stroke="#ffb2af" stroke-width="8"/>':i===4||i===5?'<circle cx="39" cy="62" r="26"/><circle cx="139" cy="62" r="26"/><circle cx="39" cy="62" r="13" fill="#9d6160"/><circle cx="139" cy="62" r="13" fill="#9d6160"/>':'<path d="M23 100 18 26Q19 14 32 21L73 47Q92 42 108 47L148 21Q163 13 162 28L157 100"/><path d="M30 68 27 31 59 52M149 68l4-37-33 22" fill="#ffbaa6" stroke-width="3"/>';
 const glasses=i===0?'<path fill="#fff" fill-opacity=".19" d="M31 88H80Q80 120 55 120T31 88ZM100 88H149Q149 120 125 120T100 88Z"/><path d="M80 93Q90 86 100 93M17 84L31 91M149 91 162 83"/><path d="M40 102l7-9m62 9 7-9" stroke="#fff" stroke-width="4"/>':i===2||i===5?'<circle cx="56" cy="98" r="24" fill="none"/><circle cx="124" cy="98" r="24" fill="none"/><path d="M80 98Q90 90 100 98"/>':'';
 return `<g stroke="${ink}" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round">
 <g fill="${coat}"><path d="M2 238Q-2 155 58 148H122Q178 150 181 238Z"/><path fill="${light}" d="M48 143 90 229 134 143Z"/>
 <path fill="#ee5548" d="M71 159 84 179 73 211 90 230 108 211 97 179 109 159Z"/><path d="M85 179H96"/>
 <path d="M47 148 27 174 52 179 42 193 87 232ZM132 148 153 174 128 179 138 193 93 232Z"/></g>
 <g fill="${fur}">${ears}<path d="M23 78Q38 42 90 43Q142 42 157 78L166 104 158 104 169 118 156 119Q139 159 90 159Q40 159 22 119L11 117 23 105 14 103Z"/>
 <path stroke="none" d="M24 89 48 57H131L155 89Z"/>
 ${i===0?'<path fill="#252c49" stroke="none" d="m66 47 11 18 1-20 13 24 6-25 8 21 9-16Z"/>':''}
 <path d="M23 114Q63 119 90 83Q117 119 157 114Q143 157 90 157Q40 157 23 114" fill="${light}" stroke="none"/>
 <path d="M32 124 9 120m25 12-20 4m134-12 23-4m-25 12 20 4" stroke-width="3"/>
 <path d="M83 113Q90 108 97 113L90 119Z" fill="${ink}"/>
 <path fill="none" d="${bad?'M77 137Q90 116 103 137':happy?'M74 125Q90 147 106 125':'M90 119V125Q84 133 77 128M90 125Q96 133 103 128'}" stroke-width="3.6"/>
 <g class="blink" fill="${ink}">${happy?'<path d="M47 103q10-15 20 0m46 0q10-15 20 0" fill="none"/>':'<ellipse cx="59" cy="100" rx="5" ry="8"/><ellipse cx="121" cy="100" rx="5" ry="8"/>'}</g>
 <path d="${bad||i===0&&!happy?'M45 75 73 83m34 0 28-8':'M47 78q10-5 20 0m46 0q10-5 20 0'}" stroke="${i===0?'#fff0cf':ink}" fill="none" stroke-width="5"/>
 <path d="M37 114h9m88 0h9" stroke="#ed9287" stroke-width="5"/>${glasses}
 ${i===1||i===3?'<g fill="#fc6753"><circle cx="135" cy="57" r="10"/><circle cx="153" cy="57" r="10"/><circle cx="144" cy="58" r="6" fill="#ffdb4f"/></g>':''}
 ${bad?'<path d="M135 43q0 10-11 10m13 5q-11 0-11 10m16-25q0 10 11 10m-11 5q11 0 11 10" stroke="#e54333" stroke-width="5" fill="none"/>':''}
 <path d="M22 184Q13 209 37 215L112 221 110 189 52 194M155 183Q169 211 152 218L80 229 68 199 135 192" fill="${coat}"/>
 <path d="M80 227Q58 234 49 220Q40 198 70 199Z" fill="${light}"/><path d="M109 190Q124 181 133 193L111 196" fill="${light}"/></g></g>`
}
// The six solo speakers are people. Animal portraits are the party seats.
function speakerPortrait(i,bad=false,happy=false){
 const ink='#242139';
 const [hair,shine,skin,coat]=[
  ['#353548','#646782','#ffc594','#405276'],
  ['#817686','#bdb1be','#ffcdad','#92527a'],
  ['#643638','#a25447','#ffd2ae','#dd5b46'],
  ['#292943','#505170','#ffd5b8','#4467aa'],
  ['#663d33','#9b5941','#ffc196','#308777'],
  ['#bbb7ae','#e4e3dc','#efad81','#465f73']
 ][i];
 const path=(d,fill='none',line=4,stroke=ink)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${line}"/>`;
 const oval=(x,y,rx,ry,fill,line=0)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke-width="${line}"/>`;
 const back=[
  'M33 100Q13 61 26 36L20 25L45 27Q92 -6 147 24L141 31Q165 49 147 99Z',
  'M30 124Q5 121 17 87Q4 56 30 48Q27 20 60 24Q80 -2 104 17Q139 10 144 39Q169 45 158 72Q173 98 148 109L142 131Z',
  'M30 148Q11 117 22 84Q10 50 40 30Q66 7 103 25Q159 20 157 83Q172 119 151 147L143 137L133 157H45L39 140Z',
  'M27 165Q7 115 20 59Q26 14 84 14Q151 10 156 69L160 156L147 151L138 167Z',
  'M35 103L16 84L21 61L10 55L29 36L26 21L58 25L71 7L89 17L124 10L126 25L151 28L149 44L166 60L154 70L154 97Z',
  'M27 107L12 94L20 83L11 72L22 62L15 44L48 57L127 55L162 42L155 61L168 69L157 83L164 97L144 108Z'
 ];
 const fringe=[
  'M31 94L27 57Q33 20 83 19L122 21L137 33L151 47L146 95L135 81L128 49Q86 68 58 49L49 64L41 59L42 86Z',
  'M31 93Q14 71 37 49Q32 33 63 29Q100 5 134 40Q166 55 146 92L131 63Q104 61 97 43Q87 65 59 58Q46 75 38 67Z',
  'M33 102Q16 50 51 33Q92 11 108 34Q142 24 151 71L144 105L134 83Q132 57 102 48Q75 78 45 70L47 83Z',
  'M35 130L21 74Q22 17 83 17Q163 11 148 122L139 99L132 66L106 46L113 68L92 52L58 69L66 53L43 73Z',
  'M34 95L25 55L54 33L70 26L116 21L148 49L144 97L130 78L119 59L101 70L107 50L71 69L76 53L52 73L48 61Z',
  'M33 95L18 73L26 58L20 51L48 60L44 78ZM146 97L157 72L152 62L158 50L132 60L136 80Z'
 ];
 const clothes=[
  path('M49 157L90 217L131 157L110 148H69Z','#fff')+path('M78 166L90 158L102 166L96 177L104 204L90 221L76 204L84 177Z','#e24c43',3)+path('M31 174L46 188L38 194L69 226M146 174L131 188L139 194L111 226'),
  path('M48 158Q48 195 90 207Q131 192 131 158Q90 182 48 158Z','#f5af70')+path('M66 173L124 217M119 171L88 188'),
  path('M45 165L68 176Q90 187 112 176L135 165V236H45Z','#fff2cf')+path('M45 165L33 173L44 212V235H58L55 163ZM135 165L147 173L136 212V235H122L125 163Z','#91dac4')+path('M65 209H114V236H65Z','#91dac4',3),
  path('M55 153L89 198L125 153L109 147H68Z','#fff')+path('M65 152L46 162L51 177L76 165M114 152L133 162L128 177L103 165','#fff')+path('M89 198V224'),
  path('M45 154Q22 124 19 166Q27 183 90 199Q159 180 162 163Q160 124 134 154L90 174Z','#6ccbbd')+path('M72 193L67 220M107 193L112 220','#fff',4),
  path('M54 157L90 178L124 157L108 148H72Z','#fff4dd')+path('M37 166L58 195L90 178L125 195L143 166M90 178V230')+oval(101,198,3,3,'#efe9da')
 ];
 const round=i!==0&&i!==5;
 const shape=round?'M32 93Q30 24 91 25Q151 28 148 93L145 118Q139 152 90 157Q42 152 35 118Z':
  'M32 91Q29 23 90 23Q151 23 148 91L144 128L120 152Q90 163 59 152L36 128Z';
 const eye=x=>happy?path('M'+(x-10)+' 98q10-16 20 0','none',5):
  oval(x,96,6,9,ink)+oval(x+2,93,1.8,2,'#fff');
 const brow=bad||i===0&&!happy?'M48 75L74 82M106 82L132 75':happy?'M49 77Q59 71 71 76M108 76Q120 71 131 77':'M49 76Q61 73 73 80M107 77Q118 67 131 72';
 const smile=happy?'M74 123Q90 130 106 123Q102 140 90 140Q77 139 74 123Z':bad?'M77 135Q90 125 103 135':'M80 131Q89 124 101 130';
 return `<g data-speaker="${i}" stroke="${ink}" stroke-linecap="round" stroke-linejoin="round" stroke-width="4">
  ${i===2?oval(52,34,30,30,hair,4)+path('M33 24Q43 11 59 15','none',5,shine):''}
  ${path(back[i],hair)}
  ${path('M6 242L12 194Q15 164 65 154L115 154Q165 164 168 194L174 242Z',coat,5)}
  ${path('M70 130L67 158Q90 185 113 158L110 130Z',skin)}
  ${clothes[i]}
  ${oval(32,103,11,15,skin,4)+oval(148,103,11,15,skin,4)}
  ${path(shape,skin,4.5)}
  ${path(fringe[i],hair)}
  ${i===5?path('M65 40Q73 33 90 35M68 49Q81 44 96 47','none',2.4,'#c68062'):path('M49 46Q63 30 84 32M91 31L99 32','none',5,shine)}
  ${i===2||i===1?oval(30,120,5,5,'#fff7c5',2.5)+oval(150,120,5,5,'#fff7c5',2.5):''}
  ${path(brow,'none',i===0||i===5?5:3.6)}
  <g class="blink">${eye(61)+eye(119)}</g>
  ${path('M91 102L87 113L93 114','none',3,'#ac664f')}
  ${oval(52,114,9,3,'#f39581')+oval(128,114,9,3,'#f39581')}
  ${i===5?path('M90 119Q69 114 64 132L89 126L116 132Q110 115 90 119Z',hair,3):''}
  ${path(smile,happy?'#e66f69':'none',3.7)}
  ${i===0?path('M35 87H81V99Q79 111 62 110Q38 112 35 87ZM145 87H99V99Q101 111 118 110Q142 112 145 87ZM81 94Q90 89 99 94M28 89L35 91M145 91L152 89','#ffffff21',4):''}
  ${i===1?oval(60,98,20,16,'#ffffff20',3.8)+oval(120,98,20,16,'#ffffff20',3.8)+path('M80 96Q91 89 100 96M29 90L40 94M140 94L151 90'):''}
  ${i===3?path('M25 83C18 79 17 108 25 111L35 111V83ZM144 81H155Q164 95 155 111H144Z','#ffd55b')+path('M150 111Q149 137 119 137')+oval(116,137,7,4,ink):''}
  ${path('M28 192L34 209L116 202L120 230L37 235Q4 236 9 209L14 189M151 192L144 209L72 199L66 228L142 235Q173 235 169 210L165 189',coat)}
  ${path('M71 201L56 199Q36 198 37 213Q36 226 65 226ZM146 207Q143 193 114 206L114 222L142 218Z',skin,3.8)}
 </g>`
}

function officeBackdrop(){return ` <g stroke="#3c5368" stroke-width="3"><rect x="-8" y="-10" width="155" height="168" fill="#d1f3e9"/><path d="M0 79H30V41H70V114H94V72H131V153H0" stroke="none" fill="#a0dad5"/><path d="M0 0H145V151H0Z" fill="url(#blinds)"/><path d="M130 0V105"/><circle cx="130" cy="108" r="4" fill="white"/>
 <path d="M0 156H154V165H0M279 179H420V218H279Z" fill="#f4d8a7"/><path d="M295 185V211M363 185V211M310 191H330M381 191H402"/>
 <path d="M350 173q-25-16-9-26t17 11q-6-49 15-45t-1 48q26-36 32-15t-31 27" fill="#328b78"/><path d="M343 160H392L385 179H350Z" fill="#fff8e7"/>
 <path d="M0 207H420V234H0Z" fill="#e7a966"/></g>
`}
function setting(i){
 if(i===2)return `<g stroke="#34283d" stroke-width="3">
  <path d="M-5 -4H141V155H-5Z" fill="#fff0bd"/><path d="M-5 9H128V142H-5Z" fill="#b2e6fa"/>
  <path d="M52 9V142M-4 108H128" fill="none"/><path d="M-5 -3H40Q36 37 15 66L31 164H-4" fill="#f68470"/>
  <path d="M-5 64H19V73H-5" fill="#ffe178"/>
  <rect x="223" y="-4" width="201" height="170" fill="#f9d196"/>
  <path d="M327 0V165M225 106H420M308 45V63M345 45V63" stroke-linecap="round"/>
  <path d="M0 162H420V207H0" fill="#fff1d4"/><path d="M0 207H420V236H0" fill="#e99865"/>
 </g>`;
 if(i===4||i===5)return `<g stroke="#302c45" stroke-width="3">
  <path fill="#b1e8fe" d="M-4 -4H424V210H-4Z"/>
  <path fill="white" d="M5 53Q4 38 21 37C25 10 70 10 67 33Q90 30 90 53Z"/>
  <path fill="#eef0db" d="M143 125V49H211V89H265V121H299V68H387V156H420V211H0V129Z"/>
  <path fill="#88d49a" d="M0 62Q33 69 23 100Q58 93 73 157L310 155Q308 113 351 124C351 95 392 77 398 111L423 94V212H-3Z"/>
  <path fill="#e8be83" d="M0 170H420V237H0Z"/><path fill="#efa96a" d="M0 186H420V201H0Z"/>
 </g>`;
 return officeBackdrop()
}

function sceneArt(i,bad,happy){
 const wall=['#84d3c7','#f4b585','#f7b7b4','#a8d5f4','#c0ace2','#c4d489'][i];
 return `<svg viewBox="0 0 420 234" preserveAspectRatio="xMinYMax slice" class="stage" aria-hidden="true">
 <defs><pattern id="dot" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".9" fill="#393655" opacity=".23"/></pattern>
 <pattern id="blinds" width="20" height="15" patternUnits="userSpaceOnUse"><path d="M0 2H22" stroke="#509099" stroke-width="2"/></pattern></defs>
 <path fill="${wall}" d="M0 0h420v234H0z"/><path fill="url(#dot)" d="M0 0h420v234H0z"/>
${setting(i)}
 <g class="actor">${speakerPortrait(i,bad,happy)}</g><path fill="#fff9ea" stroke="#232338" stroke-width="3" d="m248 211 79-9 35 22-84 7z"/><path d="m275 214 46-5m-39 10 47-5m-40 10 29-4" stroke="#aaa2a7" stroke-width="2"/>
 <g stroke="#22203a" stroke-width="3" fill="#ffe89d"><path d="M204 190q28-4 15 14t-23 4"/><path d="M171 185h35v32q-18 6-35 0Z"/></g></svg>`
}
