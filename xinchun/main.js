(function(){
  'use strict';

  var FALLING_CHARS=['🧧','🏮','🧨','✨','🌸','🎆'];
  var BEAT=.42;                 /* 一拍秒数 */
  var DUST_MAX=46;              /* 同屏金粉上限 */
  var FIRE_COLORS=['#ffd77a','#ff8f6b','#ffe9b0','#ff6b6b','#ffb3c1','#fff3d6'];

  function later(fn,ms){return setTimeout(fn,ms);}

  /* ===== Canvas 特效：常年金粉 + 点亮后的漫天烟花 ===== */
  var canvas=document.getElementById('fx');
  var ctx=canvas.getContext('2d');
  var dust=[];
  var fires=[];
  var sparkles=[];              /* 烟花炸开后的粒子 */
  var lit=false;                /* 点击“点亮新春”后为 true */

  function newDust(anywhere){
    return {
      x:Math.random()*canvas.width,
      y:anywhere?Math.random()*canvas.height:canvas.height+10,
      r:.7+Math.random()*1.8,
      vy:-(.19+Math.random()*.45),
      vx:(Math.random()-.5)*.36,
      ph:Math.random()*Math.PI*2,
      sp:.012+Math.random()*.03,
      alpha:.3+Math.random()*.55
    };
  }
  function fitCanvas(){
    canvas.width=window.innerWidth;
    canvas.height=window.innerHeight;
    var n=Math.round(Math.min(DUST_MAX,Math.max(24,canvas.width*canvas.height/30000)));
    dust=[];
    for(var i=0;i<n;i++)dust.push(newDust(true));
  }
  window.addEventListener('resize',fitCanvas);
  fitCanvas();

  function launchFirework(){
    var x=canvas.width*(.12+Math.random()*.76);
    var y=canvas.height*(.16+Math.random()*.32);
    var color=FIRE_COLORS[Math.floor(Math.random()*FIRE_COLORS.length)];
    var count=46+Math.floor(Math.random()*26);
    for(var i=0;i<count;i++){
      var a=Math.PI*2*i/count+Math.random()*.25;
      var sp=1.1+Math.random()*3.4;
      sparkles.push({
        x:x,y:y,
        vx:Math.cos(a)*sp,
        vy:Math.sin(a)*sp,
        r:.9+Math.random()*1.8,
        life:1,
        decay:.012+Math.random()*.012,
        color:color
      });
    }
  }

  function step(){
    ctx.clearRect(0,0,canvas.width,canvas.height);

    /* 金粉缓缓升起 */
    for(var i=0;i<dust.length;i++){
      var d=dust[i];
      d.ph+=d.sp;
      d.x+=d.vx+Math.sin(d.ph)*.26;
      d.y+=d.vy*(lit?1.6:1);
      if(d.y<-10){
        d.y=canvas.height+10;d.x=Math.random()*canvas.width;
      }
      if(d.x<-10)d.x=canvas.width+10;
      if(d.x>canvas.width+10)d.x=-10;
      var tw=.55+.45*Math.sin(d.ph*2.2);
      ctx.beginPath();
      ctx.arc(d.x,d.y,d.r*2.1,0,Math.PI*2);
      ctx.fillStyle='rgba(255,200,120,'+(d.alpha*.22*tw)+')';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(d.x,d.y,d.r,0,Math.PI*2);
      ctx.fillStyle='rgba(255,236,190,'+(d.alpha*tw)+')';
      ctx.fill();
    }

    /* 烟花粒子 */
    for(var j=0;j<sparkles.length;j++){
      var s=sparkles[j];
      s.x+=s.vx;s.y+=s.vy;
      s.vx*=.982;s.vy=s.vy*.982+.032;
      s.life-=s.decay;
      if(s.life<=0)continue;
      ctx.beginPath();
      ctx.arc(s.x,s.y,s.r,0,Math.PI*2);
      ctx.fillStyle=s.color;
      ctx.globalAlpha=Math.max(s.life,0);
      ctx.fill();
      ctx.globalAlpha=1;
    }
    sparkles=sparkles.filter(function(s){return s.life>0;});

    requestAnimationFrame(step);
  }
  requestAnimationFrame(step);

  /* 点亮后周期性放烟花 */
  var fireTimer=null;
  function startFireworks(){
    if(fireTimer)return;
    launchFirework();
    fireTimer=setInterval(function(){
      if(lit || lampAllLit)launchFirework();
    },520);
  }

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

  /* ===== 点亮花灯：八盏灯笼，一字一福 ===== */
  var LAMP_WORDS=['新','春','大','吉','万','事','如','意'];
  var LAMP_T=[.07,.193,.316,.44,.56,.684,.807,.93];
  var TOTAL=LAMP_WORDS.length;
  var lampScene=document.getElementById('lampScene');
  var lampCount=document.getElementById('lampCount');
  var lampTip=document.getElementById('lampTip');
  var lampFill=document.getElementById('lampFill');
  var lamps=[];
  var lampOn=0;
  var lampAllLit=false;

  function curveY(t){
    /* 二次贝塞尔：P0(0,26) P1(160,70) P2(320,26) */
    var u=1-t;
    return u*u*26+2*u*t*70+t*t*26;
  }

  LAMP_T.forEach(function(t,i){
    var x=t*320;
    var y=curveY(t)+5;
    var b=document.createElement('button');
    b.type='button';
    b.className='lamp';
    b.setAttribute('aria-label','第 '+(i+1)+' 盏花灯：'+LAMP_WORDS[i]);
    b.setAttribute('aria-pressed','false');
    b.style.left=(x/320*100)+'%';
    b.style.top=(y/220*100)+'%';
    b.innerHTML=
      '<svg viewBox="0 0 48 76" aria-hidden="true">'
      +'<line class="lb-str" x1="24" y1="0" x2="24" y2="7"/>'
      +'<rect class="lb-cap" x="15" y="5" width="18" height="5" rx="2"/>'
      +'<ellipse class="lb-body" cx="24" cy="34" rx="17" ry="23"/>'
      +'<path class="lb-rib" d="M14 13 Q7 34 14 55 M34 13 Q41 34 34 55"/>'
      +'<ellipse class="lb-hi" cx="18" cy="26" rx="5" ry="9" transform="rotate(-18 18 26)"/>'
      +'<rect class="lb-cap" x="15" y="56" width="18" height="5" rx="2"/>'
      +'<g class="lb-tassel"><line x1="19" y1="61" x2="19" y2="72"/><line x1="24" y1="61" x2="24" y2="75"/><line x1="29" y1="61" x2="29" y2="72"/></g>'
      +'<text class="lb-word" x="24" y="41" text-anchor="middle">'+LAMP_WORDS[i]+'</text>'
      +'</svg>';
    lampScene.appendChild(b);
    lamps.push(b);
  });

  function updateLampText(){
    if(lampOn>=TOTAL){
      lampCount.textContent='八灯齐明 · 福满堂';
      lampTip.textContent='八盏花灯皆已点亮——新春大吉，万事如意。';
      lampFill.hidden=true;
    }else{
      lampCount.textContent='已亮 '+lampOn+' / '+TOTAL+' 盏';
    }
  }
  function lightLamp(b){
    if(b.classList.contains('on'))return;
    b.classList.add('on');
    b.classList.add('lighting');
    b.setAttribute('aria-pressed','true');
    later(function(){b.classList.remove('lighting');},560);
    lampOn++;
    updateLampText();
    if(lampOn===TOTAL && !lampAllLit){
      lampAllLit=true;
      startFireworks();
      later(celebrateLanterns,450);
    }
  }
  lampScene.addEventListener('click',function(e){
    var b=e.target.closest('.lamp');
    if(b)lightLamp(b);
  });
  lampFill.addEventListener('click',function(){
    if(lampAllLit)return;
    lampFill.disabled=true;
    var rest=lamps.filter(function(b){return !b.classList.contains('on');});
    rest.forEach(function(b,i){later(function(){lightLamp(b);},i*110);});
  });
  function celebrateLanterns(){
    lampScene.classList.add('on-all');
    document.querySelector('.lamps').classList.add('on-all');
    showOverlay('🧨 新春大吉 · 万事如意 🧨');
    bloomAt(window.innerWidth/2,window.innerHeight/2);
    releaseLanterns(9);
    rainFalling(['🧧','🏮','✨','🌸'],26);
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

  /* ===== 升空孔明灯 ===== */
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

  /* ===== 星屑拖尾 ===== */
  var trailThrottle=0;
  function spawnTrail(x,y){
    var dot=document.createElement('div');
    dot.className='trail-dot';
    dot.style.left=(x-3)+'px';
    dot.style.top=(y-3)+'px';
    var light=Math.random()<.5;
    dot.style.background=light
      ?'radial-gradient(circle,rgba(255,255,255,.95),rgba(255,255,255,0))'
      :'radial-gradient(circle,hsla(38,95%,68%,.95),hsla(38,95%,68%,0))';
    document.body.appendChild(dot);
    later(function(node){return function(){node.remove();};}(dot),700);
  }
  window.addEventListener('pointermove',function(e){
    var now=Date.now();
    if(now-trailThrottle<40)return;
    trailThrottle=now;
    spawnTrail(e.clientX,e.clientY);
  });

  /* ===== 礼花绽放 ===== */
  function bloomAt(x,y){
    var b=document.createElement('div');
    b.className='bloom';
    b.style.left=(x-30)+'px';
    b.style.top=(y-30)+'px';
    var ring=document.createElement('div');
    ring.className='petal-ring';
    for(var i=0;i<8;i++){
      var petal=document.createElement('span');
      petal.className='petal-o';
      petal.style.transform='rotate('+(i*45)+'deg) translateY(-22px)';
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
    h3.textContent='🧧 写一句新春祝福吧';
    var tip=document.createElement('p');
    tip.className='tip';
    tip.textContent='写给每一个你，随孔明灯升入夜空（只保存在本页面，不会上传）';
    var input=document.createElement('input');
    input.type='text';
    input.maxLength=30;
    input.placeholder='愿你新岁胜旧年，所求皆如愿…';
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
      releaseLantern(text||'新春快乐，万事如意');
      releaseLanterns(7);
      bloomAt(window.innerWidth/2,window.innerHeight/2);
      rainFalling(['🧧','✨'],18);
    }
    ok.addEventListener('click',confirmWish);
    skip.addEventListener('click',close);
    input.addEventListener('keydown',function(e){
      if(e.key==='Enter')confirmWish();
      if(e.key==='Escape')close();
    });
  }

  /* ===== 原创五声音阶《新春》——扬琴/古筝音色 + 堂鼓 + 锣 ===== */
  var NOTE={
    D3:146.83,E3:164.81,G3:196,A3:220,B3:246.94,
    D4:293.66,E4:329.63,G4:392,A4:440,B4:493.88,
    D5:587.33,E5:659.25,G5:783.99
  };
  var MELODY=[
    /* 引子：开门红 */
    ['D5',.5],['D5',.5],['E5',.5],['D5',.5],['B4',1],['A4',1],
    ['G4',.5],['A4',.5],['B4',.5],['D5',.5],['E5',1],['G5',1],
    ['E5',.5],['D5',.5],['B4',.5],['A4',.5],['B4',1],['D5',1],
    ['B4',1],['A4',1],['G4',2],
    /* A 段：张灯结彩 */
    ['G4',.5],['A4',.5],['B4',.5],['D5',.5],['E5',1],['D5',1],
    ['B4',.5],['A4',.5],['B4',.5],['D5',.5],['E5',1],['D5',.5],['B4',.5],
    ['A4',.5],['B4',.5],['A4',.5],['G4',.5],['E4',1],['G4',1],
    ['A4',1],['G4',.5],['A4',.5],['B4',1],['G4',1],
    /* B 段：爆竹声声 */
    ['D5',1],['E5',.5],['D5',.5],['B4',1],['D5',1],
    ['E5',.5],['G5',.5],['E5',.5],['D5',.5],['B4',1],['A4',1],
    ['G4',.5],['A4',.5],['B4',.5],['D5',.5],['E5',1],['D5',.5],['B4',.5],
    ['A4',.5],['B4',.5],['A4',.5],['G4',.5],['E4',1],['D4',1],
    /* 尾声：福满人间 */
    ['E4',.5],['G4',.5],['A4',.5],['B4',.5],['D5',1],['E5',1],
    ['D5',.5],['B4',.5],['A4',.5],['B4',.5],['G4',2],
    ['G4',.5],['A4',.5],['B4',.5],['D5',.5],['E5',1],['G5',1],
    ['E5',.5],['D5',.5],['B4',.5],['A4',.5],['G4',3]
  ];
  /* 每小节伴奏和弦：根音 / 五音 / 高八度 / 三度，全部取自五声音阶 */
  var CHORDS={
    G:[98.00,146.83,196.00,246.94],
    C:[65.41,98.00,130.81,196.00],
    D:[73.42,110.00,146.83,220.00]
  };
  var BAR_CYCLE=['G','C','D','G','C','D','G','D'];

  function pluck(ctx,bus,freq,t,dur,vol){
    /* 扬琴/古筝质感：基频 + 衰减泛音列，拨弦瞬态后指数衰减 */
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
  function drum(ctx,bus,t,vol){
    /* 堂鼓：音高快速下滑的短促低音 */
    var osc=ctx.createOscillator(),gain=ctx.createGain();
    osc.type='sine';
    osc.frequency.setValueAtTime(150,t);
    osc.frequency.exponentialRampToValueAtTime(48,t+.16);
    gain.gain.setValueAtTime(0,t);
    gain.gain.linearRampToValueAtTime(vol,t+.006);
    gain.gain.exponentialRampToValueAtTime(.0006,t+.3);
    osc.connect(gain);gain.connect(bus);
    osc.start(t);osc.stop(t+.32);
  }
  function gong(ctx,bus,t,vol){
    /* 锣：几枚不协和泛音叠加，长衰减 */
    [196,293.66,415.3,587.33].forEach(function(f,k){
      var osc=ctx.createOscillator(),gain=ctx.createGain();
      osc.type='sine';
      osc.frequency.setValueAtTime(f,t);
      osc.frequency.linearRampToValueAtTime(f*.985,t+1.4);
      gain.gain.setValueAtTime(0,t);
      gain.gain.linearRampToValueAtTime(vol/(k+1.4),t+.012);
      gain.gain.exponentialRampToValueAtTime(.0005,t+1.7);
      osc.connect(gain);gain.connect(bus);
      osc.start(t);osc.stop(t+1.75);
    });
  }
  function playMelody(ctx){
    var t0=ctx.currentTime+.12;
    /* 总线：干声 + 延迟反馈轻混响 */
    var dry=ctx.createGain();dry.connect(ctx.destination);
    var delay=ctx.createDelay();delay.delayTime.value=.3;
    var fb=ctx.createGain();fb.gain.value=.26;
    var wet=ctx.createGain();wet.gain.value=.18;
    delay.connect(fb);fb.connect(delay);delay.connect(wet);wet.connect(ctx.destination);
    var bus=ctx.createGain();
    bus.connect(dry);bus.connect(delay);

    /* 开场：一声锣 + 一串刮奏 */
    gong(ctx,bus,t0,.05);
    ['G4','A4','B4','D5','E5','G5'].forEach(function(n,i){
      pluck(ctx,bus,NOTE[n],t0+i*.06,.9,.085);
    });

    var t=t0+.45;
    MELODY.forEach(function(step){
      var dur=step[1]*BEAT;
      pluck(ctx,bus,NOTE[step[0]],t,dur+.12,.2);
      /* 高八度弱声部，增加一点清亮的合唱感 */
      pluck(ctx,bus,NOTE[step[0]]*2,t,dur,.035);
      t+=dur;
    });

    /* 低音伴奏 + 鼓点：按小节铺和弦 */
    var MEASURE=BEAT*4;
    var totalBeats=MELODY.reduce(function(s,step){return s+step[1];},0);
    var bars=Math.ceil(totalBeats/4);
    for(var i=0;i<bars;i++){
      var c=CHORDS[BAR_CYCLE[i%BAR_CYCLE.length]];
      var ta=t0+.45+i*MEASURE;
      if(i===bars-1){
        /* 最后一小节：琶音收尾 */
        [NOTE.D4,NOTE.G4,NOTE.B4,NOTE.D5,NOTE.G5,1567.98].forEach(function(f,k){
          pluck(ctx,bus,f,ta+.25+k*.1,2.2,.07);
        });
        drum(ctx,bus,ta,.16);
        gong(ctx,bus,ta+.02,.035);
      }else{
        pluck(ctx,bus,c[0],ta,MEASURE*.95,.08);
        pluck(ctx,bus,c[2],ta+MEASURE*.375,MEASURE*.6,.05);
        pluck(ctx,bus,c[1],ta+MEASURE*.625,MEASURE*.5,.05);
        pluck(ctx,bus,c[3],ta+MEASURE*.875,MEASURE*.4,.042);
        drum(ctx,bus,ta,.13);
        drum(ctx,bus,ta+MEASURE*.5,.06);
        drum(ctx,bus,ta+MEASURE*.75,.085);
      }
    }

    var totalSec=Math.max(totalBeats*BEAT+.45,bars*MEASURE);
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

    startFireworks();

    var audioCtx=new (window.AudioContext||window.webkitAudioContext)();
    var totalMs=playMelody(audioCtx);

    rainFalling(FALLING_CHARS,38);
    showOverlay('🧧 新春快乐 🏮');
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
    if(metaColor)metaColor.setAttribute('content',dark?'#1b0a10':'#fbe9e3');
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

  updateLampText();
})();
