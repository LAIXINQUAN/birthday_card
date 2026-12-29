(function(){
  'use strict';

  var FALLING_CHARS=['🎆','✨','🎉','⭐','🥂','❄️'];
  var BEAT=.55;                 /* 一拍秒数（三拍子） */
  var GLINT_MAX=46;             /* 同屏星屑上限 */
  var FIRE_COLORS=['#ffd77a','#8fd6ff','#ff9d9d','#b7a6ff','#8ff0d0','#ffb3c1','#ffc978','#7fb8ff','#ffe38f'];

  function later(fn,ms){return setTimeout(fn,ms);}

  /* ===== Canvas 特效：常年星屑 + 烟花 ===== */
  var canvas=document.getElementById('fx');
  var ctx=canvas.getContext('2d');
  var dust=[];
  var sparkles=[];              /* 烟花炸开后的粒子 */
  var lit=false;                /* 点击“点亮新年”后为 true */
  var partyUntil=0;             /* 庆祝期间自动放烟花 */

  function newDust(anywhere){
    return {
      x:Math.random()*canvas.width,
      y:anywhere?Math.random()*canvas.height:-10,
      r:.7+Math.random()*1.7,
      vy:.18+Math.random()*.42,
      vx:(Math.random()-.5)*.3,
      ph:Math.random()*Math.PI*2,
      sp:.014+Math.random()*.03,
      alpha:.3+Math.random()*.55
    };
  }
  function fitCanvas(){
    canvas.width=window.innerWidth;
    canvas.height=window.innerHeight;
    var n=Math.round(Math.min(GLINT_MAX,Math.max(24,canvas.width*canvas.height/30000)));
    dust=[];
    for(var i=0;i<n;i++)dust.push(newDust(true));
  }
  window.addEventListener('resize',fitCanvas);
  fitCanvas();

  function launchFireworkAt(x,y,color){
    var count=48+Math.floor(Math.random()*26);
    for(var i=0;i<count;i++){
      var a=Math.PI*2*i/count+Math.random()*.25;
      var sp=1.1+Math.random()*3.6;
      sparkles.push({
        x:x,y:y,
        vx:Math.cos(a)*sp,
        vy:Math.sin(a)*sp,
        r:.9+Math.random()*1.8,
        life:1,
        decay:.011+Math.random()*.012,
        color:color
      });
    }
  }
  function launchFirework(){
    var x=canvas.width*(.12+Math.random()*.76);
    var y=canvas.height*(.16+Math.random()*.32);
    launchFireworkAt(x,y,FIRE_COLORS[Math.floor(Math.random()*FIRE_COLORS.length)]);
  }

  function step(){
    ctx.clearRect(0,0,canvas.width,canvas.height);

    /* 星屑缓缓飘落 */
    for(var i=0;i<dust.length;i++){
      var d=dust[i];
      d.ph+=d.sp;
      d.x+=d.vx+Math.sin(d.ph)*.22;
      d.y+=d.vy*(lit?1.3:1);
      if(d.y>canvas.height+10){
        d.y=-10;d.x=Math.random()*canvas.width;
      }
      if(d.x<-10)d.x=canvas.width+10;
      if(d.x>canvas.width+10)d.x=-10;
      var tw=.55+.45*Math.sin(d.ph*2.4);
      ctx.beginPath();
      ctx.arc(d.x,d.y,d.r*2.2,0,Math.PI*2);
      ctx.fillStyle='rgba(150,190,255,'+(d.alpha*.2*tw)+')';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(d.x,d.y,d.r,0,Math.PI*2);
      ctx.fillStyle='rgba(255,250,235,'+(d.alpha*tw)+')';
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
    fireTimer=setInterval(function(){
      if(lit || Date.now()<partyUntil)launchFirework();
    },560);
  }

  /* ===== 逐字点亮祝福语 ===== */
  function lightUpText(){
    var p=document.getElementById('wishText');
    /* 保留英文单词间的空格，只把连续空白压成一个 */
    var text=p.textContent.trim().replace(/\s+/g,' ');
    p.textContent='';
    var k=0;
    Array.prototype.forEach.call(text,function(ch){
      if(ch===' '){p.appendChild(document.createTextNode(' '));return;}
      var b=document.createElement('b');
      b.textContent=ch;
      b.style.animationDelay=(k*.045)+'s';
      k++;
      p.appendChild(b);
    });
  }
  later(lightUpText,500);

  /* ===== 跨年倒数：到 2027-01-01 00:00（本地时间） ===== */
  var TARGET=new Date(2027,0,1,0,0,0).getTime();
  var cdBox=document.getElementById('countdown');
  var cdLabel=document.getElementById('cdLabel');
  var cdD=document.getElementById('cdD'),cdH=document.getElementById('cdH'),
      cdM=document.getElementById('cdM'),cdS=document.getElementById('cdS');
  function pad2(n){return (n<10?'0':'')+n;}
  function tickCountdown(){
    var diff=TARGET-Date.now();
    if(diff<=0){
      cdBox.classList.add('arrived');
      cdLabel.textContent='🎆 2027 已到，新年快乐！';
      return;
    }
    var sec=Math.floor(diff/1000);
    var d=Math.floor(sec/86400);sec-=d*86400;
    var h=Math.floor(sec/3600);sec-=h*3600;
    var m=Math.floor(sec/60);sec-=m*60;
    cdD.textContent=pad2(d);
    cdH.textContent=pad2(h);
    cdM.textContent=pad2(m);
    cdS.textContent=pad2(sec);
  }
  tickCountdown();
  setInterval(tickCountdown,1000);

  /* ===== 点亮烟花：九朵烟花，点亮新一年 ===== */
  var FW_POS=[[16,28],[37,18],[60,16],[83,28],[25,52],[50,44],[75,52],[37,74],[64,76]];
  var FW_COLORS=['#ffd77a','#8fd6ff','#ff9d9d','#b7a6ff','#8ff0d0','#ffb3c1','#ffc978','#7fb8ff','#ffe38f'];
  var TOTAL=FW_POS.length;
  var fwScene=document.getElementById('fwScene');
  var fwCount=document.getElementById('fwCount');
  var fwTip=document.getElementById('fwTip');
  var fwFill=document.getElementById('fwFill');
  var fwBtns=[];
  var fwOn=0;
  var fwAllLit=false;

  function fwSvg(){
    var s='<svg viewBox="-38 -38 76 76" aria-hidden="true"><g>';
    for(var i=0;i<10;i++){
      s+='<line class="ray" x1="0" y1="-5" x2="0" y2="-26" transform="rotate('+(i*36)+')"/>';
      s+='<circle class="dot" cx="0" cy="-31" r="2.1" transform="rotate('+(i*36)+')"/>';
    }
    s+='<circle class="core" r="2.6"/></g></svg>';
    return s;
  }

  FW_POS.forEach(function(pos,i){
    var b=document.createElement('button');
    b.type='button';
    b.className='fw-btn';
    b.setAttribute('aria-label','点亮第 '+(i+1)+' 朵烟花');
    b.setAttribute('aria-pressed','false');
    b.style.left=pos[0]+'%';
    b.style.top=pos[1]+'%';
    b.style.setProperty('--c',FW_COLORS[i]);
    b.innerHTML=fwSvg();
    fwScene.appendChild(b);
    fwBtns.push(b);
  });

  function updateFwText(){
    if(fwOn>=TOTAL){
      fwCount.textContent='九朵齐放 · 满堂彩';
      fwTip.textContent='九朵烟花皆已点亮——2027，新年快乐！';
      fwFill.hidden=true;
    }else{
      fwCount.textContent='已点 '+fwOn+' / '+TOTAL+' 朵';
    }
  }
  function lightFw(b,quiet){
    if(b.classList.contains('on'))return;
    b.classList.add('on');
    b.classList.add('igniting');
    b.setAttribute('aria-pressed','true');
    later(function(){b.classList.remove('igniting');},600);
    fwOn++;
    updateFwText();
    if(!quiet){
      var r=b.getBoundingClientRect();
      launchFireworkAt(r.left+r.width/2,r.top+r.height/2,b.style.getPropertyValue('--c'));
    }
    if(fwOn===TOTAL && !fwAllLit){
      fwAllLit=true;
      partyUntil=Date.now()+8000;
      startFireworks();
      later(celebrateNewYear,450);
    }
  }
  fwScene.addEventListener('click',function(e){
    var b=e.target.closest('.fw-btn');
    if(b)lightFw(b);
  });
  fwFill.addEventListener('click',function(){
    if(fwAllLit)return;
    fwFill.disabled=true;
    var rest=fwBtns.filter(function(b){return !b.classList.contains('on');});
    rest.forEach(function(b,i){later(function(){lightFw(b);},i*140);});
  });
  function celebrateNewYear(){
    fwScene.classList.add('on-all');
    document.querySelector('.fws').classList.add('on-all');
    showOverlay('🎆 2027 · 新年快乐 🎆');
    bloomAt(window.innerWidth/2,window.innerHeight/2);
    releaseWishes(9);
    rainFalling(['🎆','✨','🎉','⭐'],26);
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

  /* ===== 升空许愿星光 ===== */
  function releaseWish(wishText){
    var l=document.createElement('div');
    l.className='lantern';
    var body=document.createElement('span');
    body.className='body';
    if(wishText)body.title=wishText;
    var tail=document.createElement('span');
    tail.className='cap';
    l.appendChild(body);l.appendChild(tail);
    l.style.left=(10+Math.random()*80)+'vw';
    l.style.animationDuration=(11+Math.random()*5)+'s';
    document.body.appendChild(l);
    later(function(node){return function(){node.remove();};}(l),17000);
  }
  function releaseWishes(count){
    for(var i=0;i<count;i++){
      later(function(){releaseWish();},i*400);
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
      :'radial-gradient(circle,hsla(210,95%,74%,.95),hsla(210,95%,74%,0))';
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
    h3.textContent='✨ 写一句新年愿望吧';
    var tip=document.createElement('p');
    tip.className='tip';
    tip.textContent='写给每一个你，随星光升入夜空（只保存在本页面，不会上传）';
    var input=document.createElement('input');
    input.type='text';
    input.maxLength=30;
    input.placeholder='愿 2027，所求皆如愿，所行化坦途…';
    var actions=document.createElement('div');
    actions.className='actions';
    var ok=document.createElement('button');
    ok.className='ok';
    ok.type='button';
    ok.textContent='放飞愿望';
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
      releaseWish(text||'2027 新年快乐，万事胜意');
      releaseWishes(7);
      bloomAt(window.innerWidth/2,window.innerHeight/2);
      rainFalling(['✨','⭐'],18);
    }
    ok.addEventListener('click',confirmWish);
    skip.addEventListener('click',close);
    input.addEventListener('keydown',function(e){
      if(e.key==='Enter')confirmWish();
      if(e.key==='Escape')close();
    });
  }

  /* ===== 原创三拍子《Happy New Year》——钟琴音色 + 低音和弦 + 零点钟声 ===== */
  var NOTE={
    C3:130.81,F3:174.61,G3:196,A3:220,
    C4:261.63,D4:293.66,E4:329.63,F4:349.23,G4:392,A4:440,B4:493.88,
    C5:523.25,D5:587.33,E5:659.25,F5:698.46,G5:783.99,A5:880
  };
  var MELODY=[
    /* A 段：倒数零点 */
    ['G4',1],['C5',1],['E5',1],
    ['D5',2],['C5',1],
    ['B4',1],['D5',1],['G5',1],
    ['E5',3],
    ['F5',1],['E5',1],['D5',1],
    ['C5',2],['A4',1],
    ['G4',1],['A4',1],['B4',1],
    ['C5',3],
    /* B 段：烟花满天 */
    ['E5',1],['G5',1],['F5',1],
    ['E5',2],['D5',1],
    ['C5',1],['D5',1],['E5',1],
    ['D5',3],
    ['A4',1],['C5',1],['F5',1],
    ['E5',2],['D5',1],
    ['C5',1],['B4',1],['D5',1],
    ['C5',3],
    /* 尾声：新的一天 */
    ['G4',1],['C5',1],['E5',1],
    ['G5',2],['E5',1],
    ['C5',3]
  ];
  /* 每小节（三拍）伴奏和弦：根音 / 五音 / 高八度 / 三音，全部取自自然音阶 */
  var CHORDS={
    C:[130.81,196.00,261.63,329.63],
    F:[87.31,174.61,220.00,261.63],
    G:[98.00,146.83,196.00,246.94],
    Am:[110.00,164.81,220.00,329.63]
  };
  var BARS=['C','G','G','C','F','C','G','C',  'C','G','Am','G','F','C','G','C',  'F','G','C'];

  function pluck(ctx,bus,freq,t,dur,vol){
    /* 弦乐拨音：基频 + 衰减泛音列 */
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
  function bell(ctx,bus,freq,t,dur,vol){
    /* 钟琴：基频 + 非谐泛音，清亮并长衰减 */
    var partials=[[1,1],[2.38,.3],[3.9,.14],[5.6,.06]];
    partials.forEach(function(p){
      var osc=ctx.createOscillator(),gain=ctx.createGain();
      osc.type='sine';
      osc.frequency.value=freq*p[0];
      var v=vol*p[1];
      gain.gain.setValueAtTime(0,t);
      gain.gain.linearRampToValueAtTime(v,t+.004);
      gain.gain.exponentialRampToValueAtTime(Math.max(v*.28,.0006),t+Math.min(dur*.45,.5));
      gain.gain.exponentialRampToValueAtTime(.0004,t+dur);
      osc.connect(gain);gain.connect(bus);
      osc.start(t);osc.stop(t+dur+.06);
    });
  }
  function playMelody(ctx){
    var t0=ctx.currentTime+.12;
    /* 总线：干声 + 延迟反馈轻混响 */
    var dry=ctx.createGain();dry.connect(ctx.destination);
    var delay=ctx.createDelay();delay.delayTime.value=.36;
    var fb=ctx.createGain();fb.gain.value=.3;
    var wet=ctx.createGain();wet.gain.value=.2;
    delay.connect(fb);fb.connect(delay);delay.connect(wet);wet.connect(ctx.destination);
    var bus=ctx.createGain();
    bus.connect(dry);bus.connect(delay);

    /* 开场：零点四声钟 */
    [NOTE.G4,NOTE.C5,NOTE.E5,NOTE.C5].forEach(function(f,i){
      bell(ctx,bus,f,t0+i*.55,2.4,.11);
    });

    var t=t0+2.5;
    MELODY.forEach(function(step){
      var dur=step[1]*BEAT;
      bell(ctx,bus,NOTE[step[0]],t,dur+.55,.19);
      /* 低八度弱声部，像钢琴左手轻托 */
      pluck(ctx,bus,NOTE[step[0]]/2,t,dur+.12,.045);
      t+=dur;
    });

    /* 三拍子低音伴奏：按小节铺和弦（强-弱-弱） */
    var MEASURE=BEAT*3;
    var totalBeats=MELODY.reduce(function(s,step){return s+step[1];},0);
    var bars=Math.ceil(totalBeats/3);
    for(var i=0;i<bars;i++){
      var c=CHORDS[BARS[i%BARS.length]];
      var ta=t0+2.5+i*MEASURE;
      if(i===bars-1){
        /* 最后一小节：分解琶音收尾 */
        [NOTE.C3,NOTE.G3,NOTE.C4,NOTE.E4,NOTE.G4,NOTE.C5].forEach(function(f,k){
          pluck(ctx,bus,f,ta+.3+k*.14,2.6,.075);
        });
        bell(ctx,bus,NOTE.C5,ta+.1,2.6,.1);
      }else{
        pluck(ctx,bus,c[0],ta,MEASURE*.95,.085);
        pluck(ctx,bus,c[1],ta+BEAT,MEASURE*.6,.05);
        pluck(ctx,bus,c[2],ta+BEAT,MEASURE*.6,.045);
        pluck(ctx,bus,c[3],ta+MEASURE*.66,MEASURE*.5,.045);
      }
    }

    var totalSec=Math.max(totalBeats*BEAT+2.5,bars*MEASURE+2.5);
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
    launchFirework();

    var audioCtx=new (window.AudioContext||window.webkitAudioContext)();
    var totalMs=playMelody(audioCtx);

    rainFalling(FALLING_CHARS,38);
    showOverlay('🎆 新年快乐 · 2027 🎆');
    later(askWish,2200);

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
    if(metaColor)metaColor.setAttribute('content',dark?'#0a1028':'#eef1fb');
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

  updateFwText();
})();
