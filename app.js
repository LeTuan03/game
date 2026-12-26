'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const screen=$('screen'), layer=$('layer'), notice=$('notice');
  const {icon}=Art;
  const modes=[
    {name:'Gom Quả', engine:Game.fruit, type:'Giải đố', length:'15 lượt',
      info:'Chạm nhóm từ 2 quả giống nhau liền ngang hoặc dọc. Nhóm càng lớn, điểm càng cao. Gom đủ 6 quả theo đơn để nhận thêm 180 điểm.',
      hint:'Chạm từ 2 quả cùng loại liền nhau'},
    {name:'Xiên Nướng', engine:Game.grill, type:'Nhanh tay', length:'45 giây',
      info:'Chạm nguyên liệu theo mẫu từ trái sang phải. Mỗi xiên đúng được cộng điểm. Làm liên tiếp không sai để tăng thưởng. Chọn sai mất 1 giây.',
      hint:'Chạm theo thứ tự từ trái sang phải'},
    {name:'Giao Bánh', engine:Game.ride, type:'Phản xạ', length:'60 giây',
      info:'Chạm vào làn đường hoặc dùng hai nút mũi tên. Nhặt bánh mì, né cọc tiêu. Mỗi 5 ổ liên tiếp được 50 điểm. Va chạm 3 lần là hết chuyến.',
      hint:'Đổi làn để nhặt bánh và né cọc tiêu'}
  ];
  const fruits=['Táo','Cam','Dưa hấu','Nho','Chuối'];
  const food=['Xúc xích','Đậu hũ','Nấm','Ớt chuông'];
  const key='hemmeo.v1';
  const blank=()=>({ sound:true, reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,
    best:[0,0,0], today:[0,0,0], plays:[0,0,0], day:Game.day() });
  function restore(){
    const result=blank();
    try {
      const data=JSON.parse(localStorage.getItem(key));
      if(!data) return result;
      for(const k of ['best','today','plays']) {
        if(Array.isArray(data[k]) && data[k].length===3 && data[k].every(v=>Number.isSafeInteger(v)&&v>=0)) result[k]=data[k];
      }
      if(data.day!==result.day) result.today=[0,0,0];
      for(const k of ['sound','reduced']) if(typeof data[k]==='boolean') result[k]=data[k];
    }catch{}
    return result;
  }
  let saved=restore(), audio, current=-1, state=null, active=false, modal='', frame=0, lastTime=0, noticeTimer;
  let lastSecond, lastStats, liveObjects=new Map(), playSeconds=0, lastBreak=0;
  let countdown, roadWidth=0, roadHeight=0;
  const save=()=>{try{localStorage.setItem(key,JSON.stringify(saved));}catch{toast('Máy chưa cho phép lưu điểm.')}};
  const rollDay=()=>{
    const today=Game.day();
    if(today===saved.day) return false;
    saved.day=today;
    saved.today=[0,0,0];
    save();
    return true;
  };
  const challenges=()=>Game.goals(saved.day);
  const stamps=()=>Game.milestones.flatMap((scores,i)=>scores.map(v=>saved.best[i]>=v));
  const dailyCount=()=>challenges().filter((v,i)=>saved.today[i]>=v).length;
  const number=n=>n.toLocaleString('vi-VN');
  function size(){
    const r=$('shell').getBoundingClientRect();
    document.documentElement.style.fontSize=Math.min(r.width/400,Math.max(620,r.height)/720)+'px';
    roadWidth=0;
  }
  window.addEventListener('resize',size);
  size();
  document.body.classList.toggle('still',saved.reduced);
  function sound(kind='tap'){
    if(!saved.sound) return;
    try{
      audio ||= new (window.AudioContext||window.webkitAudioContext)();
      if(audio.state==='suspended') audio.resume();
      const t=audio.currentTime, node=audio.createOscillator(), gain=audio.createGain();
      const [a,b,d]=({tap:[460,260,.065], miss:[220,70,.15], good:[330,810,.12], stamp:[360,1240,.21]})[kind];
      node.type=kind==='miss'?'triangle':'sine';
      node.frequency.setValueAtTime(a,t);
      node.frequency.exponentialRampToValueAtTime(b,t+d);
      gain.gain.setValueAtTime(.001,t);
      gain.gain.linearRampToValueAtTime(.095,t+.008);
      gain.gain.exponentialRampToValueAtTime(.001,t+d);
      node.connect(gain).connect(audio.destination);
      node.start(t);
      node.stop(t+d);
    }catch{}
  }
  function toast(message){
    clearTimeout(noticeTimer);
    notice.textContent=message;
    notice.classList.toggle('show',!!message);
    if(message) noticeTimer=setTimeout(()=>toast(''),1350);
  }
  const round=(action,glyph,label)=>`<button class="round" data-act="${action}" aria-label="${label}">${icon(glyph)}</button>`;
  const btn=(action,label,style='main')=>`<button class="btn ${style}" data-act="${action}">${label}</button>`;
  const audioButton=()=>round('sound',saved.sound?'sound':'mute',saved.sound?'Tắt âm thanh':'Bật âm thanh');
  function stop(){
    active=false;
    cancelAnimationFrame(frame);
    clearTimeout(countdown);
  }
  function dismiss(){
    layer.hidden=true;
    layer.innerHTML='';
    screen.inert=false;
    modal='';
  }
  function dialog(id,html,close='close'){
    stop();
    toast('');
    modal=id;
    screen.inert=true;
    layer.hidden=false;
    layer.innerHTML=`<section role="dialog" aria-modal="true" aria-labelledby="title" class="panel ${id}">${close?round(close,'close','Đóng'):''}${html}</section>`;
    const focus=layer.querySelector('.main')||layer.querySelector('button');
    focus?.focus({preventScroll:true});
  }
  function home(){
    stop();
    dismiss();
    rollDay();
    liveObjects.clear();
    current=-1;
    state=null;
    screen.className='home';
    screen.innerHTML=`<header aria-label="Hẻm Mèo">${Art.hero}
      <div class="bar">${audioButton()}${round('settings','gear','Cài đặt')}</div></header>
      <div class="menu">
      <div class="choose">${icon('star')}Chọn trò chơi${icon('star')}</div>
      <div class="games">${modes.map((m,i)=>`<button class="game c${i}" data-act="choose:${i}">
        <span class="art">${Art.scene[i]}</span><span class="description">
        <strong>${m.name}</strong><span>${m.type} · ${m.length}</span>
        ${saved.best[i]?`<small>${icon('trophy')}${number(saved.best[i])}</small>`:''}</span>
        <span class="go">${icon('play')}</span></button>`).join('')}</div>
      <footer><button data-act="album">${icon('book')}<span>Sổ tem<small>${stamps().filter(Boolean).length}/12 tem</small></span></button>
        <button data-act="daily">${icon('calendar')}<span>Hôm nay<small>${dailyCount()}/3 thử thách</small></span></button></footer></div>`;
  }
  function settings(){
    dialog('settings',`<h2 id="title">Cài đặt</h2>
      ${btn('sound','Âm thanh <b>'+(saved.sound?'Bật':'Tắt')+'</b>','option')}
      ${btn('reduce','Giảm chuyển động <b>'+(saved.reduced?'Bật':'Tắt')+'</b>','option')}
      ${btn('privacy','Quyền riêng tư '+icon('next'),'option')}
      ${btn('reset','Xóa tiến trình','text')}
      <small>Hẻm Mèo · 1.0.0</small>`);
  }
  function album(){
    const unlocked=stamps();
    dialog('album',`<h2 id="title">Sổ tem · ${unlocked.filter(Boolean).length}/12</h2>
      <p>Đạt mốc điểm trong một ván để mở tem.</p>
      ${modes.map((m,i)=>`<h3>${m.name} · ${number(saved.best[i])} điểm</h3><div class="stamps">
        ${Game.milestones[i].map((v,j)=>`<span class="${unlocked[i*4+j]?'earned':''}">${unlocked[i*4+j]?Art.portraits[i*4+j]:icon('lock')}<small>${number(v)}</small></span>`).join('')}</div>`).join('')}`);
  }
  function daily(){
    rollDay();
    dialog('daily',`<h2 id="title">Hôm nay · ${dailyCount()}/3</h2><p>Đạt mốc trong một ván. Thử thách đổi vào 0 giờ mỗi ngày.</p>
      ${modes.map((m,i)=>`<button class="quest c${i}" data-act="choose:${i}">${Art.scene[i]}<span>${m.name}<small>${number(saved.today[i])} / ${number(challenges()[i])} điểm</small></span>${icon(saved.today[i]>=challenges()[i]?'check':'play')}</button>`).join('')}
      ${dailyCount()===3?'<h3>Trọn bộ hôm nay!</h3>':''}`);
  }
  function intro(i){
    const m=modes[i];
    dialog('intro',`<div class="sample c${i}">${Art.scene[i]}</div><h2 id="title">${m.name}</h2>
      <b>${m.type} · ${m.length}</b><p>${m.info}</p><p class="best">${icon('trophy')} Kỷ lục · ${number(saved.best[i])}</p>
      ${btn('start:'+i,icon('play')+'Bắt đầu')}`);
  }
  function pause(){
    if(!active) return;
    dialog('pause',`<h2 id="title">Tạm dừng</h2><h3>${modes[current].name} · ${number(state.score)} điểm</h3>
      <p>${modes[current].info}</p>
      ${btn('resume',icon('play')+'Chơi tiếp')}${btn('sound',icon(saved.sound?'sound':'mute')+(saved.sound?'Tắt âm thanh':'Bật âm thanh'),'muter')}
      ${btn('leave',icon('home')+'Về hẻm','text')}`,'resume');
  }
  function finish(){
    stop();
    rollDay();
    const i=current, {score}=state;
    const record=score>saved.best[i];
    const old=stamps();
    const met=saved.today[i]<challenges()[i] && score>=challenges()[i];
    saved.best[i]=Math.max(saved.best[i],score);
    saved.today[i]=Math.max(saved.today[i],score);
    saved.plays[i]++;
    save();
    sound(record?'stamp':'good');
    const newStamps=stamps().map((x,k)=>x&&!old[k]?Art.portraits[k]:'').join('');
    const detail=[`${state.baskets} giỏ đủ đơn`,`${state.done} xiên hoàn thành`,`${state.bread} ổ bánh mì`][i];
    dialog('result',`<div class="medal">${Art.avatar}</div>
      <h2 id="title">${record?'Kỷ lục mới!':(i===2&&!state.hearts?'Hết tim!':'Xong một ván!')}</h2>
      <strong class="points">${number(score)}</strong><p>${detail} · Kỷ lục ${number(saved.best[i])}</p>
      ${met?'<h3>Đạt thử thách hôm nay!</h3>':''}
      ${newStamps?`<div class="prize">Tem mới ${newStamps}</div>`:''}
      ${btn('start:'+i,icon('retry')+'Chơi lại')} ${btn('home',icon('home')+'Về hẻm','text')}`,'');
  }

  function layout(i){
    if(i===0) return `<div class="counter">${Art.avatar}<div class="bill" id="bill"></div></div>
      <div id="board"></div><div class="basketCount">${Art.scene[0]}<span id="baskets"></span></div>`;
    if(i===1) return `<div class="stand"><div class="stall"></div>
      <div class="customer">${Art.avatar}<span>Làm cho tớ xiên này!</span></div>
      <div id="order"></div><div class="sticks" id="skewer"></div></div>
      <div class="food">${Art.food.map((f,k)=>`<button data-act="pick:${k}">${f}<span>${food[k]}</span></button>`).join('')}</div>`;
    return `<div class="street"><div id="road"><i></i><i></i><div id="rider">${Art.rider}</div></div></div>
      <div class="steer">${btn('left',icon('back')+'Trái','')}${btn('right','Phải'+icon('next'),'')}</div>`;
  }
  function start(i){
    stop();
    dismiss();
    current=i;
    state=modes[i].engine.start();
    lastSecond=lastStats=null;
    liveObjects.clear();
    screen.className='play c'+i;
    screen.innerHTML=`<div class="top">${round('pause','pause','Tạm dừng')}<h1>${modes[i].name}</h1>${audioButton()}</div>
      <div class="hud"><span><small>Điểm</small><b id="score">0</b></span>
        <span id="stats"></span><span><small>${i?'Còn lại':'Lượt còn'}</small><b id="remaining"></b></span></div>
      <div id="field">${layout(i)}</div><div class="hint" id="hint">${modes[i].hint}</div>`;
    if(i===0) grid();
    if(i===1) order();
    if(i===2){
      roadWidth=0;
      $('road').addEventListener('pointerdown',e=>{
        if(!active) return;
        const r=$('road').getBoundingClientRect();
        state.lane=Math.max(0,Math.min(2,Math.floor((e.clientX-r.left)*3/r.width)));
        ride();
      });
      ride();
    }
    update();
    resume();
  }
  function resume(){
    dismiss();
    active=true;
    lastTime=performance.now();
    schedule();
  }
  function schedule(){
    // Only the moving road needs a rendering loop. The puzzle waits for input.
    if(current===1) countdown=setTimeout(()=>tick(performance.now()),Math.min(200,Math.ceil(state.time*1000)));
    if(current===2) frame=requestAnimationFrame(tick);
  }
  function tick(now){
    if(!active) return;
    let dt=Math.max(0,(now-lastTime)/1000);
    if(current===2 && dt < (saved.reduced ? 0.031 : 0.015)){schedule();return}
    lastTime=now;
    if(dt>1){pause();return}
    if(current===1) state.time=Math.max(0,state.time-dt);
    if(current===2){
      while(dt>0){
        const step=Math.min(dt,.04);
        for(const ev of Game.ride.step(state,step)){
          sound(ev.miss?'miss':'good');
          pop(ev.miss?'−1 tim':'+'+ev.gain,ev.miss);
        }
        dt-=step;
      }
      ride();
    }
    update();
    if(state.time<=0 || state.hearts===0) finish();
    else schedule();
  }
  function update(){
    if(lastStats!==state.score){
      lastStats=state.score;
      $('score').textContent=number(state.score);
    }
    const seconds=current?Math.ceil(state.time):state.moves;
    if(seconds!==lastSecond){
      lastSecond=seconds;
      $('remaining').textContent=seconds+(current?'s':'');
      $('remaining').classList.toggle('urgent',seconds<=(current?5:3));
    }
    if(current===0){
      $('stats').innerHTML=`<small>Kỷ lục</small><b>${number(Math.max(state.score,saved.best[0]))}</b>`;
      $('bill').innerHTML=`<b>${fruits[state.target]} · ${6-state.quota}/6</b><small>Đủ đơn +180</small>
        <div>${Array.from({length:6},(_,k)=>`<span class="${k<6-state.quota?'packed':''}">${Art.fruit[state.target]}</span>`).join('')}</div>`;
      $('baskets').textContent='Đã giao '+state.baskets+' giỏ';
    }
    if(current===1 && $('stats').dataset.combo!==String(state.combo)){
      $('stats').dataset.combo=state.combo;
      $('stats').innerHTML=`<small>Chuỗi đúng</small><b>${state.combo} / 5</b>`;
    }
    if(current===2 && $('stats').dataset.hearts!==String(state.hearts)){
      $('stats').dataset.hearts=state.hearts;
      $('stats').innerHTML=`<small>Sức bền</small><b aria-label="${state.hearts} tim">${icon('heart').repeat(state.hearts)}</b>`;
    }
  }
  function pop(message,miss=false){
    const p=document.createElement('div');
    p.className='pop'+(miss?' miss':'');
    p.textContent=message;
    $('field').appendChild(p);
    setTimeout(()=>p.remove(),680);
  }
  function grid(fall=[]){
    $('board').innerHTML=state.board.map((v,k)=>`<button aria-label="${fruits[v]}, hàng ${Math.floor(k/6)+1}, cột ${k%6+1}" data-act="pick:${k}">
      <span ${fall[k]?`class="fall" style="--dy:-${fall[k]*100}%"`:''}>${Art.fruit[v]}</span></button>`).join('');
  }
  function order(){
    $('order').innerHTML=state.order.map((f,k)=>`<span class="${k<state.position?'done':k===state.position?'now':''}">${Art.food[f]}${k<state.position?icon('check'):''}</span>`).join('');
    $('skewer').innerHTML=state.order.slice(0,state.position).map(k=>Art.food[k]).join('');
  }
  function ride(){
    const road=$('road'), r=$('rider');
    if(!roadWidth){roadWidth=road.clientWidth;roadHeight=road.clientHeight}
    const width=roadWidth, height=roadHeight;
    const position=(el,lane,y)=>{el.style.transform=`translate3d(${((lane+.5)*width/3).toFixed(1)}px,${(height*y).toFixed(1)}px,0) translate(-50%,-50%)`};
    position(r,state.lane,.795);
    r.classList.toggle('shield',state.shield>0);
    for(const [o,el] of liveObjects){
      if(!state.objects.includes(o)){el.remove();liveObjects.delete(o)}
    }
    for(const o of state.objects){
      if(!liveObjects.has(o)){
        const el=document.createElement('div');
        el.className=o.kind;
        el.innerHTML=Art[o.kind];
        road.appendChild(el);
        liveObjects.set(o,el);
      }
      position(liveObjects.get(o),o.lane,o.y);
    }
    if(!saved.reduced){
      const offset='translateY('+((height*state.travel)%52)+'px)';
      road.children[0].style.transform=offset;
      road.children[1].style.transform=offset;
    }
  }
  function pick(n){
    if(!active||current===2) return;
    const outcome=modes[current].engine.play(state,n);
    if(current===0){
      if(!outcome){sound('miss');pop('Cần ít nhất 2 quả',true);return}
      grid(outcome.fall);
      pop((outcome.bonus?'Đủ đơn! ':'')+'+'+outcome.gain);
      sound(outcome.bonus?'stamp':'good');
    }else{
      if(!outcome)return;
      if(outcome.miss){pop('Sai món! −1s',true);sound('miss')}
      else{
        order();
        if(outcome.gain){pop('+'+outcome.gain);sound('good')}
        else sound();
      }
    }
    update();
    if(state.moves===0||state.time===0)finish();
  }
  function act(code){
    const [a,arg]=code.split(':');
    if(a==='pick'){pick(+arg);return}
    if(a==='left'||a==='right'){
      if(active && current===2){Game.ride.move(state,a==='left'?-1:1);ride()}
      return;
    }
    if(a!=='sound') sound();
    switch(a){
      case 'choose':intro(+arg);break;
      case 'start':start(+arg);break;
      case 'pause':pause();break;
      case 'home':home();break;
      case 'resume':resume();break;
      case 'leave':dialog('leave',`<h2 id="title">Rời ván này?</h2><p>Điểm ván đang chơi sẽ không được lưu.</p>${btn('resume','Chơi tiếp')}${btn('home','Rời ván','text')}`,'resume');break;
      case 'close':dismiss();home();break;
      case 'settings':settings();break;
      case 'album':album();break;
      case 'daily':daily();break;
      case 'reduce':saved.reduced=!saved.reduced;document.body.classList.toggle('still',saved.reduced);save();settings();break;
      case 'sound':
        saved.sound=!saved.sound;save();sound();
        screen.querySelector('[data-act="sound"]').outerHTML=audioButton();
        if(modal==='settings')settings();
        else if(modal==='pause'){layer.querySelector('.muter').innerHTML=icon(saved.sound?'sound':'mute')+(saved.sound?'Tắt âm thanh':'Bật âm thanh')}
        break;
      case 'reset':dialog('reset',`<h2 id="title">Xóa tiến trình?</h2><p>Toàn bộ kỷ lục, tem và thử thách trên máy này sẽ bị xóa. Không thể hoàn tác.</p>${btn('settings','Giữ lại')}${btn('erase','Xóa vĩnh viễn','text')}`,'settings');break;
      case 'erase':saved={...blank(),sound:saved.sound,reduced:saved.reduced};save();home();toast('Đã xóa tiến trình');break;
      case 'privacy':dialog('privacy',`<h2 id="title">Quyền riêng tư</h2>
        <p>Hẻm Mèo chạy ngoại tuyến, không yêu cầu tài khoản, không tích hợp quảng cáo hoặc công cụ theo dõi.</p>
        <p>Điểm, số ván, ngày thử thách và tùy chọn chỉ được lưu cục bộ. Trò chơi không gửi dữ liệu cho nhà phát triển hay bên thứ ba.</p>
        <p>Bạn có thể xóa tiến trình trong Cài đặt. Gỡ ứng dụng để xóa cả tùy chọn. Liên hệ qua mục Hỗ trợ trên trang cửa hàng.</p>
        ${btn('settings','Quay lại')}`,'settings');break;
    }
  }
  window.gameBack=()=>{
    if(active)pause();
    else if(modal==='pause'||modal==='leave')resume();
    else if(modal==='reset'||modal==='privacy')settings();
    else if(modal)home();
    else return false;
    return true;
  };
  window.gamePause=()=>pause();
  document.addEventListener('click',e=>{
    const button=e.target.closest('button[data-act]');
    if(button && (layer.hidden||layer.contains(button)))act(button.dataset.act);
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape')window.gameBack();
    if(!active)return;
    if(current===2 && ['ArrowLeft','ArrowRight'].includes(e.key))act(e.key==='ArrowLeft'?'left':'right');
    if(current===1 && /^[1-4]$/.test(e.key)&&!e.repeat)pick(Number(e.key)-1);
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){pause();audio?.suspend()}
    else if(rollDay() && current===-1){ if(modal==='daily') daily();else if(!modal)home() }
  });
  window.addEventListener('pagehide',()=>pause());
  window.addEventListener('blur',()=>pause());
  // The timer runs only for visible play. It does not store activity history.
  setInterval(()=>{
    if(!active || document.hidden) return;
    playSeconds+=5;
    if(playSeconds-lastBreak>=1800){
      lastBreak=playSeconds;
      pause();
      dialog('pause',`<h2 id="title">Nghỉ một chút nhé!</h2><p>Chơi quá 180 phút một ngày sẽ ảnh hưởng xấu đến sức khỏe</p>${btn('resume','Chơi tiếp')}${btn('leave','Về hẻm','text')}`,'resume');
    }
  },5000);
  home();
})();
