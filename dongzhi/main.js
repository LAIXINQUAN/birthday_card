(function(){
  'use strict';

  var FALLING_CHARS=['❄️','🥟','🍡','🌸','🏮','✨'];
  var BEAT=.46;                 /* 一拍秒数 */
  var SNOW_MAX=110;             /* 同屏雪花上限 */
  var SPARK_MAX=16;             /* 同屏暖光粒子上限 */

  function later(fn,ms){return setTimeout(fn,ms);}

  /* ===== Canvas 特效：常年飘雪 + 点亮后的暖光粒子 ===== */
  var canvas=document.getElementById('fx');
  var ctx=canvas.getContext('2d');
  var flakes=[];
  var sparks=[];
  var lit=false;                /* 点击“点亮冬至”后为 true */

  function newFlake(anywhere){
    return {
      x:Math.random()*canvas.width,
      y:anywhere?Math.random()*canvas.height:-10,
      r:.8+Math.random()*2.2,
      vy:.35+Math.random()*.95,
      vx:(Math.random()-.5)*.6,
      ph:Math.random()*Math.PI*2,
      sp:.008+Math.random()*.02,
      alpha:.35+Math.random()*.55
    };
  }
  function fitCanvas(){
    canvas.width=window.innerWidth;
    canvas.height=window.innerHeight;
    var n=Math.round(Math.min(SNOW_MAX,Math.max(42,canvas.width*canvas.height/15000)));
    flakes=[];
    for(var i=0;i<n;i++)flakes.push(newFlake(true));
  }
  window.addEventListener('resize',fitCanvas);
  fitCanvas();

  function spawnSpark(){
    sparks.push({
      x:canvas.width/2+(Math.random()*160-80),
      y:canvas.height*.78+Math.random()*40,
      vx:Math.random()*.5-.25,
      vy:-(.45+Math.random()*.6),
      r:1+Math.random()*1.8,
      life:1
    });
  }

  function step(){
    ctx.clearRect(0,0,canvas.width,canvas.height);

    /* 雪花 */
    for(var i=0;i<flakes.length;i++){
      var f=flakes[i];
      f.ph+=f.sp;
      f.x+=f.vx+Math.sin(f.ph)*.35;
      f.y+=f.vy*(lit?1.5:1);
      if(f.y>canvas.height+10){
        f.y=-10;f.x=Math.random()*canvas.width;
      }
      if(f.x<-10)f.x=canvas.width+10;
      if(f.x>canvas.width+10)f.x=-10;
      ctx.beginPath();
      ctx.arc(f.x,f.y,f.r*1.6,0,Math.PI*2);
      ctx.fillStyle='rgba(140,172,226,'+(f.alpha*.28)+')';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(f.x,f.y,f.r,0,Math.PI*2);
      ctx.fillStyle='rgba(255,255,255,'+f.alpha+')';
      ctx.fill();
    }

    /* 暖光粒子 */
    if(lit && sparks.length<SPARK_MAX && Math.random()<.5)spawnSpark();
    for(var j=0;j<sparks.length;j++){
      var s=sparks[j];
      ctx.beginPath();
      ctx.arc(s.x,s.y,s.r,0,Math.PI*2);
      ctx.fillStyle='rgba(255,206,120,'+(s.life*.8)+')';
      ctx.fill();
      s.x+=s.vx;s.y+=s.vy;s.life-=.012;s.r*=.995;
    }
    sparks=sparks.filter(function(s){return s.life>0;});

    requestAnimationFrame(step);
  }
  requestAnimationFrame(step);

  /* ===== 逐字点亮祝福语 ===== */
  function lightUpText(){
    var p=document.getElementById('wishText');
    var text=p.textContent.trim().replace(/\s+/g,'');
    p.textContent='';
    Array.prototype.forEach.call(text,function(ch,i){
      var b=document.createElement('b');
      b.textContent=ch;
      b.style.animationDelay=(i*.045)+'s';
      p.appendChild(b);
    });
  }
  later(lightUpText,500);

  /* ===== 九九消寒图：九朵梅花 × 九瓣 ===== */
  var PLUM_POS=[[28,112],[84,158],[128,136],[110,74],[184,104],[222,40],[268,100],[300,30],[294,122]];
  var PETAL_PER=9;
  var TOTAL=PLUM_POS.length*PETAL_PER;   /* 81 瓣 */
  var plumScene=document.getElementById('plumScene');
  var plumCount=document.getElementById('plumCount');
  var plumTip=document.getElementById('plumTip');
  var plumFill=document.getElementById('plumFill');
  var petals=[];
  var dyed=0;
  var springDone=false;

  PLUM_POS.forEach(function(pos,fi){
    var fl=document.createElement('div');
    fl.className='flower';
    fl.style.left=(pos[0]/320*100)+'%';
    fl.style.top=(pos[1]/220*100)+'%';
    for(var i=0;i<PETAL_PER;i++){
      var b=document.createElement('button');
      b.type='button';
      b.className='petal';
      b.setAttribute('aria-label','梅花 '+(fi+1)+'，第 '+(i+1)+' 瓣');
      b.style.transform='rotate('+(i*40)+'deg) translateY(-15px)';
      var sh=document.createElement('span');
      sh.className='shape';
      b.appendChild(sh);
      fl.appendChild(b);
      petals.push(b);
    }
    var heart=document.createElement('span');
    heart.className='heart';
    fl.appendChild(heart);
    plumScene.appendChild(fl);
  });

  function updatePlumText(){
    if(dyed>=TOTAL){
      plumCount.textContent='九九尽 · 春已归';
      plumTip.textContent='八十一瓣皆已染红——九九尽，春归来。';
      plumFill.hidden=true;
    }else{
      plumCount.textContent='已染 '+dyed+' / '+TOTAL+' 瓣';
    }
  }
  function dye(b){
    if(b.classList.contains('on'))return;
    b.classList.add('on');
    dyed++;
    updatePlumText();
    if(dyed===TOTAL && !springDone){
      springDone=true;
      later(celebrateSpring,450);
    }
  }
  plumScene.addEventListener('click',function(e){
    var b=e.target.closest('.petal');
    if(b)dye(b);
  });
  plumFill.addEventListener('click',function(){
    if(springDone)return;
    plumFill.disabled=true;
    var rest=petals.filter(function(b){return !b.classList.contains('on');});
    rest.forEach(function(b,i){later(function(){dye(b);},i*35);});
  });
  function celebrateSpring(){
    plumScene.classList.add('plum-all');
    showOverlay('🌸 九九尽 · 春归来 🌸');
    bloomAt(window.innerWidth/2,window.innerHeight/2);
    releaseLanterns(9);
    rainFalling(['🌸','🌿','✨','🌸'],26);
  }

  /* ===== 飘落物 ===== */
  function rainFalling(chars,count){
    for(var i=0;i<count;i++){
      var piece=document.createElement('div');
      piece.className='confetti';
      piece.textContent=chars[Math.floor(Math.random()*chars.length)];
      piece.style.left=Math.random()*100+'vw';
      piece.style.fontSize=(14+Math.random()*18)+'px';
      piece.style.animationDuration=(2.6+Math.random()*2.6)+'s';
      piece.style.animationDelay=(Math.random()*1.6)+'s';
      document.body.appendChild(piece);
      later(function(node){return function(){node.remove();};}(piece),9500);
    }
  }

  /* ===== 暖灯 ===== */
  function releaseLantern(wishText){
    var l=document.createElement('div');
    l.className='lantern';
    var body=document.createElement('span');
    body.className='body';
    if(wishText)body.title=wishText;
    var cap=document.createElement('span');
    cap.className='cap';
    l.appendChild(body);l.appendChild(cap);
    l.style.left=(10+Math.random()*80)+'vw';
    l.style.animationDuration=(11+Math.random()*5)+'s';
    document.body.appendChild(l);
    later(function(node){return function(){node.remove();};}(l),17000);
  }
  function releaseLanterns(count){
    for(var i=0;i<count;i++){
      later(function(){releaseLantern();},i*400);
    }
  }

  /* ===== 弹层字 ===== */
  function showOverlay(text){
    var overlay=document.createElement('div');
    overlay.className='wish-overlay';
    var p=document.createElement('p');
    p.textContent=text;
    overlay.appendChild(p);
    document.body.appendChild(overlay);
    later(function(){overlay.remove();},3800);
  }

  /* ===== 星尘拖尾 ===== */
  var trailThrottle=0;
  function spawnTrail(x,y){
    var dot=document.createElement('div');
    dot.className='trail-dot';
    dot.style.left=(x-3)+'px';
    dot.style.top=(y-3)+'px';
    var light=Math.random()<.5;
    dot.style.background=light
      ?'radial-gradient(circle,rgba(255,255,255,.95),rgba(255,255,255,0))'
      :'radial-gradient(circle,hsla(45,95%,72%,.95),hsla(45,95%,72%,0))';
    document.body.appendChild(dot);
    later(function(node){return function(){node.remove();};}(dot),700);
  }
  window.addEventListener('pointermove',function(e){
    var now=Date.now();
    if(now-trailThrottle<40)return;
    trailThrottle=now;
    spawnTrail(e.clientX,e.clientY);
  });

  /* ===== 梅瓣绽开（开花动画） ===== */
  function bloomAt(x,y){
    var b=document.createElement('div');
    b.className='bloom';
    b.style.left=(x-30)+'px';
    b.style.top=(y-30)+'px';
    var ring=document.createElement('div');
    ring.className='petal-ring';
    for(var i=0;i<6;i++){
      var petal=document.createElement('span');
      petal.className='petal-o';
      petal.style.transform='rotate('+(i*60)+'deg) translateY(-22px)';
      ring.appendChild(petal);
    }
    b.appendChild(ring);
    document.body.appendChild(b);
    later(function(node){return function(){node.remove();};}(b),2500);
  }

  /* ===== 祝福输入弹窗 ===== */
  function askWish(){
    var dlg=document.createElement('div');
    dlg.className='wish-dialog';
    var panel=document.createElement('div');
    panel.className='panel';
    var h3=document.createElement('h3');
    h3.textContent='🏮 写一句冬至祝福吧';
    var tip=document.createElement('p');
    tip.className='tip';
    tip.textContent='写给每一个你，随暖灯升入夜空（只保存在本页面，不会上传）';
    var input=document.createElement('input');
    input.type='text';
    input.maxLength=30;
    input.placeholder='愿你三冬暖，春不寒…';
    var actions=document.createElement('div');
    actions.className='actions';
    var ok=document.createElement('button');
    ok.className='ok';
    ok.type='button';
    ok.textContent='放飞祝福';
    var skip=document.createElement('button');
    skip.className='skip';
    skip.type='button';
    skip.textContent='跳过';
    actions.appendChild(ok);
    actions.appendChild(skip);
    panel.appendChild(h3);
    panel.appendChild(tip);
    panel.appendChild(input);
    panel.appendChild(actions);
    dlg.appendChild(panel);
    document.body.appendChild(dlg);
    input.focus();

    function close(){dlg.remove();}
    function confirmWish(){
      var text=input.value.trim();
      close();
      releaseLantern(text||'冬至快乐，万事顺遂');
      releaseLanterns(7);
      bloomAt(window.innerWidth/2,window.innerHeight/2);
      rainFalling(['🌸','✨'],18);
    }
    ok.addEventListener('click',confirmWish);
    skip.addEventListener('click',close);
    input.addEventListener('keydown',function(e){
      if(e.key==='Enter')confirmWish();
      if(e.key==='Escape')close();
    });
  }

  /* ===== 原创五声音阶《冬至》——古筝音色 + 空五度低音 + 混响 ===== */
  var NOTE={
    D3:146.83,E3:164.81,G3:196,A3:220,B3:246.94,
    D4:293.66,E4:329.63,G4:392,A4:440,B4:493.88,
    D5:587.33,E5:659.25,G5:783.99
  };
  var MELODY=[
    /* A 段：雪落无声 */
    ['D4',1],['E4',.5],['G4',.5],['A4',1],['G4',1],
    ['E4',1.5],['D4',.5],['E4',2],
    ['G4',.5],['A4',.5],['B4',1],['A4',.5],['G4',.5],['E4',1],
    ['D4',1],['E4',1],['G4',2],
    ['A4',1],['B4',.5],['D5',.5],['E5',1],['D5',1],
    ['B4',1.5],['A4',.5],['B4',2],
    ['G4',.5],['A4',.5],['B4',1],['A4',.5],['G4',.5],['E4',1],
    ['G4',1],['A4',1],['G4',3],
    /* B 段：围炉夜话 */
    ['D5',1],['E5',.5],['D5',.5],['B4',1],['A4',1],
    ['G4',1.5],['A4',.5],['B4',2],
    ['A4',.5],['B4',.5],['D5',1],['B4',.5],['A4',.5],['G4',1],
    ['E4',1],['G4',1],['A4',2],
    ['B4',1],['D5',.5],['E5',.5],['G5',1],['E5',1],
    ['D5',1.5],['B4',.5],['A4',2],
    ['G4',.5],['A4',.5],['B4',1],['D5',.5],['B4',.5],['A4',1],
    ['G4',1],['E4',1],['D4',2],
    /* 尾声：天光渐明 */
    ['E4',.5],['G4',.5],['A4',1],['B4',1],['A4',1],
    ['G4',4]
  ];
  /* 每小节伴奏和弦：根音 / 五音 / 高八度 / 三度，全部取自五声音阶 */
  var CHORDS={
    G:[98.00,146.83,196.00,246.94],
    D:[73.42,110.00,146.83,220.00],
    E:[82.41,123.47,164.81,246.94]
  };
  var BARS=['G','D','E','D','G','E','G','G',  'G','D','E','G','E','D','G','G',  'E','G'];

  function pluck(ctx,bus,freq,t,dur,vol){
    /* 古筝/八音盒质感：基频 + 衰减泛音列，拨弦瞬态后指数衰减 */
    var partials=[[1,1],[2,.4],[3,.18],[4,.08],[5,.04]];
    partials.forEach(function(p){
      var osc=ctx.createOscillator(),gain=ctx.createGain();
      osc.type='sine';
      osc.frequency.value=freq*p[0];
      var v=vol*p[1];
      gain.gain.setValueAtTime(0,t);
      gain.gain.linearRampToValueAtTime(v,t+.008);
      gain.gain.exponentialRampToValueAtTime(Math.max(v*.32,.0008),t+Math.min(dur*.5,.36));
      gain.gain.exponentialRampToValueAtTime(.0005,t+dur);
      osc.connect(gain);gain.connect(bus);
      osc.start(t);osc.stop(t+dur+.05);
    });
  }
  function playMelody(ctx){
    var t0=ctx.currentTime+.12;
    /* 总线：干声 + 延迟反馈轻混响 */
    var dry=ctx.createGain();dry.connect(ctx.destination);
    var delay=ctx.createDelay();delay.delayTime.value=.32;
    var fb=ctx.createGain();fb.gain.value=.28;
    var wet=ctx.createGain();wet.gain.value=.2;
    delay.connect(fb);fb.connect(delay);delay.connect(wet);wet.connect(ctx.destination);
    var bus=ctx.createGain();
    bus.connect(dry);bus.connect(delay);

    /* 古筝刮奏开场 */
    ['G4','A4','B4','D5','E5','G5'].forEach(function(n,i){
      pluck(ctx,bus,NOTE[n],t0+i*.065,.9,.085);
    });

    var t=t0+.42;
    MELODY.forEach(function(step){
      var dur=step[1]*BEAT;
      pluck(ctx,bus,NOTE[step[0]],t,dur+.12,.2);
      /* 高八度弱声部，增加一点清亮的合唱感 */
      pluck(ctx,bus,NOTE[step[0]]*2,t,dur,.035);
      t+=dur;
    });

    /* 低音伴奏：按小节铺和弦 */
    var MEASURE=BEAT*4;
    BARS.forEach(function(name,i){
      var c=CHORDS[name];
      var ta=t0+i*MEASURE;
      var last=i===BARS.length-1;
      if(last){
        /* 最后一小节：琶音收尾 */
        [NOTE.D4,NOTE.G4,NOTE.B4,NOTE.D5,NOTE.G5,1567.98].forEach(function(f,k){
          pluck(ctx,bus,f,ta+.5+k*.11,2.2,.07);
        });
      }else{
        pluck(ctx,bus,c[0],ta,MEASURE*.95,.08);
        pluck(ctx,bus,c[2],ta+MEASURE*.375,MEASURE*.6,.05);
        pluck(ctx,bus,c[1],ta+MEASURE*.625,MEASURE*.5,.05);
        pluck(ctx,bus,c[3],ta+MEASURE*.875,MEASURE*.4,.042);
      }
    });

    var totalBeats=MELODY.reduce(function(s,step){return s+step[1];},0);
    var totalSec=Math.max(totalBeats*BEAT+.42,BARS.length*MEASURE);
    return totalSec*1000+900;
  }

  /* ===== 启动 ===== */
  var btn=document.getElementById('playBtn');
  var playing=false;
  var TEXT_PLAYING='点亮中…';
  var TEXT_REPLAY='再听一遍';

  btn.addEventListener('click',function(){
    if(playing)return;
    playing=true;
    btn.textContent=TEXT_PLAYING;
    lit=true;

    /* 额外飘来一些雪花，让“点亮”更有气氛 */
    for(var i=0;i<26 && flakes.length<SNOW_MAX+26;i++)flakes.push(newFlake(false));

    var audioCtx=new (window.AudioContext||window.webkitAudioContext)();
    var totalMs=playMelody(audioCtx);

    rainFalling(FALLING_CHARS,36);
    showOverlay('🥟 冬至快乐 🍡');
    later(askWish,2000);

    later(function(){
      playing=false;
      btn.textContent=TEXT_REPLAY;
      audioCtx.close();
      lit=false;
    },totalMs);
  });

  /* ===== 深色 / 浅色主题切换 =====
     与 laixinquan.github.io 共用 localStorage 的 hst-theme，同源下主题设置互通；
     首次访问没有存过值时，由 <head> 里的脚本跟随系统 prefers-color-scheme。 */
  var THEME_KEY='hst-theme';
  var rootEl=document.documentElement;
  var themeCanvas=document.querySelector('.theme-canvas');
  var themeSwitch=document.querySelector('.theme-switch');
  var metaColor=document.querySelector('meta[name="theme-color"]');

  function isDarkTheme(){return rootEl.getAttribute('data-theme')==='dark';}
  function syncTheme(){
    var dark=isDarkTheme();
    if(themeCanvas)themeCanvas.classList.toggle('active',dark);
    if(themeSwitch)themeSwitch.setAttribute('aria-checked',dark?'true':'false');
    if(metaColor)metaColor.setAttribute('content',dark?'#0c1630':'#dce8fa');
  }
  function applyTheme(theme,remember){
    rootEl.setAttribute('data-theme',theme);
    if(remember!==false){try{localStorage.setItem(THEME_KEY,theme);}catch(e){}}
    syncTheme();
  }
  function toggleTheme(){
    /* 切换期间给整页加过渡，切完移除，避免影响后续交互 */
    rootEl.classList.add('theme-transition');
    later(function(){rootEl.classList.remove('theme-transition');},320);
    applyTheme(isDarkTheme()?'light':'dark');
  }
  if(themeSwitch){
    themeSwitch.addEventListener('click',toggleTheme);
    themeSwitch.addEventListener('keydown',function(e){
      if(e.key===' '||e.key==='Enter'){e.preventDefault();toggleTheme();}
    });
  }
  /* 另一个标签页（如 laixinquan.github.io 首页）改了主题，这边跟着变 */
  window.addEventListener('storage',function(e){
    if(e.key===THEME_KEY&&(e.newValue==='dark'||e.newValue==='light'))applyTheme(e.newValue,false);
  });
  syncTheme();

  updatePlumText();
})();
