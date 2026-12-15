(function(){
  var root=document.documentElement,reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine=window.matchMedia&&matchMedia('(hover:hover) and (pointer:fine)').matches,AR=agLang()==='ar';
  function rtl(){return root.dir==='rtl'}
  function ease(x){return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2}
  try{if('scrollRestoration' in history)history.scrollRestoration='manual'}catch(x){}
  /* the layout width without the scrollbar, for the edge token (C-038) */
  function sbw(){root.style.setProperty('--sbw',Math.max(0,innerWidth-root.clientWidth)+'px')}
  sbw();addEventListener('resize',sbw);

  /* the climb to the top (17 Nov) gives way the moment the visitor scrolls, touches or presses a key */
  var climb=0;
  function stopClimb(){if(climb){cancelAnimationFrame(climb);climb=0}}
  ['wheel','touchstart','keydown','pointerdown'].forEach(function(t){addEventListener(t,stopClimb,{passive:true,capture:true})});
  function toTop(){
    stopClimb();var y0=window.scrollY||root.scrollTop;if(y0<4)return;
    if(reduce){scrollTo(0,0);return}
    var dur=Math.min(600,260+y0*.08),t0=0;
    function f(ts){if(!t0)t0=ts;var k=Math.min(1,(ts-t0)/dur),e=1-Math.pow(1-k,3);scrollTo(0,Math.round(y0*(1-e)));climb=k<1?requestAnimationFrame(f):0}
    climb=requestAnimationFrame(f);
  }
  function glideTo(el){var y=el.getBoundingClientRect().top+scrollY-parseFloat(getComputedStyle(root).scrollPaddingTop||0);
    if(reduce){scrollTo(0,y);return}stopClimb();var y0=scrollY,d=y-y0,dur=Math.min(700,300+Math.abs(d)*.12),t0=0;
    function f(ts){if(!t0)t0=ts;var k=Math.min(1,(ts-t0)/dur),e=ease(k);scrollTo(0,Math.round(y0+d*e));climb=k<1?requestAnimationFrame(f):0}
    climb=requestAnimationFrame(f)}
  function hashTarget(){var h=location.hash.slice(1);try{return h&&document.getElementById(decodeURIComponent(h))}catch(x){return null}}
  function arrive(){if(!hashTarget())toTop()}

  /* ── arrival: every new visit starts at the top; Back and Forward return to the place the visitor left (D-13 b, C-028) ── */
  var YKEY='ag-y:'+location.pathname;
  addEventListener('pagehide',function(){try{sessionStorage.setItem(YKEY,String(Math.round(scrollY)))}catch(x){}});
  function navType(){try{var n=performance.getEntriesByType('navigation')[0];return n?n.type:''}catch(x){return ''}}
  function restore(y){var moved=false;function mark(){moved=true}
    ['wheel','touchstart','keydown'].forEach(function(t){addEventListener(t,mark,{passive:true,once:true})});
    scrollTo(0,y);requestAnimationFrame(function(){if(!moved)scrollTo(0,y)});
    addEventListener('load',function(){if(!moved&&Math.abs(scrollY-y)>4)scrollTo(0,y)},{once:true});
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){if(!moved&&Math.abs(scrollY-y)>4)scrollTo(0,y)})}
  addEventListener('pageshow',function(e){
    if(e.persisted)return;                         /* from the back/forward cache: exactly where it was */
    if(navType()==='back_forward'){var y=null;try{y=sessionStorage.getItem(YKEY)}catch(x){}if(y!==null){restore(+y);return}}
    arrive();
  });

  /* ── links: navigation starts at the tap (C-031); the stair is a view transition in the stylesheet. Only same-page links
        are handled here: a hash glides, the current page climbs to the top ── */
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a');
    if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target||a.hasAttribute('download'))return;
    var h=a.getAttribute('href');if(!h||/^[a-z][a-z0-9+.-]*:/i.test(h))return;
    var u=new URL(a.href,location.href);if(u.origin!==location.origin||u.pathname!==location.pathname||u.search!==location.search)return;
    if(!u.hash){e.preventDefault();toTop();return}
    var t=null;try{t=document.getElementById(decodeURIComponent(u.hash.slice(1)))}catch(x){}
    if(t){e.preventDefault();glideTo(t);history.replaceState(null,'',u.hash);if(!t.hasAttribute('tabindex'))t.setAttribute('tabindex','-1');t.focus({preventScroll:true});mark(t)}
  });

  /* ── header: the ground beneath it, the scroll rule; on very short windows it leaves on the way down (C-100) ── */
  var hd=$('.hd'),grounds=$$('[data-g]'),menu=$('#menu'),lastY=scrollY;
  var phHero=matchMedia('(max-width:599px)');  /* S1-HV3: on phones the opening is on Ink, so is the header above it */
  var seedF=0;function seed(){var w=hd.offsetWidth;seedF=w?Math.min(1,parseFloat(getComputedStyle(hd).paddingInlineStart)/w):0}seed();
  function paint(){
    var y=hd.offsetHeight/2,m='md';
    for(var i=0;i<grounds.length;i++){var r=grounds[i].getBoundingClientRect();if(r.top<=y&&r.bottom>y){m=grounds[i].getAttribute('data-g');if(m==='ed'&&phHero.matches&&grounds[i].classList.contains('hero'))m='md';break}}
    if(!hd.classList.contains(m)){hd.classList.remove('md','ed','an');hd.classList.add(m);if(menu){menu.classList.remove('md','ed','an');menu.classList.add(m)}}
    /* S1-CZ1: the brass thread runs from a seed (the margin, up to the content edge) to the full width */
    var max=root.scrollHeight-innerHeight,pr=max>0?Math.min(1,scrollY/max):0;hd.style.setProperty('--p',(seedF+(1-seedF)*pr).toFixed(4));
    var yy=scrollY;
    if(innerHeight>480||(window.agMenuOpen&&agMenuOpen())||hd.contains(document.activeElement))hd.classList.remove('away');
    else if(yy>lastY+4&&yy>hd.offsetHeight)hd.classList.add('away');
    else if(yy<lastY-4)hd.classList.remove('away');
    lastY=yy;
  }
  var tk=false;addEventListener('scroll',function(){if(!tk){tk=true;requestAnimationFrame(function(){tk=false;paint()})}},{passive:true});
  addEventListener('resize',function(){seed();paint()});hd.addEventListener('focusin',function(){hd.classList.remove('away')});

  /* reveal once */
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -10% 0px'});
    $$('.rv').forEach(function(el){io.observe(el)});
    var io2=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('go');io2.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});
    $$('.arc').forEach(function(el){io2.observe(el)});
    /* while the brass closing is on screen, no other brass appears (C-085) */
    var cl=$('.close');if(cl)new IntersectionObserver(function(es){root.classList.toggle('close-in',es[0].isIntersecting)}).observe(cl);
    /* one ink brief button at a time: the header's steps aside while any brief button in the page is on screen (S1-F2, S4-F1, S9-F1) */
    /* [HD-IO1] (v0.18.2) "on screen" starts under the fixed header: a page button scrolled up behind it is out of sight, so the header's returns
       (it counted as on screen, and for the header's height of scroll no brief button was in sight: test.js part cta, "tucked") */
    var pb=$$('main a.btn[href*="brief"]'),seen=[];
    if(pb.length){var io4=new IntersectionObserver(function(es){es.forEach(function(e){var i=seen.indexOf(e.target);if(e.isIntersecting){if(i<0)seen.push(e.target)}else if(i>=0)seen.splice(i,1)});
      root.classList.toggle('cta-dup',seen.length>0);root.classList.add('cta-ready')},{rootMargin:'-'+hd.offsetHeight+'px 0px 0px 0px'});pb.forEach(function(b){io4.observe(b)})}else root.classList.add('cta-ready');
  }else{root.classList.add('cta-ready');$$('.rv').forEach(function(el){el.classList.add('in')});$$('.arc').forEach(function(el){el.classList.add('go')})}

  /* ── the label that follows a fine pointer over work ── */
  var cur=$('.cur');
  if(cur&&fine){
    var lab=$('span',cur),x=0,y=0,tx=0,ty=0,on=false,raf=0;
    function loop(){x+=(tx-x)*.3;y+=(ty-y)*.3;cur.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0)';
      if(on||Math.abs(tx-x)+Math.abs(ty-y)>.6)raf=requestAnimationFrame(loop);else raf=0}
    function label(t){lab.textContent=t.closest('.drag')?(AR?'اسحب':'Drag'):(t.getAttribute('data-cur')||'')}
    document.addEventListener('pointermove',function(e){if(e.pointerType!=='mouse')return;tx=e.clientX;ty=e.clientY;
      var t=e.target.closest&&e.target.closest('[data-cur]');if(t&&!on){x=tx;y=ty}
      if(t)label(t);on=!!t;cur.classList.toggle('on',on);if(!raf)raf=requestAnimationFrame(loop)},{passive:true});
    document.addEventListener('pointerdown',function(){cur.classList.add('down')});
    addEventListener('pointerup',function(){cur.classList.remove('down')});
    root.addEventListener('mouseleave',function(){on=false;cur.classList.remove('on')});
  }

  /* ── ticker: hover or keyboard focus holds it, a hold or a drag moves it; the pause button is always there (D-04 b).
        The frame loop stops whenever the band is still (C-101); a focused link is shifted fully into view (C-047) ── */
  $$('.tick').forEach(function(t){
    var v=$('.tick-v',t),r=$('.tick-r',t),g=$('[data-g1]',r),sb=$('.tick-stop',t);
    if(reduce||!g){if(reduce)wheelRoute(v);return}
    var x=0,W=0,speed=0,target=38,hover=false,focus=false,drag=null,last=0,vis=true,moved=false,resume=0,held=false,raf=0;
    function meas(){W=g.getBoundingClientRect().width}
    function render(){if(W>0)x=((x%W)+W)%W;r.style.transform='translate3d('+((rtl()?1:-1)*x).toFixed(2)+'px,0,0)'}
    function kick(){if(!raf&&vis){last=0;raf=requestAnimationFrame(frame)}}
    function aim(){target=(hover||focus||drag||held)?0:38;kick()}
    function frame(ts){raf=0;
      var dt=last?Math.min(64,ts-last)/1000:0;last=ts;
      if(!drag){speed+=(target-speed)*Math.min(1,dt*5);if(target===0&&speed<.8)speed=0;x+=speed*dt}
      render();
      if(vis&&(drag||speed>0||target>0))raf=requestAnimationFrame(frame);
    }
    if(sb)sb.addEventListener('click',function(){held=!held;if(held)speed=0;sb.setAttribute('aria-pressed',held?'true':'false');aim()}); /* the pause is immediate (2.2.2) */
    meas();addEventListener('resize',meas);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(meas);
    t.addEventListener('mouseenter',function(){hover=true;aim()});t.addEventListener('mouseleave',function(){hover=false;aim()});
    t.addEventListener('focusin',function(e){var fv=true;try{fv=e.target.matches(':focus-visible')}catch(x){}
      if(!fv)return;focus=true;speed=0;aim();
      var a=e.target.closest('.tick-r a');if(!a)return;
      v.scrollLeft=0;var vr=v.getBoundingClientRect(),ar=a.getBoundingClientRect(),pad=12,d=0;
      if(ar.right>vr.right-pad)d=ar.right-vr.right+pad;else if(ar.left<vr.left+pad)d=ar.left-vr.left-pad;
      if(d){x+=rtl()?-d:d;render()}});
    t.addEventListener('focusout',function(){focus=false;aim()});
    v.addEventListener('pointerdown',function(e){if(e.button!==0)return;drag={sx:e.clientX,x0:x,id:e.pointerId};moved=false;clearTimeout(resume);aim()});
    v.addEventListener('pointermove',function(e){if(!drag||e.pointerId!==drag.id)return;if(e.pointerType==='mouse'&&!(e.buttons&1)){up();return}var dx=e.clientX-drag.sx;
      if(!moved&&Math.abs(dx)>5){moved=true;v.classList.add('drag');try{v.setPointerCapture(e.pointerId)}catch(x){}}
      if(moved){x=drag.x0+(rtl()?dx:-dx);render()}});
    function up(){if(!drag)return;drag=null;v.classList.remove('drag');resume=setTimeout(aim,700)}
    v.addEventListener('pointerup',up);v.addEventListener('pointercancel',up);v.addEventListener('lostpointercapture',up);
    v.addEventListener('click',function(e){if(moved){e.preventDefault();e.stopPropagation();moved=false}},true);
    v.addEventListener('dragstart',function(e){e.preventDefault()});
    if('IntersectionObserver' in window)new IntersectionObserver(function(es){vis=es[0].isIntersecting;if(vis)kick()}).observe(t);
    aim();
  });

  /* ── strips, galleries and the phone stage rows: free scrolling, a mouse drag with momentum, arrows to the next item,
        a counter; controls hide when there is nothing to scroll ── */
  function dragScroll(el){
    var id=null,sx=0,sl=0,moved=false,vx=0,lx=0,lt=0,raf=0;
    function stop(){if(raf){cancelAnimationFrame(raf);raf=0}}
    function end(glide){if(id===null)return;var was=id;id=null;try{if(el.hasPointerCapture&&el.hasPointerCapture(was))el.releasePointerCapture(was)}catch(x){}
      if(glide&&moved&&!reduce&&performance.now()-lt<80&&Math.abs(vx)>.05){
        var v=-vx*16,last=0;
        (function f(ts){var dt=last?Math.min(40,ts-last):16;last=ts;var before=el.scrollLeft;el.scrollLeft=before+v*dt/16;v*=Math.pow(.95,dt/16);
          raf=(Math.abs(v)>.3&&Math.abs(el.scrollLeft-before)>.01)?requestAnimationFrame(f):0})(performance.now());
      }
      setTimeout(function(){el.classList.remove('drag')},0)}
    el.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse'||e.button!==0)return;stop();id=e.pointerId;moved=false;sx=lx=e.clientX;lt=performance.now();vx=0;sl=el.scrollLeft});
    el.addEventListener('pointermove',function(e){if(id===null||e.pointerId!==id)return;
      if(!(e.buttons&1)){end(false);return}
      var dx=e.clientX-sx;
      if(!moved&&Math.abs(dx)>5){moved=true;el.classList.add('drag');try{el.setPointerCapture(id)}catch(x){}}
      if(moved){el.scrollLeft=sl-dx;var now=performance.now(),dt=now-lt;if(dt>0){vx=vx*.5+((e.clientX-lx)/dt)*.5;lx=e.clientX;lt=now}}});
    el.addEventListener('pointerup',function(e){if(e.pointerId===id)end(true)});
    el.addEventListener('pointercancel',function(){end(false)});
    el.addEventListener('lostpointercapture',function(){end(false)});
    addEventListener('pointerup',function(e){if(e.pointerId===id)end(true)});
    addEventListener('blur',function(){end(false);stop()});
    document.addEventListener('visibilitychange',function(){if(document.hidden){end(false);stop()}});
    el.addEventListener('wheel',stop,{passive:true});el.addEventListener('touchstart',stop,{passive:true});
    el.addEventListener('click',function(e){if(moved){e.preventDefault();e.stopPropagation();moved=false}},true);
    el.addEventListener('dragstart',function(e){e.preventDefault()});
    el._stopGlide=stop;
  }
  /* wheel over a horizontal scroller: decided per event (C-023). A vertical-leaning event always moves the page by its own
     delta, even when the browser has latched the gesture to the strip; a sideways event the strip cannot take (at an end)
     gives its vertical part to the page. A plain mouse wheel is left to the browser. */
  function wheelRoute(el){
    var mixed=false,last=0;
    el.addEventListener('wheel',function(e){
      if(e.ctrlKey||!e.cancelable)return;
      var now=e.timeStamp||performance.now();if(now-last>200)mixed=false;last=now;
      var dx=e.deltaX,dy=e.deltaY,k=e.deltaMode===1?40:e.deltaMode===2?innerHeight:1;if(dx!==0)mixed=true;
      if(Math.abs(dy)>Math.abs(dx)){if(!mixed)return;e.preventDefault();window.scrollBy(0,dy*k);return}
      var max=el.scrollWidth-el.clientWidth,pos=Math.abs(el.scrollLeft),fwd=rtl()?dx<0:dx>0;
      if(max<=1||(fwd&&pos>=max-1)||(!fwd&&pos<=1)){e.preventDefault();if(dy)window.scrollBy(0,dy*k)}
    },{passive:false});
  }
  $$('[data-scroller]').forEach(function(box){
    var sc=$('.strip,.gal,.arc5',box);if(!sc)return;
    var cnt=$('.cnt-n',box),of=$('.of',box),pv=$('.arw-p',box),nx=$('.arw-n',box),ctl=$('.strip-c',box);
    dragScroll(sc);wheelRoute(sc);
    function items(){return [].slice.call(sc.children).filter(function(c){return c.offsetParent!==null||getComputedStyle(c).display!=='none'})}
    function pad(){return parseFloat(getComputedStyle(sc).paddingInlineStart)||0}
    function starts(its){var sr=sc.getBoundingClientRect(),p=pad();return its.map(function(c){var r=c.getBoundingClientRect();return rtl()?(sr.right-p)-r.right:r.left-(sr.left+p)})}
    function atEnd(){var max=sc.scrollWidth-sc.clientWidth;return Math.abs(sc.scrollLeft)>=max-2}
    function upd(){var its=items(),total=its.filter(function(c){return !c.classList.contains('pc-all')}).length,i=0;
      if(atEnd())i=its.length-1;else{var s=starts(its),bd=1e9;s.forEach(function(d,k){if(Math.abs(d)<bd){bd=Math.abs(d);i=k}})}
      if(cnt)cnt.textContent=('0'+Math.min(i+1,total)).slice(-2);if(of)of.textContent='/ '+('0'+total).slice(-2);
      if(pv)pv.setAttribute('aria-disabled',Math.abs(sc.scrollLeft)<2?'true':'false');if(nx)nx.setAttribute('aria-disabled',atEnd()?'true':'false');
      if(ctl&&!box.matches('#work'))ctl.hidden=sc.scrollWidth<=sc.clientWidth+2}
    function go(d){if(sc._stopGlide)sc._stopGlide();var its=items(),s=starts(its),i,tgt=-1;
      if(d>0){for(i=0;i<s.length;i++)if(s[i]>2){tgt=i;break}}else{for(i=s.length-1;i>=0;i--)if(s[i]<-2){tgt=i;break}}
      if(tgt<0)return;sc.scrollBy({left:rtl()?-s[tgt]:s[tgt],behavior:reduce?'auto':'smooth'})}
    if(pv)pv.addEventListener('click',function(){if(pv.getAttribute('aria-disabled')!=='true')go(-1)});
    if(nx)nx.addEventListener('click',function(){if(nx.getAttribute('aria-disabled')!=='true')go(1)});
    /* a focused card comes fully into view (C-046) */
    sc.addEventListener('focusin',function(e){var c=e.target;while(c&&c.parentNode!==sc)c=c.parentNode;
      if(c&&c!==e.target.ownerDocument&&c.scrollIntoView)c.scrollIntoView({block:'nearest',inline:'nearest',behavior:reduce?'auto':'smooth'})});
    sc.addEventListener('scroll',function(){requestAnimationFrame(upd)},{passive:true});addEventListener('resize',upd);upd();
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(upd);
  });
  $$('.arc5').forEach(function(el){if(!el.closest('[data-scroller]'))wheelRoute(el)});

  /* ── campaign arc: tabs on the stair. Autoplay plays once per page view, one stage every 4.5 s, while the image is in
        view; it pauses under the pointer and with keyboard focus, never restarts on the way back (D-05 b, C-042), and
        runs on timeouts, not frames (C-101). Any choice of the visitor's ends it. ── */
  var ax=$('.arcx'),tabs=$$('.arc-s'),cur5=0,stair=$('.arc'),msw=$('.arc-ms'),bd=$('.arc-bd');
  var A={off:reduce||!('IntersectionObserver' in window),user:false,end:false,vis:false,hover:false,hold:false,t:0,left:4500,t0:0},DWELL=4500;
  function sel(i,focus,animate){
    cur5=Math.max(0,Math.min(tabs.length-1,i));
    tabs.forEach(function(tb,k){var on=(k===cur5);tb.setAttribute('aria-selected',on?'true':'false');tb.tabIndex=on?0:-1;
      tb.getAttribute('aria-controls').split(' ').forEach(function(id){var el=document.getElementById(id);el.hidden=!on;el.classList.remove('in');if(on&&animate){void el.offsetWidth;el.classList.add('in')}})});
    if(stair){stair.style.setProperty('--j5',cur5);stair.style.setProperty('--k5',cur5+1)}
    if(focus)tabs[cur5].focus();
  }
  function canRun(){return !A.off&&!A.user&&!A.end&&A.vis&&!A.hover&&!A.hold&&!document.hidden}
  function pauseA(){if(A.t){clearTimeout(A.t);A.t=0;A.left=Math.max(0,A.left-(performance.now()-A.t0))}}
  function stepA(){A.t=0;A.left=DWELL;sel(cur5+1,false,true);if(cur5>=tabs.length-1){A.end=true;return}updA()}
  function updA(){if(canRun()){if(!A.t){A.t0=performance.now();A.t=setTimeout(stepA,A.left)}}else pauseA()}
  function choose(i,focus){A.user=true;pauseA();sel(i,focus,true)}
  if(tabs.length){
    tabs.forEach(function(tb,k){tb.addEventListener('click',function(){choose(k,false)});
      tb.addEventListener('keydown',function(e){var d=0;if(e.key==='ArrowRight')d=rtl()?-1:1;else if(e.key==='ArrowLeft')d=rtl()?1:-1;
        else if(e.key==='Home'){e.preventDefault();choose(0,true);return}else if(e.key==='End'){e.preventDefault();choose(tabs.length-1,true);return}
        if(d){e.preventDefault();choose(cur5+d,true)}})});
    /* a swipe on the image: the axis is decided after 10 px, up to 45° from horizontal is a swipe (C-082) */
    if(msw){var sx=0,sy=0,tr=false,axis='';
      msw.addEventListener('pointerdown',function(e){if(e.pointerType==='mouse')return;sx=e.clientX;sy=e.clientY;tr=true;axis=''});
      msw.addEventListener('pointermove',function(e){if(!tr||axis)return;var dx=e.clientX-sx,dy=e.clientY-sy;if(Math.hypot(dx,dy)>10)axis=Math.abs(dx)>=Math.abs(dy)?'x':'y'});
      msw.addEventListener('pointerup',function(e){if(!tr)return;tr=false;var dx=e.clientX-sx,dy=e.clientY-sy;
        if((axis||(Math.abs(dx)>=Math.abs(dy)?'x':'y'))==='x'&&Math.abs(dx)>40){var fwd=rtl()?dx>0:dx<0;choose(cur5+(fwd?1:-1),false)}});
      msw.addEventListener('pointercancel',function(){tr=false});
    }
    sel(0,false,false);
    if(ax){
      ax.addEventListener('focusin',function(e){var fv=true;try{fv=e.target.matches(':focus-visible')}catch(x){}if(fv){A.hold=true;updA()}});
      ax.addEventListener('focusout',function(){A.hold=false;updA()});
      ax.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse'){A.hover=true;updA()}});
      ax.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse'){A.hover=false;updA()}});
      document.addEventListener('visibilitychange',updA);
    }
    if(ax&&'IntersectionObserver' in window){
      new IntersectionObserver(function(es){es.forEach(function(e){A.vis=e.intersectionRatio>=.6});updA()},{threshold:[0,.6,1]}).observe(msw||ax);
      var io3=new IntersectionObserver(function(es){if(es.some(function(e){return e.isIntersecting})){$$('.arc-m img').forEach(function(im){im.loading='eager'});io3.disconnect()}},{rootMargin:'900px 0px'});io3.observe(ax)}
    /* two columns: the image takes the screen's height (whole, 4:5) up to 46% of the width; the text column fits beside it.
       Stacked (phones, portrait tablets): one rule, width = min(column, (screen − header − title block − caption) × 0.8) (C-037) */
    var fitMQ=window.matchMedia?matchMedia('(min-width:701px) and (orientation:landscape),(min-width:1101px)'):{matches:true},ft=null;
    var phMQ=matchMedia('(max-width:700px)');
    function fitArc(){if(!ax||!bd||!msw)return;ax.classList.remove('tight','tighter','tightest');ax.style.removeProperty('--rs');ax.style.removeProperty('--mw');ax.style.removeProperty('--mws');
      if(!fitMQ.matches){var hh=$('.arc-hd',ax),cap=$('.arc-cap',ax),k;
        for(k=0;k<2;k++){var avail=innerHeight-hd.offsetHeight-hh.getBoundingClientRect().height-(cap?cap.getBoundingClientRect().height:0)-48;
          ax.style.setProperty('--mws',Math.max(240,Math.min(bd.clientWidth,avail*.8)).toFixed(1)+'px')}
        /* S3-AD3 (phones): the design takes the height the heading, the stage and the index leave; CSS does the rest in svh */
        if(phMQ.matches){var t0=hh.getBoundingClientRect().top,psb=$('.arc-ps',ax).getBoundingClientRect().bottom,ix=$('.arc',ax);
          ax.style.setProperty('--arc-top',Math.ceil(psb-t0+24)+'px');if(ix)ax.style.setProperty('--arc-idx',Math.ceil(ix.getBoundingClientRect().height)+'px')}
        return}
      var sec=ax.closest('section'),cs=getComputedStyle(sec),pad=parseFloat(cs.paddingTop)+parseFloat(cs.paddingBottom);
      function size(){var capw=bd.clientWidth*.46,k,lab,mw;
        for(k=0;k<2;k++){lab=bd.getBoundingClientRect().bottom-msw.getBoundingClientRect().bottom;
          mw=Math.max(240,Math.min(capw,(innerHeight-pad-lab)*.8));ax.style.setProperty('--mw',mw.toFixed(1)+'px')}
        return ax.getBoundingClientRect().height+pad-innerHeight}
      ax.style.setProperty('--rs','48px');var o=size();
      if(o>.5){ax.style.setProperty('--rs','24px');o=size()}
      if(o>.5){ax.classList.add('tight');o=size()}
      if(o>.5){ax.classList.add('tighter');o=size()}
      if(o>.5){ax.classList.add('tightest');ax.style.setProperty('--rs','16px');size()}}  /* S3-AD1 */
    function fitLater(){clearTimeout(ft);ft=setTimeout(fitArc,120)}
    fitArc();addEventListener('resize',fitLater);
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitArc);
  }

  /* ── closing: the last word rolls through the stages and lands on the approved line; it rests while the tab is hidden ── */
  $$('.roll').forEach(function(rl){
    var ws=[].slice.call(rl.children),n=ws.length,i=0,timer=null,vis=false;
    function show(k){var a=ws[i],b=ws[k];if(a===b)return;a.classList.remove('on');a.classList.add('out');b.classList.remove('out','notr');b.classList.add('on');
      setTimeout(function(){a.classList.add('notr');a.classList.remove('out');void a.offsetWidth;a.classList.remove('notr')},760);i=k}
    function step(){clearTimeout(timer);if(!vis||!rl.offsetParent||document.hidden)return;var k=(i+1)%n;show(k);if(k!==0)timer=setTimeout(step,1500)}  /* S4-AN1 (approved 8 Dec): once per view, then it rests on the approved line */
    function reset(){ws.forEach(function(w,k){w.classList.add('notr');w.classList.remove('out');w.classList.toggle('on',k===0);void w.offsetWidth;w.classList.remove('notr')});i=0}
    if(reduce||!('IntersectionObserver' in window))return;
    new IntersectionObserver(function(es){vis=es[0].isIntersecting;clearTimeout(timer);if(vis){timer=setTimeout(step,900)}else reset()},{threshold:.5}).observe(rl);
    document.addEventListener('visibilitychange',function(){clearTimeout(timer);if(!document.hidden&&vis&&i!==0)timer=setTimeout(step,900)});
  });

  /* ── the signature fills the width, edge to edge ── */
  var sig=$('.sig');
  function fit(){if(!sig||!sig.offsetParent)return;sig.classList.add('sd-m');sig.style.fontSize='';var w=sig.parentNode.clientWidth,s=sig.scrollWidth;if(s>0&&w>0){var fs=parseFloat(getComputedStyle(sig).fontSize);sig.style.fontSize=Math.min(fs*w/s*.995,260)+'px'}sig.classList.remove('sd-m');if(sdRange)sdRange()}
  /* S4-OD2: fit() measures at the final width (sd-m stops the widening while it measures), then resets the widening's range */
  var sdRange=null;
  fit();addEventListener('resize',fit);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);
  /* ── the closing keeps each line on one line ── */
  var cd=$('.close .disp');
  function fitClose(){if(!cd)return;cd.style.fontSize='';var w=cd.clientWidth,m=0;
    $$('.ln',cd).forEach(function(l){if(l.offsetParent)m=Math.max(m,l.scrollWidth)});
    if(w>0&&m>w){var fs=parseFloat(getComputedStyle(cd).fontSize);cd.style.fontSize=(fs*w/m*.99).toFixed(1)+'px'}}
  fitClose();addEventListener('resize',fitClose);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitClose);

  /* ── services: a service link lands on its card (ids, C-024) and the card is marked once it is there ── */
  function mark(el){if(el&&el.classList&&el.classList.contains('svd')){el.classList.add('hl');setTimeout(function(){el.classList.remove('hl')},2600)}}
  var ht=hashTarget();if(ht)setTimeout(function(){mark(ht)},300);

  /* ── method: all open on wide screens, one at a time on phones ── */
  var det=$$('.mt details'),wide=window.matchMedia?matchMedia('(min-width:901px)'):{matches:true};
  function syncDet(){det.forEach(function(d,k){d.open=wide.matches||k===0;d.firstElementChild.tabIndex=wide.matches?-1:0})}
  det.forEach(function(d){d.firstElementChild.addEventListener('click',function(e){if(wide.matches)e.preventDefault()})});
  if(det.length){syncDet();if(wide.addEventListener)wide.addEventListener('change',syncDet)}

  /* ── the design viewer (C-033, §V): every design in a stage row, a grid or the result pair opens full screen on Ink.
        Swipe or the arrow keys move within the group; Back, Esc and Close shut it; focus returns to the design. ── */
  var T=AR?{name:'عارض التصاميم',close:'إغلاق',prev:'التصميم السابق',next:'التصميم التالي',open:'عرض التصميم بملء الشاشة',n:'التصميم {n} من {t}'}
          :{name:'Design viewer',close:'Close',prev:'Previous design',next:'Next design',open:'View the design full screen',n:'Design {n} of {t}'};
  var groups=$$('.arc5,.grid-d,.res-p').map(function(g){
    return $$('img',g).map(function(im){var node=im.parentNode.tagName==='PICTURE'?im.parentNode:im;
      var b=document.createElement('button');b.type='button';b.className='zoom';node.parentNode.insertBefore(b,node);b.appendChild(node);
      var s=document.createElement('span');s.className='sr';s.textContent=' '+T.open;b.appendChild(s);return b});
  }).filter(function(g){return g.length});
  if(groups.length&&window.HTMLDialogElement){
    var dlg=document.createElement('dialog');dlg.className='vw md';dlg.setAttribute('aria-label',T.name);
    var pg=rtl()?['→','←']:['←','→'];
    dlg.innerHTML='<div class="vw-bar"><p class="vw-n" aria-live="polite"></p><button class="vw-x" type="button"></button></div><div class="vw-st"></div>'+
      '<div class="vw-nav"><button class="arw vw-p" type="button"><span aria-hidden="true">'+pg[0]+'</span></button><button class="arw vw-nx" type="button"><span aria-hidden="true">'+pg[1]+'</span></button></div>';
    document.body.appendChild(dlg);
    var vn=$('.vw-n',dlg),vx=$('.vw-x',dlg),st=$('.vw-st',dlg),vp=$('.vw-p',dlg),vnx=$('.vw-nx',dlg),G=null,gi=0,opener=null,pushed=false,popping=false;
    vx.textContent=T.close;vp.setAttribute('aria-label',T.prev);vnx.setAttribute('aria-label',T.next);
    function show(i){gi=(i+G.length)%G.length;var src=G[gi].querySelector('picture,img').cloneNode(true);
      (src.tagName==='PICTURE'?[].slice.call(src.querySelectorAll('source,img')):[src]).forEach(function(n){n.setAttribute('sizes','100vw');n.removeAttribute('loading');n.removeAttribute('fetchpriority')});
      st.innerHTML='';st.appendChild(src);vn.textContent=T.n.replace('{n}',gi+1).replace('{t}',G.length);
      vp.hidden=vnx.hidden=G.length<2}
    /* S7-AN1 (approved 8 Dec): the design travels from its place to the viewer and back, as one whole block */
    var VT=!reduce&&!!document.startViewTransition;
    function thumb(){var b=G&&G[gi];return b?b.querySelector('img'):null}
    function vt(fn,a,bf){if(!VT||!a||!a.getBoundingClientRect().width){fn();return}
      root.classList.add('vw-vt');a.style.viewTransitionName='vw';
      var t=document.startViewTransition(function(){a.style.viewTransitionName='';fn();var n=bf();if(n)n.style.viewTransitionName='vw'});
      t.finished.then(function(){root.classList.remove('vw-vt');var n=bf();if(n)n.style.viewTransitionName=''},function(){root.classList.remove('vw-vt')})}
    function open(g,i,b){G=g;opener=b;show(i);
      vt(function(){dlg.showModal();document.body.classList.add('vw-open')},b.querySelector('img'),function(){return st.querySelector('img')});
      vx.focus();try{history.pushState({vw:1},'');pushed=true}catch(x){}}
    var closing=false;
    function shut(){if(closing||!dlg.open)return;var big=st.querySelector('img'),sm=thumb();
      if(!VT||!big||!sm){dlg.close();return}closing=true;
      vt(function(){dlg.close()},big,function(){return sm});setTimeout(function(){closing=false},0)}
    dlg.addEventListener('close',function(){document.body.classList.remove('vw-open');st.innerHTML='';
      if(pushed&&!popping){pushed=false;try{history.back()}catch(x){}}pushed=false;if(opener)opener.focus()});
    addEventListener('popstate',function(){if(dlg.open){popping=true;pushed=false;dlg.close();popping=false}});
    vx.addEventListener('click',shut);
    dlg.addEventListener('cancel',function(e){if(VT){e.preventDefault();shut()}});
    vp.addEventListener('click',function(){show(gi-1)});vnx.addEventListener('click',function(){show(gi+1)});
    dlg.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){e.preventDefault();show(gi+(rtl()?-1:1))}else if(e.key==='ArrowLeft'){e.preventDefault();show(gi+(rtl()?1:-1))}});
    var t0=null;
    st.addEventListener('touchstart',function(e){t0=e.touches.length===1&&!(window.visualViewport&&visualViewport.scale>1.01)?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null},{passive:true});
    st.addEventListener('touchend',function(e){if(!t0||e.changedTouches.length!==1)return;var dx=e.changedTouches[0].clientX-t0.x,dy=e.changedTouches[0].clientY-t0.y;t0=null;
      if(Math.abs(dx)>40&&Math.abs(dx)>=Math.abs(dy)){var fwd=rtl()?dx>0:dx<0;show(gi+(fwd?1:-1))}},{passive:true});
    groups.forEach(function(g){g.forEach(function(b,i){b.addEventListener('click',function(){open(g,i,b)})})});
  }

  /* G-OD1 (the cover carries you into its page) lives in head.js, the inline head script: it must listen before the first frame (v0.16.1) */

  /* ── S4-OD2 (approved 8 Dec 2026): the signature is engineered to the edge. It enters at the end card's width (wdth 75) and widens
        with the scroll to the width it is set in (100), at its fitted size, so nothing around it moves; it reaches the edge
        when the line is in full view (its foot at 70 % of the screen, never past the end of the page); linear, the scroll is the easing. Shown from 600 px
        wide, where the signature exists. No support or reduced motion: the line as it is ── */
  if(sig&&!reduce&&window.CSS&&CSS.supports&&CSS.supports('animation-timeline: scroll()')){
    sdRange=function(){
      if(!sig.offsetParent)return;
      var r=sig.getBoundingClientRect(),top=r.top+scrollY,bot=r.bottom+scrollY,ih=innerHeight,max=root.scrollHeight-ih;
      var s0=Math.max(0,top-ih),e0=Math.min(bot-ih*.7,max-2);
      if(max<40||e0<=s0+24){sig.classList.remove('sd-on');return}
      sig.style.setProperty('--s',s0.toFixed(0)+'px');sig.style.setProperty('--e',e0.toFixed(0)+'px');sig.classList.add('sd-on');
    };
    sdRange();addEventListener('load',sdRange);
  }

  paint();
  window.agReady=true; /* G-HD1: head.js checks this at load */
})();
