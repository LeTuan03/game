'use strict';
const Art = (() => {
  const ink='#462735', cream='#fff6d9', white='#fff9ef', orange='#ff9a32';
  const svg=(s,v='0 0 100 100',extra='')=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${v}" aria-hidden="true" focusable="false" ${extra}>${s}</svg>`;
  const path=(d,fill='none',sw=0,stroke=ink)=>`<path d="${d}" fill="${fill}" stroke="${sw?stroke:'none'}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const oval=(x,y,rx,ry,c,w=0,stroke=ink)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" stroke="${stroke}" stroke-width="${w}"/>`;
  const rect=(x,y,w,h,r,c,b=0,stroke=ink)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${stroke}" stroke-width="${b}"/>`;
  const group=(s,x=0,y=0,scale=1,angle=0)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">${s}</g>`;
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const shine=(x,y,r,c='#fffbe4')=>group(path('M0 -12 Q2 -2 9 0 Q2 2 0 12 Q-2 2 -9 0 Q-2 -2 0 -12',c),x,y,r/12);
  const star=path('M50 5Q54 5 57 11L67 31 89 34Q99 36 92 44L76 61 80 84Q82 94 71 90L50 79 28 90Q19 94 20 84L24 61 8 44Q1 36 11 34L33 31 43 11Q46 5 50 5Z','#ffbf24',6)
    +path('M18 43 39 39 50 17 53 23 44 46 23 49Z','#fff6a3');
  const paw=oval(0,3,7,5.5,ink)+oval(0,0,4.8,4,ink)+[-1,1].map(k=>oval(k*8,-2,2.4,3.1,ink)+oval(k*3,-7,2.4,3.1,ink)).join('');
  const glyphs={
    play:'M9 5L19 12 9 19Z',back:'M14.5 5L7.5 12 14.5 19',close:'M5 5L19 19M19 5L5 19', pause:'M8 6V18M16 6V18', next:'M9 5L16 12 9 19',
    sound:'M3 9H7L12 5V19L7 15H3Z M16 9Q19 12 16 15 M19 6Q25 12 19 18',
    mute:'M3 9H7L12 5V19L7 15H3Z M16 10L21 15M21 10L16 15',
    check:'M4 12L9 17 20 6',retry:'M5 6A8.5 8.5 0 1 1 3.5 15M5 2V8H11',
    home:'M3 11L12 3 21 11V21H15V14H9V21H3Z',
    help:'M8 8C8 2 17 2 16 8 16 11 12 11 12 14M12 19H12.01',
    lock:'M7 11V8A5 5 0 1 1 17 8V11M5 11H19V21H5Z',
    gear:'M10 2H14L15 5 17 6 20 5 22 9 20 11V13L22 15 20 19 17 18 15 19 14 22H10L9 19 7 18 4 19 2 15 4 13V11L2 9 4 5 7 6 9 5ZM15.3 12A3.3 3.3 0 1 1 8.7 12 3.3 3.3 0 1 1 15.3 12',
    trophy:'M6 4H18V9Q18 15 12 16Q6 15 6 9ZM6 6H2Q2 12 7 12M18 6H22Q22 12 17 12M12 16V20M7 21H17',
    heart:'M12 21C-7 9 6 -2 12 6 18 -2 31 9 12 21Z'
  };
  function icon(k) {
    if(k==='star')return svg(star);
    if(k==='book')return svg(group(rect(12,11,75,82,10,'#56beb8',6)+rect(12,6,75,73,9,'#91ece0',6)+path('M28 9V76', 'none',5)+group(paw,57,44,1.95),0,1,1,-3));
    if(k==='calendar')return svg(rect(10,17,80,74,13,'#ff7966',6)+rect(16,41,68,44,7,cream)+path('M30 9V25M70 9V25','none',8)+group(star,28,41,.44));
    return svg(path(glyphs[k], k==='play'?ink:k==='heart'?'#ff6768':'none', ['pause','back','next','play'].includes(k)?3.5:2.3),'0 0 24 24');
  }

  // Calico mascot. The face, scarf and paws are separate parts for the other scenes.
  const faceOutline='M-73 -22Q-78 -54 -69 -72Q-62 -84 -31 -60Q0 -69 31 -60Q62 -84 69 -72Q79 -54 73 -23C101 24 64 52 0 52C-64 52 -101 24 -73 -22Z';
  function cat(wink=true){
    return path(faceOutline,white,5)
      +path('M-71 -25Q-74 -53 -67 -70Q-60 -79 -32 -57Q-18 -62 -6 -61C-3 -27 -42 -11 -71 -15Z',orange)
      +path('M7 -61Q21 -61 32 -57Q59 -80 67 -70Q75 -53 70 -23L72 -18C39 -10 20 -25 7 -61Z','#694347')
      +path('M-64 -41Q-65 -67 -59 -62L-43 -51Q-58 -48 -64 -41 M64 -41Q65 -67 59 -62L43 -51Q58 -48 64 -41','#ff9793')
      +path('M-76 9Q-66 43 0 43Q66 43 76 9C72 62 -72 62 -76 9','#ffdfbb')
      +path('M-7 2Q0 -2 7 2Q6 10 0 10Q-6 10 -7 2',ink)
      +path('M-13 11Q0 13 13 11Q12 28 0 29Q-12 28 -13 11','#ed6661',3.3)
      +path('M-21 8Q-13 20 0 8Q13 20 21 8',white,4)
      +[-1,1].map(s=>oval(s*48,11,12,7,'#ffaba0')+path(`M${s*66} 1l${s*22} -6M${s*67} 12l${s*20} 4`,'none',4)
        +(s===1 && wink?path('M24 -3Q32 -15 43 -6','none',5):oval(s*32,-7,6.8,9.5,ink)+oval(s*32-2,-10,2.6,3,white))).join('');
  }
  const scarf=path('M-60 34Q-67 46 -55 54L-10 80Q0 87 10 80L55 54Q67 46 60 34Z','#ef4849',4)
    +path('M-25 51 Q-4 59 23 52 L-4 67Z','#be3134')+oval(0,62,10,10,'#ffd748',3.4)+path('M-3 64H3M0 65V70','none',2.5);
  const glove=path('M-18 3C-23 -11 -11 -22 1 -20Q24 -20 22 1Q21 14 3 13Q-16 14 -18 3Z',white,4)+path('M-7 10L-7 5M5 11V6','none',3);
  const wave=path('M-29 40Q-19 40 -20 15L-23 0C-36 -44 32 -43 26 -3L22 25Q20 36 8 37Z',white,4)
    +oval(1,0,13,10,'#ff9793')+oval(0,-19,4.5,6,'#ff9793')+oval(-13,-13,4.5,6,'#ff9793')+oval(14,-13,4.5,6,'#ff9793');
  const lantern=path('M0 -110V0M0 43V67','none',2.3,'#833e3c')+rect(-10,-4,20,10,3,'#8f4740',2.5)
    +rect(-9,38,18,9,2,'#ffc333',2.5)+oval(0,21,20,21,'#ff4e43',2.5)
    +oval(0,21,10,20,'#ff7d42',1.8,'#b03331')+path('M-17 12H17 M-17 30H17','none',2,'#ffe185')+path('M0 53V66','none',6,'#f84a3e');
  const leaves=path('M0 3Q-29 -6 -28 -30Q-10 -29 -4 -11Q-12 -37 1 -47Q16 -28 7 -10Q18 -28 35 -24Q28 -3 0 3Z','#61b95a',2.5,'#285c47')
    +path('M0 1L-18 -18M0 1V-31M0 1L22 -15','none',2.4,'#307644');
  function house(x,y,c,roof,mirror){
    const one=rect(0,0,108,180,1,c,3,'#955049')+rect(-4,-6,116,12,3,roof,3,'#8c4140')
      +path('M0 1L8 -23H101L111 1Z',roof,3,'#8c4140')+repeat(9,i=>path(`M${12*i+7} 0l2 -20`,'none',2,'#963c38'))
      +repeat(3,i=>rect(10+i*32,19,24,43,1,'#338c88',3,'#8a5146')+repeat(5,j=>rect(13+i*32,23+j*6,18,3,1,'#66b6a1')))
      +path('M0 70H108M0 79H108','none',4,'#975249')+rect(12,100,84,75,3,'#597272',4,'#955049');
    return `<g transform="translate(${x} ${y}) scale(${mirror?-1:1} 1) skewY(10)">${one}</g>`;
  }
  const sky = `<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#7cdedc"/><stop offset="1" stop-color="#fff7bf"/></linearGradient></defs>`
    +rect(0,0,400,290,0,'url(#sky)')+oval(293,138,54,54,'#fff8b3')
    +path('M-3 91Q10 71 29 76Q39 42 65 68Q83 62 91 82Q114 78 129 97H-3ZM282 100Q293 83 309 85Q320 60 337 74Q360 53 380 87Q398 82 411 99Z','#fffeea')
    +house(53,169,'#ffdab0','#ca6444',false)+house(360,159,'#ffdeb0','#d16449',true)
    +house(-29,111,'#ffcf73','#e4553b',false)+house(441,110,'#ffcd74','#e4553b',true)
    +path('M-3 30Q160 145 405 22M0 66Q230 175 415 50','none',2.5,'#613442')
    +group(lantern,34,90,.82)+group(lantern,364,85,.94)+group(lantern,324,107,.51)
    +group(leaves,10,248,1.65,21)+group(leaves,48,246,1.2,-27)+group(leaves,359,251,1.45,8)+group(leaves,393,232,1.6,-11)
    +rect(-5,248,410,48,0,'#c46d40',4)+rect(-6,241,412,14,4,'#ffbb69',3)
    +path('M0 245H400','none',3,'#ffe49d')+path('M6 261H67M310 261H389M270 265H330M186 262H208','none',3,'#974c37');
  const mascot=group(path('M-67 69Q-69 15 0 22Q69 15 67 69Z',white,4)+scarf+cat(),195,179,1.07,-4)
    +group(wave,284,209,1.01,16)+group(glove,143,245,1.08,6)
    +path('M307 181l10 -10M316 191l14 -6M313 202l13 2','none',4,ink)
    +shine(96,144,16,'#fffbd5')+shine(79,161,7)+shine(301,127,11);
  function logo(){
    const letters=`<text x="200" y="79" text-anchor="middle" style="font-family:Baloo,sans-serif;font-weight:800;font-size:61px;letter-spacing:-2px" stroke-linejoin="round" paint-order="stroke">Hẻm Mèo</text>`;
    return `<g transform="rotate(-4 200 53)"><g stroke="${ink}" stroke-width="14" transform="translate(0 5)">${letters}</g><g stroke="${ink}" stroke-width="13">${letters}</g><g stroke="#ff8053" fill="#ff8053" stroke-width="3" transform="translate(0 3)">${letters}</g><g fill="#fff6ce">${letters}</g></g>`+group(star,46,39,.28,-18)+group(star,324,25,.28,15);
  }
  const hero = svg(sky,'0 0 400 276','class="sky" preserveAspectRatio="none"') + svg(mascot+logo(),'0 0 400 276','class="sky" preserveAspectRatio="xMidYMax meet"');

  const leaf=path('M46 28Q46 4 77 6Q74 26 46 28Z','#81ce53',4)+path('M47 28L41 13','none',5);
  const fruit=[
    path('M8 47Q9 20 34 21Q49 26 61 21Q93 15 92 50C91 75 75 95 61 91Q51 87 38 91C20 96 7 64 8 47Z','#ff5954',5)
    +path('M19 64Q44 88 76 64Q72 82 60 84L39 84Q27 86 19 64','#dd363c')+leaf+oval(26,40,6,8,'#ffcec1'),
    oval(50,55,41,38,'#ffa620',5)+path('M18 62Q49 95 85 52Q77 85 47 87Q26 85 18 62','#f47919')+leaf+
    path('M22 46L27 39','none',7,'#fff5af')+oval(67,68,3,3,'#cf5817')+oval(58,74,2,2,'#cf5817'),
    path('M7 38L88 15Q101 73 62 86Q18 97 7 38Z','#8ed34c',5)+path('M12 39L84 19Q90 62 57 72Q25 80 12 39','#ff696b',5,'#fff8bd')
      +path('M33 46l3 5M50 39l2 6M68 34v5M54 55l2 5','none',4),
    group(leaf,5,0,.92)+[[33,37],[67,36],[51,51],[31,60],[69,60],[50,76]].map(([x,y])=>oval(x,y,18,17,'#ab8dee',4)+oval(x-6,y-6,4,3,'#f2dfff')).join(''),
    path('M15 38Q44 80 75 28L76 13L90 12L89 34Q90 89 42 89Q8 88 6 47Z','#ffdf39',5)
    +path('M14 48Q45 77 77 43Q53 88 14 48','#fff5b2')+path('M77 19L88 18M9 46L15 41','none',5)
  ];
  const food=[
    path('M26 17C54 2 81 18 85 42L86 56C86 94 19 103 13 63C10 46 12 31 26 17Z','#ff7560',5)
    +path('M16 46Q31 41 36 32Q36 56 19 60M58 15Q52 29 64 40Q64 26 78 26M67 81Q55 73 58 60Q59 70 81 67','#c43f3b')
    +path('M32 25L26 30','none',7,'#ffc0a4'),
    path('M43 12Q54 3 68 19L88 42Q96 54 83 65L60 87Q49 96 37 82L13 54Q4 43 19 31Z','#ffbc47',5)
    +path('M14 42L46 72 87 43Q97 56 58 87Q45 94 33 78L13 54Q8 47 14 42Z','#e98518',3)
    +path('M26 39L44 24M42 47L59 33M55 55L71 42','none',5,'#bc5620'),
    path('M37 34L30 77Q26 95 52 92Q74 92 69 74L61 38Z','#ffedc8',5)
    +path('M8 49C3 -4 94 -9 93 49Q92 65 69 60C53 56 48 57 32 60Q8 64 8 49Z','#c78051',5)
    +path('M31 24Q44 30 47 40Q54 30 68 23Q58 34 58 41L66 48Q51 43 30 48L39 39Z','#ffefc7'),
    path('M11 41Q18 12 38 10Q65 6 86 34Q95 53 75 75L58 89Q47 98 29 81C19 71 6 56 11 41Z','#80ce48',5)
    +path('M29 17Q19 53 59 87M52 14Q42 51 76 68','none',5,'#3e903e')
    +path('M19 45Q43 35 75 35L80 46Q45 45 23 57Z','#ffffb4',3)
  ];
  const bread = path('M10 47C10 24 86 22 90 47C98 78 9 80 10 47Z','#ffb734',4)
    +path('M16 49C20 23 90 29 84 47Q76 57 16 56','#ffda76')
    +path('M29 37L33 44M47 33L51 42M65 34L69 43','none',5,'#c96d29')
    +path('M16 56Q43 63 83 55','none',3,'#bb6424');
  const cone = rect(8,74,84,15,6,'#ff5c40',5)
    +path('M20 74L41 15Q50 3 59 15L80 74Z','#ff7447',5)+path('M37 34H63L69 49H31Z',white);
  const scooter=oval(26,80,13,13,'#755252',4)+oval(26,80,5,5,white)+oval(78,80,13,13,'#755252',4)+oval(78,80,5,5,white)
    +rect(4,38,34,32,5,'#ffbd43',4)+path('M11 43V60M29 43V60','none',3,'#e88833')
    +path('M13 68Q15 52 38 55Q53 55 54 67H61Q70 62 66 43L78 41Q90 61 73 71L60 79H12Z','#ec5443',4)
    +path('M69 52L73 29H60','none',5)+oval(77,36,9,9,'#ffdb60',4)+oval(80,35,4,5,white)
    +path('M36 52Q36 31 55 30L57 37L65 40L62 48L53 47Q62 62 55 65H48L41 54Z',white,3)
    +group(cat(false),42,24,.257,6)+path('M19 20Q27 -4 53 5L67 15L54 18Z','#ff6344',3)
    +rect(34,52,20,6,3,'#64383e',2)+path('M26 62H35M72 59Q89 58 91 71','none',4,'#ffc667');
  const rider=rect(38,57,24,41,9,'#624249',4)+path('M27 59L15 38M73 59L85 38','none',5)
    +oval(13,36,8,6,'#b0eff4',3)+oval(87,36,8,6,'#b0eff4',3)
    +rect(20,52,60,35,13,'#ff6953',4)+rect(28,71,44,11,5,'#ffcf58',3)+group(paw,50,76,.42)
    +group(cat(false),50,42,.416)+path('M12 34Q13 4 50 3Q87 4 88 34Z','#ff6653',4)
    +path('M42 6H58L61 32H39Z','#ffda67')+rect(11,30,78,8,4,cream,3.5);
  const basket=group(fruit[3],39,-4,.51,5)+group(fruit[0],0,19,.57,-12)+group(fruit[1],47,22,.55,3)
    +group(fruit[2],11,30,.59,-9)+path('M7 59H93L82 87Q79 93 73 93H26Q18 93 16 86Z','#dd894b',4)
    +path('M31 70L34 85M50 70V85M69 70L66 85','none',5,'#9e4d39')+rect(4,54,92,13,5,'#ffd17a',4);
  const stick=path('M51 0V94','none',9)+path('M51 0V94','none',4,'#ffdb7e')+
    group(food[2],25,-4,.53)+group(food[3],30,23,.43)+group(food[0],29,44,.45);
  const skewers=group(stick,19,9,.92,26)+group(stick,48,-3,.9,26)
    +path('M19 91Q-9 88 11 58Q10 71 18 70Q28 65 24 49Q47 68 33 86Z','#ff862f',3)
    +path('M15 87Q7 82 16 75Q15 81 25 72Q28 87 15 87Z','#ffe663');
  const scene = [basket,skewers,scooter].map((s,i)=>svg(oval(54,90,44,6,'#50272026')+shine(9,24,10)+shine(94,14,7)
    +group(s, i===2?0:4, i===2?2:1, i===2?1:.98,i===2?-3:0),'-4 -7 113 111'));
  const portraits=[...fruit.slice(0,3),basket,...food.slice(0,3),skewers,bread,cone,rider,scooter].map(x=>svg(x));
  const appIcon=svg(rect(0,0,200,200,0,'#ffbd42')+oval(100,130,95,95,'#ffda6a')
    +group(path('M-60 102V33H60V102Z',white,5)+scarf+cat(),100,111,1,-6)
    +shine(19,39,12)+shine(173,24,10)+group(glove,48,173,.93,-9),'0 0 200 200');
  const avatar=svg(group(scarf+cat(),50,46,.52));
  return { svg, icon, hero, scene, fruit:fruit.map(s=>svg(s)), food:food.map(s=>svg(s)),
    bread:svg(bread), cone:svg(cone), rider:svg(rider), portraits, appIcon, avatar,
    skyline:svg(sky,'0 80 400 145','preserveAspectRatio="none"'), logo:svg(logo(),'30 0 340 105') };
})();
