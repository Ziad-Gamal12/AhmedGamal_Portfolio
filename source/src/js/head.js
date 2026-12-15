/* The one inline script, in the head (its hash is in the CSP, computed by the build). It runs before the first frame. */
(function(){
  var d=document,w=window;
  d.documentElement.classList.add('js');
  /* OP2 (approved 8 Dec 2026): apply the Adobe kit without blocking the first paint (a slow or blocked use.typekit.net held it) */
  var kit=d.getElementById('kit');if(kit)kit.rel='stylesheet';
  /* G-HD1 (approved 8 Dec 2026, v0.17.0): app.js is deferred, so it has run before load. If it never ran (blocked, failed, or a browser
     that cannot parse it), take the js class off at load, so nothing stays hidden waiting for it and the no-script page shows */
  w.addEventListener('load',function(){if(!w.agReady)d.documentElement.classList.remove('js')});

  /* ── G-OD1 (approved 8 Dec 2026): the cover you open carries you into its page. The clicked card's image (strip or work gallery) and
        the project cover share one view-transition name for this navigation only; Back returns the cover to its card when
        the card is on screen. Unsupported browsers and reduced motion keep the stair alone.
        v0.16.1: it lives here and not in app.js. pagereveal fires before the new page's first frame; app.js is deferred, and when the
        fonts or the link are slow it ran after that frame, so the new page never named its cover and the card faded in place
        (reported 8 Dec 2026, desktop Chrome with the real fonts). On a cover navigation only, the first frame also waits until the
        page is parsed up to the footer (rel=expect), so the card or the cover exists when it is looked for ── */
  if(!('onpageswap' in w)||!('onpagereveal' in w))return;
  if(w.matchMedia&&w.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var K='ag-vt-cover',YKEY='ag-y:'+location.pathname; /* YKEY: the scroll the page was left at (site.js, D-13 b) */
  function path(u){try{return new URL(u,location.href).pathname.replace(/index\.html$/,'')}catch(x){return ''}}
  function inView(el){var r=el.getBoundingClientRect();return r.width>0&&r.bottom>0&&r.top<w.innerHeight&&r.right>0&&r.left<w.innerWidth}
  function card(p){var a=d.querySelectorAll('.pc,.cv'),i,im;
    for(i=0;i<a.length;i++){if(path(a[i].href)!==p)continue;im=a[i].querySelector('img');if(im&&inView(im))return im}return null}
  function cover(){var i=d.querySelector('.pj-cover img');return i&&inView(i)?i:null}
  function name(el,vt){el.style.viewTransitionName='cover';var fr=el.closest('.media,.cv,.pj-cover');if(fr)fr.classList.add('vt-c');
    vt.finished.then(function(){el.style.viewTransitionName='';if(fr)fr.classList.remove('vt-c')},function(){})}
  function pending(){try{return JSON.parse(sessionStorage.getItem(K))}catch(x){return null}}
  function navType(){try{var n=performance.getEntriesByType('navigation')[0];return n?n.type:''}catch(x){return ''}}
  var here=path(location.href),s0=pending();
  if(s0&&s0.to===here){var l=d.createElement('link');l.rel='expect';l.setAttribute('href','#foot');l.setAttribute('blocking','render');d.head.appendChild(l)}
  w.addEventListener('pageswap',function(e){
    if(!e.viewTransition||!e.activation||!e.activation.entry)return;
    var to=path(e.activation.entry.url),at=path(location.href),
        el=card(to)||(/\/work\/[^/]+\/$/.test(at)&&!/\/work\/[^/]+\/$/.test(to)?cover():null);
    if(!el)return;name(el,e.viewTransition);
    try{sessionStorage.setItem(K,JSON.stringify({from:at,to:to}))}catch(x){}
  });
  w.addEventListener('pagereveal',function(e){
    var s=pending();try{sessionStorage.removeItem(K)}catch(x){}
    if(!e.viewTransition||!s||s.to!==path(location.href))return;
    /* Back without the page cache: put the page where the visitor left it before looking for the card (pageshow repeats it) */
    if(navType()==='back_forward'){var y=null;try{y=sessionStorage.getItem(YKEY)}catch(x){}if(y!==null)w.scrollTo(0,+y)}
    var el=cover()&&!card(s.from)?cover():card(s.from);
    if(el)name(el,e.viewTransition);
  });
})();
