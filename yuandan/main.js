(function(){
  'use strict';

  var FALLING_CHARS=['🎆','✨','🎉','⭐','🥂','❄️'];
  var BEAT=.55;                 /* 一拍秒数（三拍子） */
  var GLINT_MAX=46;             /* 同屏星屑上限 */
  var DENSITY=1;                /* 粒子密度（帧率低时自动降到 .55，防卡顿） */
  var LOW_FX=false;
  var frameAcc=0, frameN=0, lastT=0;
  function noteFrame(){
    var t=performance.now();
    if(lastT){
      frameAcc+=t-lastT;frameN++;
      if(frameN>=40){
        var avg=frameAcc/frameN;frameAcc=0;frameN=0;
        if(avg>30&&!LOW_FX){LOW_FX=true;DENSITY=.55;}
        else if(avg<18&&LOW_FX){LOW_FX=false;DENSITY=1;}
      }
    }
    lastT=t;
  }
  var FIRE_COLORS=['#ffd77a','#8fd6ff','#ff9d9d','#b7a6ff','#8ff0d0','#ffb3c1','#ffc978','#7fb8ff','#ffe38f'];

  function later(fn,ms){return setTimeout(fn,ms);}

  /* ===== 粒子烟花引擎（全屏 canvas 与卡片内夜空共用一套造型） =====
     造型：牡丹（peony）/ 圆环（ring）/ 垂柳（willow）/ 心形（heart）/ 五角星（star）/ 双色环（double） */
  function shapeVel(type,a,i,n,k){
    var u=i/n;
    if(type==='ring')return [Math.cos(a)*2.9,Math.sin(a)*2.9];
    if(type==='double')return [Math.cos(a)*(u<.5?3.3:1.9),Math.sin(a)*(u<.5?3.3:1.9)];
    if(type==='willow')return [Math.cos(a)*(.9+Math.random()*1.2),Math.sin(a)*(.9+Math.random()*1.2)];
    if(type==='heart'){
      var t=Math.PI*2*u;
      var hx=16*Math.pow(Math.sin(t),3);
      var hy=-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t));
      return [hx*.2*k,hy*.2*k];
    }
    if(type==='star'){
      var ang=-Math.PI/2+Math.PI*2*u;
      var rad=(i%2===0?3.4:1.5)*k;
      return [Math.cos(ang)*rad,Math.sin(ang)*rad];
    }
    /* peony：均匀球状炸开，带一点随机 */
    var sp=(1.6+Math.random()*2.5)*k;
    return [Math.cos(a)*sp,Math.sin(a)*sp];
  }
  function makeBurst(list,x,y,color,type,k){
    var n=type==='star'?60:(type==='ring'?58:(type==='heart'?70:84));
    if(type==='double')n=72;
    if(type==='willow')n=72;
    n=Math.max(24,Math.round(n*DENSITY));
    for(var i=0;i<n;i++){
      var a=Math.PI*2*i/n+(Math.random()-.5)*.08;
      var v=shapeVel(type,a,i,n,k);
      var c=color;
      if(type==='double')c=i%2===0?color:'#fff4d6';
      if(type==='heart')c=i%3===0?'#fff0f4':color;
      if(type==='willow')c=Math.random()<.4?'#fff3c4':color;
      list.push({
        x:x,y:y,px:x,py:y,
        vx:v[0],vy:v[1],
        r:.9+Math.random()*1.5,
        life:1,
        decay:type==='willow'?.006+Math.random()*.004:.011+Math.random()*.011,
        drag:type==='willow'?.988:.978,
        grav:type==='willow'?.052:.038,
        color:c,
        tw:Math.random()*Math.PI*2,
        crackle:type==='willow'&&Math.random()<.3
      });
    }
    var cap=list._cap||320;
    if(list.length>cap)list.splice(0,list.length-cap);
  }
  /* 预渲染发光粒子贴图：每个颜色一张 64×64 光晕，用 drawImage 绘制比逐帧描边快得多 */
  var spriteCache={};
  function hexA(hex,al){
    if(hex.charAt(0)!=='#')return hex;
    var h=hex.slice(1);
    if(h.length===3)h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2];
    return 'rgba('+parseInt(h.slice(0,2),16)+','+parseInt(h.slice(2,4),16)+','+parseInt(h.slice(4,6),16)+','+al+')';
  }
  function getSprite(color){
    var c=spriteCache[color];
    if(c)return c;
    c=document.createElement('canvas');c.width=c.height=64;
    var g=c.getContext('2d');
    var rg=g.createRadialGradient(32,32,0,32,32,32);
    rg.addColorStop(0,'rgba(255,255,255,1)');
    rg.addColorStop(.16,'rgba(255,255,255,.96)');
    rg.addColorStop(.28,hexA(color,.92));
    rg.addColorStop(.55,hexA(color,.34));
    rg.addColorStop(1,hexA(color,0));
    g.fillStyle=rg;g.fillRect(0,0,64,64);
    spriteCache[color]=c;
    return c;
  }
  /* 空闲时预渲染全部颜色贴图，避免第一朵烟花爆开时临时建图卡一帧 */
  (function warmSprites(){
    function warm(){FIRE_COLORS.forEach(getSprite);getSprite('#ffffff');}
    if(window.requestIdleCallback)window.requestIdleCallback(warm,{timeout:1500});
    else setTimeout(warm,300);
  })();
  /* 粒子推进 + 绘制：贴图叠加（lighter）出柔和光晕，再拖一个淡淡尾影 */
  function stepParticles(g,list,flashes,w,h){
    for(var fi=flashes.length-1;fi>=0;fi--){
      var f=flashes[fi];
      f.life-=.075;
      if(f.life<=0){flashes.splice(fi,1);continue;}
      var frad=f.r*(1.25-f.life*.55)*1.7;
      g.globalAlpha=f.life*.7;
      g.drawImage(getSprite(f.color),f.x-frad/2,f.y-frad/2,frad,frad);
      g.globalAlpha=1;
    }
    for(var i=list.length-1;i>=0;i--){
      var s=list[i];
      s.vx*=s.drag;s.vy=s.vy*s.drag+s.grav;
      s.x+=s.vx;s.y+=s.vy;
      s.life-=s.decay;
      if(s.life<=0 || s.y>h+40 || s.x<-40 || s.x>w+40){list.splice(i,1);continue;}
      var tw=.65+.35*Math.sin(s.tw+=.22);
      var alpha=Math.max(s.life,0)*tw;
      var sp=getSprite(s.color);
      var size=s.r*9;
      /* 尾影：沿速度反方向错开一点，像划过夜空的短尾 */
      if(list.length<220 && s.vx*s.vx+s.vy*s.vy>1.2){
        var tsize=size*.72;
        g.globalAlpha=alpha*.4;
        g.drawImage(sp,s.x-s.vx*2.6-tsize/2,s.y-s.vy*2.6-tsize/2,tsize,tsize);
      }
      g.globalAlpha=alpha;
      g.drawImage(sp,s.x-size/2,s.y-size/2,size,size);
      g.globalAlpha=1;
    }
  }

  /* ===== Canvas 特效：常年星屑 + 烟花 ===== */
  var canvas=document.getElementById('fx');
  var ctx=canvas.getContext('2d');
  var dust=[];
  var sparkles=[];              /* 烟花炸开后的粒子 */
  var flashes=[];               /* 炸开瞬间的闪光 */
  var lit=false;                /* 点击“点亮新年”后为 true */
  var partyUntil=0;             /* 庆祝期间自动放烟花 */

  function newDust(anywhere){
    return {
      x:Math.random()*window.innerWidth,
      y:anywhere?Math.random()*window.innerHeight:-10,
      r:.7+Math.random()*1.7,
      vy:.18+Math.random()*.42,
      vx:(Math.random()-.5)*.3,
      ph:Math.random()*Math.PI*2,
      sp:.014+Math.random()*.03,
      alpha:.3+Math.random()*.55
    };
  }
  function fitCanvas(){
    /* 烟花是柔光粒子，按一半分辨率渲染再拉伸，肉眼几乎无差别，像素量少一半 */
    var q=window.innerWidth>700?.5:1;
    canvas.width=Math.round(window.innerWidth*q);
    canvas.height=Math.round(window.innerHeight*q);
    ctx.setTransform(q,0,0,q,0,0);
    var n=Math.round(Math.min(GLINT_MAX,Math.max(24,window.innerWidth*window.innerHeight/30000)));
    dust=[];
    for(var i=0;i<n;i++)dust.push(newDust(true));
  }
  window.addEventListener('resize',fitCanvas);
  fitCanvas();

  function launchFireworkAt(x,y,color,type){
    type=type||['peony','peony','ring','willow','heart','star','double'][Math.floor(Math.random()*7)];
    var k=Math.min(1.25,Math.max(.72,Math.min(window.innerWidth,window.innerHeight)/620));
    makeBurst(sparkles,x,y,color,type,k);
    flashes.push({x:x,y:y,r:(type==='willow'?64:82)*k,life:1,color:color});
    /* 余韵：稍后补一圈细碎白星 */
    later(function(){
      for(var i=0;i<14;i++){
        var a=Math.random()*Math.PI*2,sp=.4+Math.random()*1.4;
        sparkles.push({
          x:x,y:y,px:x,py:y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,
          r:.6+Math.random()*.9,life:.8,decay:.02,color:'#fff6dc',
          drag:.975,grav:.03,tw:0,crackle:false
        });
      }
    },420);
  }
  function launchFirework(){
    var x=window.innerWidth*(.12+Math.random()*.76);
    var y=window.innerHeight*(.12+Math.random()*.36);
    var color=FIRE_COLORS[Math.floor(Math.random()*FIRE_COLORS.length)];
    var type=['peony','peony','ring','willow','heart','star','double'][Math.floor(Math.random()*7)];
    launchFireworkAt(x,y,type==='willow'?'#ffcf6e':color,type);
    /* 偶尔连发两朵，更热闹 */
    if(Math.random()<.16){
      later(function(){
        launchFireworkAt(
          window.innerWidth*(.12+Math.random()*.76),
          window.innerHeight*(.1+Math.random()*.34),
          FIRE_COLORS[Math.floor(Math.random()*FIRE_COLORS.length)],'peony');
      },220);
    }
  }

  function step(){
    noteFrame();
    ctx.clearRect(0,0,window.innerWidth,window.innerHeight);

    /* 星屑缓缓飘落 */
    for(var i=0;i<dust.length;i++){
      var d=dust[i];
      d.ph+=d.sp;
      d.x+=d.vx+Math.sin(d.ph)*.22;
      d.y+=d.vy*(lit?1.3:1);
      if(d.y>window.innerHeight+10){
        d.y=-10;d.x=Math.random()*window.innerWidth;
      }
      if(d.x<-10)d.x=window.innerWidth+10;
      if(d.x>window.innerWidth+10)d.x=-10;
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

    /* 烟花粒子：发光叠加 */
    ctx.globalCompositeOperation='lighter';
    stepParticles(ctx,sparkles,flashes,window.innerWidth,window.innerHeight);
    ctx.globalCompositeOperation='source-over';

    requestAnimationFrame(step);
  }
  requestAnimationFrame(step);

  /* 点亮后周期性放烟花 */
  var fireTimer=null;
  function startFireworks(){
    if(fireTimer)return;
    fireTimer=setInterval(function(){
      if(lit || Date.now()<partyUntil)launchFirework();
    },700);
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

/* ===== 点亮烟花：点夜空，放九朵烟花，点亮新一年 ===== */
  var FW_COLORS=['#ffd77a','#8fd6ff','#ff9d9d','#b7a6ff','#8ff0d0','#ffb3c1','#ffc978','#7fb8ff','#ffe38f'];
  var FW_TYPES=['peony','ring','heart','star','willow','double','peony','ring','double'];
  var TOTAL=FW_COLORS.length;
  var fwScene=document.getElementById('fwScene');
  var fwCanvas=document.getElementById('fwCanvas');
  var fwCtx=fwCanvas.getContext('2d');
  var fwCount=document.getElementById('fwCount');
  var fwTip=document.getElementById('fwTip');
  var fwHint=document.getElementById('fwHint');
  var fwDots=document.getElementById('fwDots');
  var fwFill=document.getElementById('fwFill');
  var fwDotsEls=[];
  var fwOn=0;
  var fwAllLit=false;
  var fwW=320,fwH=200,fwDpr=1;
  var frontParticles=[],frontFlashes=[];
  frontParticles._cap=460;
  var fwTimer=null;

  /* 九颗进度星点 */
  FW_COLORS.forEach(function(c){
    var dot=document.createElement('span');
    dot.style.setProperty('--dot-c',c);
    fwDots.appendChild(dot);
    fwDotsEls.push(dot);
  });

  function sizeFwCanvas(){
    var r=fwCanvas.getBoundingClientRect();
    if(!r.width||!r.height)return;
    fwDpr=Math.min(window.devicePixelRatio||1,1.5);
    fwCanvas.width=Math.round(r.width*fwDpr);
    fwCanvas.height=Math.round(r.height*fwDpr);
    fwCtx.setTransform(fwDpr,0,0,fwDpr,0,0);
    fwW=r.width;fwH=r.height;
  }
  window.addEventListener('resize',sizeFwCanvas);
  sizeFwCanvas();
  later(sizeFwCanvas,120);

  /* 夜空舞台里的烟花循环：滚出屏幕且没有粒子时停画，省资源 */
  var fwVisible=true;
  if(window.IntersectionObserver){
    new IntersectionObserver(function(es){fwVisible=es[0].isIntersecting;}, {threshold:.05}).observe(fwCanvas);
  }
  function fwStageLoop(){
    requestAnimationFrame(fwStageLoop);
    if(!fwVisible&&!frontParticles.length&&!frontFlashes.length)return;
    fwCtx.clearRect(0,0,fwW,fwH);
    fwCtx.globalCompositeOperation='lighter';
    stepParticles(fwCtx,frontParticles,frontFlashes,fwW,fwH);
    fwCtx.globalCompositeOperation='source-over';
  }
  requestAnimationFrame(fwStageLoop);

  /* 音效：一声“砰”的礼花声（首次点击时才创建 AudioContext） */
  var sfxCtx=null,noiseBuf=null;
  function boomSound(){
    try{
      var AC=window.AudioContext||window.webkitAudioContext;
      if(!AC)return;
      if(!sfxCtx){
        sfxCtx=new AC();
        noiseBuf=sfxCtx.createBuffer(1,Math.floor(sfxCtx.sampleRate*.5),sfxCtx.sampleRate);
        var data=noiseBuf.getChannelData(0);
        for(var i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*(1-i/data.length);
      }
      if(sfxCtx.state==='suspended')sfxCtx.resume();
      var t=sfxCtx.currentTime;
      /* 低沉的“咚” */
      var osc=sfxCtx.createOscillator(),og=sfxCtx.createGain();
      osc.type='sine';
      osc.frequency.setValueAtTime(150,t);
      osc.frequency.exponentialRampToValueAtTime(48,t+.22);
      og.gain.setValueAtTime(.22,t);
      og.gain.exponentialRampToValueAtTime(.001,t+.3);
      osc.connect(og);og.connect(sfxCtx.destination);
      osc.start(t);osc.stop(t+.32);
      /* 细碎爆裂声 */
      var src=sfxCtx.createBufferSource(),flt=sfxCtx.createBiquadFilter(),ng=sfxCtx.createGain();
      src.buffer=noiseBuf;
      flt.type='lowpass';
      flt.frequency.setValueAtTime(2600,t);
      flt.frequency.exponentialRampToValueAtTime(260,t+.38);
      ng.gain.setValueAtTime(.16,t);
      ng.gain.exponentialRampToValueAtTime(.001,t+.42);
      src.connect(flt);flt.connect(ng);ng.connect(sfxCtx.destination);
      src.start(t);src.stop(t+.45);
    }catch(e){}
  }

  function updateFwText(){
    if(fwOn>=TOTAL){
      fwCount.textContent='九朵齐放 · 满堂彩';
      fwTip.textContent='九朵烟花皆已点亮——2027，新年快乐！';
      fwFill.hidden=true;
    }else{
      fwCount.textContent='已点 '+fwOn+' / '+TOTAL+' 朵';
    }
  }

  function fireInStage(x,y,color,type){
    var k=Math.max(.82,fwW/360);
    makeBurst(frontParticles,x,y,color,type,k);
    frontFlashes.push({x:x,y:y,r:(type==='willow'?46:58)*k,life:1,color:color});
  }

  /* 在夜空里放一朵，并记一朵进度 */
  function lightFw(x,y,quiet){
    if(fwAllLit)return;
    var idx=fwOn%TOTAL;
    var color=FW_COLORS[idx];
    var type=FW_TYPES[idx];
    fireInStage(x,y,color,type);
    if(!quiet)boomSound();
    fwOn++;
    fwDotsEls[idx].classList.add('on');
    fwHint.classList.add('gone');
    updateFwText();
    if(fwOn>=TOTAL){
      fwAllLit=true;
      fwScene.classList.add('on-all');
      partyUntil=Date.now()+7000;
      startFireworks();
      /* 舞台连续齐放一小阵 */
      var start=Date.now();
      if(fwTimer)clearInterval(fwTimer);
      fwTimer=setInterval(function(){
        if(Date.now()-start>5000 || Date.now()>=partyUntil){clearInterval(fwTimer);fwTimer=null;return;}
        fireInStage(
          fwW*(.12+Math.random()*.76),
          fwH*(.12+Math.random()*.5),
          FW_COLORS[Math.floor(Math.random()*TOTAL)],
          ['peony','ring','heart','star','willow','double'][Math.floor(Math.random()*6)]
        );
      },380);
      later(celebrateNewYear,420);
    }
  }

  /* 无人点击时，夜空里也偶尔自己绽开一朵小烟花，不计数 */
  setInterval(function(){
    if(fwAllLit || document.hidden || !fwVisible)return;
    fireInStage(
      fwW*(.15+Math.random()*.7),
      fwH*(.16+Math.random()*.42),
      FW_COLORS[Math.floor(Math.random()*TOTAL)],
      ['peony','ring','star'][Math.floor(Math.random()*3)]
    );
  },2600);

  fwScene.addEventListener('click',function(e){
    if(fwAllLit)return;
    var r=fwScene.getBoundingClientRect();
    var x=Math.max(24,Math.min(fwW-24,e.clientX-r.left));
    var y=Math.max(26,Math.min(fwH*.78,e.clientY-r.top));
    lightFw(x,y,false);
  });

  fwFill.addEventListener('click',function(){
    if(fwAllLit)return;
    fwFill.disabled=true;
    var seq=0;
    var total=TOTAL-fwOn;
    (function next(){
      if(seq>=total)return;
      var x=fwW*(.14+Math.random()*.72);
      var y=fwH*(.14+Math.random()*.5);
      lightFw(x,y,seq===0?false:true);
      seq++;
      if(seq===1)boomSound();
      later(next,300);
    })();
  });

  function celebrateNewYear(){
    document.querySelector('.fws').classList.add('on-all');
    showOverlay('🎆 2027 · 新年快乐 🎆');
    /* 屏幕再齐放几朵大烟花 */
    [0,300].forEach(function(delay,i){
      later(function(){
        launchFireworkAt(
          window.innerWidth*(.2+.3*i),
          window.innerHeight*(.22+.06*(i%2)),
          FIRE_COLORS[i*3%TOTAL],
          ['peony','double','heart'][i]
        );
      },delay);
    });
    bloomAt(window.innerWidth/2,window.innerHeight/2);
    releaseWishes(9);
    rainFalling(['🎆','✨','🎉','⭐','🥂'],34);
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
  var synthCtx=null, synthTimer=null;

  function stopSynth(){
    if(synthTimer){clearTimeout(synthTimer);synthTimer=null;}
    if(synthCtx){try{synthCtx.close();}catch(e){} synthCtx=null;}
    playing=false;
    btn.textContent=TEXT_REPLAY;
    lit=false;
  }

  btn.addEventListener('click',function(){
    if(playing)return;
    playing=true;
    btn.textContent=TEXT_PLAYING;
    lit=true;

    startFireworks();
    launchFirework();

    var totalMs;
    if(bgmPlaying){
      /* 背景歌曲正在播放时，不再叠一层合成钟声，避免两首音乐打架 */
      totalMs=6000;
    }else{
      synthCtx=new (window.AudioContext||window.webkitAudioContext)();
      totalMs=playMelody(synthCtx);
    }

    rainFalling(FALLING_CHARS,38);
    showOverlay('🎆 新年快乐 · 2027 🎆');
    later(askWish,2200);

    synthTimer=later(function(){
      stopSynth();
    },totalMs);
  });

  /* ===== 背景音乐：一点（Muyoi / Pezzi） =====
     网易云外链播放器对会员曲目在不登录时会一直停在 00:00 不出声，
     所以改为直接播同目录下的 yidian.mp3；找不到文件时显示提示与官方收听链接。
     页面打开即尝试自动播放（循环）；浏览器若以“未交互”为由拦截，则等首次点击/按键时自动续播。
     原生 <audio> 不占主线程，烟花照常 60fps。 */
  /* 音源：优先仓库同目录的 yidian.mp3，仓库里没有时回退到云端副本 */
  var BGM_SOURCES=['yidian.mp3','https://aka.doubaocdn.com/s/7y35GisBw2'];
  var bgmSrcIdx=0;
  var bgmBtn=document.getElementById('bgmBtn');
  var bgmTip=document.getElementById('bgmTip');
  var bgmAudio=null;
  var bgmPlaying=false;
  var bgmLoading=false;
  var bgmAutoPending=false;   /* 自动播放被浏览器拦下，等待用户第一次交互 */
  var bgmUserPaused=false;    /* 用户手动按了暂停，之后交互不再自动续播 */
  var bgmAutoTried=false;

  function setBgmBtn(on,label){
    bgmPlaying=on;
    if(!bgmBtn)return;
    bgmBtn.textContent=label||(on?'⏸ 暂停':'▶ 播放');
    bgmBtn.setAttribute('aria-pressed',on?'true':'false');
  }
  function bgmFail(){
    bgmLoading=false;
    bgmAutoPending=false;
    setBgmBtn(false);
    if(bgmTip)bgmTip.classList.add('show');
  }
  function ensureBgmAudio(srcIdx){
    if(!bgmAudio){
      bgmAudio=new Audio();
      bgmAudio.preload='auto';
      bgmAudio.loop=true;
      /* 某个音源找不到时换下一个；全部失败且是用户主动点播，才弹提示 */
      bgmAudio.addEventListener('error',function(){
        if(!bgmLoading&&!bgmPlaying)return;
        if(bgmSrcIdx<BGM_SOURCES.length-1){
          bgmSrcIdx++;
          startBgm(bgmWasAuto);
        }else{
          bgmFail();
        }
      });
      bgmAudio.addEventListener('ended',function(){setBgmBtn(false);});
    }
    var src=BGM_SOURCES[srcIdx||0];
    if(bgmAudio.getAttribute('src')!==src)bgmAudio.src=src;
    return bgmAudio;
  }
  function stopBgm(){
    if(bgmAudio)bgmAudio.pause();
    bgmLoading=false;bgmAutoPending=false;
    setBgmBtn(false);
  }
  function armAutoResume(){
    bgmAutoPending=true;
    var events=['pointerdown','keydown','touchstart'];
    function resume(){
      events.forEach(function(ev){window.removeEventListener(ev,resume,true);});
      if(bgmAutoPending && !bgmUserPaused){bgmAutoPending=false;startBgm(true);}
    }
    events.forEach(function(ev){window.addEventListener(ev,resume,true);});
  }
  /* auto=true 表示自动播放尝试：失败不弹缺失提示，被浏览器拦截则挂起等待首次交互 */
  var bgmWasAuto=false;
  var bgmReq=0;
  function startBgm(auto){
    var my=++bgmReq;
    bgmWasAuto=!!auto;
    var audio=ensureBgmAudio(bgmSrcIdx);
    if(bgmTip)bgmTip.classList.remove('show');
    bgmLoading=true;
    if(!auto)bgmAutoPending=false;
    setBgmBtn(true,'⏳ 加载中…');
    var pr;
    try{pr=audio.play();}catch(e){if(my!==bgmReq)return;bgmLoading=false;if(auto){armAutoResume();setBgmBtn(false);}else bgmFail();return;}
    if(pr&&pr.then){
      pr.then(function(){
        if(my!==bgmReq)return;
        bgmLoading=false;bgmAutoPending=false;
        setBgmBtn(true);
        if(playing)stopSynth();
      }).catch(function(err){
        if(my!==bgmReq)return;
        bgmLoading=false;
        var name=err&&err.name;
        if(name==='NotAllowedError'){
          /* 浏览器自动播放策略拦截：等用户第一次点击/按键再播 */
          setBgmBtn(false);
          if(auto)armAutoResume();else bgmAutoPending=false;
        }else if(name==='AbortError'){
          /* 暂停/切换音源引起的正常中断，交给 error 处理或忽略 */
          if(bgmSrcIdx<BGM_SOURCES.length-1){bgmSrcIdx++;startBgm(auto);}
          else setBgmBtn(false);
        }else{
          /* 音源加载失败：换下一个音源，全失败才提示 */
          if(bgmSrcIdx<BGM_SOURCES.length-1){bgmSrcIdx++;startBgm(auto);}
          else bgmFail();
        }
      });
    }else{
      bgmLoading=false;
      setBgmBtn(true);
    }
  }
  if(bgmBtn){
    bgmBtn.addEventListener('click',function(){
      if(bgmLoading)return;
      if(bgmPlaying){
        bgmUserPaused=true;
        bgmAutoPending=false;
        stopBgm();
      }else{
        bgmUserPaused=false;
        startBgm(false);
      }
    });
  }
  /* 页面打开自动播放 */
  function tryAutoplayBgm(){
    if(bgmAutoTried)return;
    bgmAutoTried=true;
    startBgm(true);
  }
  if(document.readyState==='complete')later(tryAutoplayBgm,0);
  else window.addEventListener('load',function(){later(tryAutoplayBgm,0);});

  /* 靠右吸附的小标签：点开才展开播放器面板，点 › 收起（收起不打断播放） */
  var bgmDock=document.getElementById('bgm');
  var bgmTab=document.getElementById('bgmTab');
  var bgmClose=document.getElementById('bgmClose');
  function setBgmOpen(open){
    if(!bgmDock)return;
    bgmDock.classList.toggle('open',open);
    if(bgmTab)bgmTab.setAttribute('aria-expanded',open?'true':'false');
  }
  if(bgmTab)bgmTab.addEventListener('click',function(){setBgmOpen(true);});
  if(bgmClose)bgmClose.addEventListener('click',function(){setBgmOpen(false);});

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
