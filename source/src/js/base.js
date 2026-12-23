(function(){
  /* v0.13: one static page per language, so the language comes from <html lang> and never from storage (C-017) */
  var root=document.documentElement;
  window.$=function(s,c){return (c||document).querySelector(s)};
  window.$$=function(s,c){return [].slice.call((c||document).querySelectorAll(s))};
  window.agLang=function(){return root.lang==='en'?'en':'ar'};
  var AR=agLang()==='ar';

  /* ── phone menu (§M, C-012, C-025, C-035): focus moves in on open and stays in the panel; everything else is inert ── */
  var menu=$('#menu'),mb=$('#menu-btn'),hd=$('.hd');
  function menuOpen(){return !!(menu&&!menu.hidden)}
  window.agMenuOpen=menuOpen;
  function setInert(on){
    $$('body > *').forEach(function(el){
      if(el===hd||el===menu||el.tagName==='SCRIPT'||el.tagName==='DIALOG')return;
      if(on){if(!el.hasAttribute('inert')){el.setAttribute('inert','');el.setAttribute('data-mi','')}}
      else if(el.hasAttribute('data-mi')){el.removeAttribute('inert');el.removeAttribute('data-mi')}
    });
    if(hd)[].forEach.call(hd.children,function(el){
      if(el===mb)return;
      if(on){if(!el.hasAttribute('inert')){el.setAttribute('inert','');el.setAttribute('data-mi','')}}
      else if(el.hasAttribute('data-mi')){el.removeAttribute('inert');el.removeAttribute('data-mi')}
    });
  }
  function focusables(){return [mb].concat($$('a[href],button:not([disabled])',menu).filter(function(el){return el.offsetParent!==null}))}
  function openMenu(){menu.hidden=false;mb.setAttribute('aria-expanded','true');root.style.overflow='hidden';setInert(true);root.classList.add('mo');
    if(hd)hd.classList.remove('away');var f=$('ol a',menu);if(f)f.focus()}
  function closeMenu(back){if(!menuOpen())return;menu.hidden=true;mb.setAttribute('aria-expanded','false');root.style.overflow='';setInert(false);root.classList.remove('mo');if(back)mb.focus()}
  window.agCloseMenu=closeMenu;
  if(mb&&menu){
    mb.addEventListener('click',function(){if(menuOpen())closeMenu(true);else openMenu()});
    document.addEventListener('keydown',function(e){
      if(!menuOpen())return;
      if(e.key==='Escape'){e.preventDefault();closeMenu(true);return}
      if(e.key==='Tab'){var f=focusables(),i=f.indexOf(document.activeElement);
        if(e.shiftKey&&(i<=0)){e.preventDefault();f[f.length-1].focus()}
        else if(!e.shiftKey&&(i===f.length-1||i<0)){e.preventDefault();f[0].focus()}}
    });
    /* any link in the panel closes it first, including the current page's own link (C-025) */
    menu.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a');if(a)closeMenu(false)});
    if(window.matchMedia){var mq=matchMedia('(min-width:901px)');if(mq.addEventListener)mq.addEventListener('change',function(){closeMenu(false)})}
  }

  /* ── brief form ── */
  var form=$('#brief-form');
  if(form){
    var MAIL=(form.getAttribute('action')||'mailto:').replace(/^mailto:/,''),EP=form.getAttribute('data-endpoint');
    /* S10-HD1 (approved 8 Dec 2026, v0.17.0): EmailJS REST, no SDK, no third-party script (Q3, 6 Dec 2026) */
    var EJS=EP&&/emailjs\.com/.test(EP)?{s:form.getAttribute('data-service'),t:form.getAttribute('data-template'),k:form.getAttribute('data-key')}:null,hp=form.elements.namedItem('ag-hp');
    var out=$('#brief-out'),outH=$('#brief-out-h'),btext=$('#brief-text'),bmail=$('#brief-mail'),bstat=$('#brief-stat'),blong=$('#brief-long');
    var okP=$('#brief-ok'),okH=$('#brief-ok-h'),fail=$('#brief-fail'),send=$('#brief-send');
    var fmtBox=$('#fmt'),fmtIn=$('#f-format'),fmtV=$('#fmt-v'),names={};try{names=JSON.parse(fmtBox.getAttribute('data-names'))}catch(e){}
    var DRAFT='ag-brief-draft',EMAIL=/^[^\s@<>(),;:"]+@[^\s@<>(),;:".]+(\.[^\s@<>(),;:".]+)+$/,BASE={goal:'h-goal'},last={text:'',href:''};
    function showFmt(k){if(!fmtBox)return;if(k&&names[k]){fmtIn.value=k;fmtV.textContent=names[k][AR?0:1];fmtBox.hidden=false}else{fmtIn.value='';fmtBox.hidden=true}}
    /* N06: an address pasted from a chat or a document brings direction marks, mailto:, brackets or a last comma. A reply to it would bounce */
    function clean(v){return v.replace(/[\u200b-\u200f\u202a-\u202e\u2060\u2066-\u2069\ufeff]/g,'').trim().replace(/^mailto:/i,'').replace(/^<+|>+$/g,'').replace(/[.,;:\/]+$/,'')}
    var val=function(n){var el=form.elements.namedItem(n),v=el&&el.value?el.value.trim():'';return n==='email'?clean(v):v};
    var pick=function(n){return $$('input[name="'+n+'"]:checked',form).map(function(r){return r.parentNode.textContent.trim()}).join(AR?'، ':', ')};
    function saveDraft(){if(form.hidden)return;try{var d={name:val('name'),org:val('org'),email:val('email'),goal:val('goal'),format:fmtIn?fmtIn.value:''};
      var r=$('input[name=from]:checked',form);d.from=r?r.value:'';sessionStorage.setItem(DRAFT,JSON.stringify(d))}catch(e){}}
    /* N05: a send that ended with no answer may have arrived. Until the service answers, the next one is marked «sent again» in its subject */
    var TRY='ag-brief-try';
    function again(){try{return !!sessionStorage.getItem(TRY)}catch(e){return false}}
    function untry(){try{sessionStorage.removeItem(TRY)}catch(e){}}
    function clearDraft(){untry();try{sessionStorage.removeItem(DRAFT);sessionStorage.removeItem('ag-brief')}catch(e){}}
    /* a chosen format arrives with the link (#focused …) or from the services page; a half-written brief comes back (C-123) */
    var h=location.hash.slice(1),pre={},d=null;
    try{pre=JSON.parse(sessionStorage.getItem('ag-brief')||'{}')}catch(e){}
    try{d=JSON.parse(sessionStorage.getItem(DRAFT)||'null')}catch(e){}
    if(d){['name','org','email','goal'].forEach(function(n){if(d[n])form.elements.namedItem(n).value=d[n]});
      if(d.from){var rr=$('input[name=from][value="'+d.from+'"]',form);if(rr)rr.checked=true}}
    showFmt(names[h]?h:(pre.format||(d&&d.format)));
    if(fmtBox)$('#fmt-x').addEventListener('click',function(){showFmt('');try{sessionStorage.removeItem('ag-brief')}catch(e){}
      try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}saveDraft();form.elements.namedItem('name').focus()});
    /* an error is described only while it shows, and clears as soon as the field is fixed (C-014, C-043) */
    function flag(n,bad){var e=$('#e-'+n);if(e)e.hidden=!bad;
      $$('[name="'+n+'"]',form).forEach(function(el){
        /* the radio group carries its message on the fieldset only, so it is read once */
        if(bad){el.setAttribute('aria-invalid','true');if(n!=='from')el.setAttribute('aria-describedby',(BASE[n]?BASE[n]+' ':'')+'e-'+n)}
        else{el.removeAttribute('aria-invalid');if(BASE[n])el.setAttribute('aria-describedby',BASE[n]);else el.removeAttribute('aria-describedby')}});
      if(n==='from'){var fs=e&&e.closest('fieldset');if(fs){if(bad)fs.setAttribute('aria-describedby','e-from');else fs.removeAttribute('aria-describedby')}}
      return bad}
    function bad(n){return n==='from'?!pick('from'):n==='email'?!EMAIL.test(val('email')):!val(n)}
    function recheck(e){var n=e.target.name,er=n&&$('#e-'+n);if(er&&!er.hidden&&!bad(n))flag(n,false);saveDraft()}
    form.addEventListener('input',recheck);form.addEventListener('change',recheck);
    function compose(){
      var rows=[[AR?'الاسم':'Name',val('name')],[AR?'الجهة والمنصب':'Organization and role',val('org')],[AR?'أكتب من':'Writing from',pick('from')],
        [AR?'البريد الإلكتروني':'Email',val('email')],[AR?'صيغة التعاون':'Engagement format',fmtIn&&names[fmtIn.value]?names[fmtIn.value][AR?0:1]:''],
        [AR?'هدف الحملة وجمهورها والمواعيد الأساسية':'The goals, the audience and the key dates',val('goal')]];
      last.text=rows.filter(function(r){return r[1]}).map(function(r){return r[0]+': '+r[1]}).join('\n');
      last.href='mailto:'+MAIL+'?subject='+encodeURIComponent((AR?'موجز مشروع: ':'Project brief: ')+val('org'))+'&body='+encodeURIComponent(last.text);
      return {from:($('input[name=from]:checked',form)||{}).value||'',name:val('name'),org:val('org'),email:val('email'),goal:val('goal'),format:fmtIn?fmtIn.value:'',lang:agLang()};
    }
    function copy(stat){var ok=AR?'نُسخ الموجز.':'Brief copied.',no=AR?'تعذّر النسخ. حدّد النص وانسخه يدويًا.':'Copy failed. Select the text and copy it manually.';
      try{navigator.clipboard.writeText(last.text).then(function(){stat.textContent=ok},function(){stat.textContent=no})}catch(e){stat.textContent=no}}
    /* production (C-072): a real request with four states, used once the form carries data-endpoint.
       S10-HD1/HD4 (approved 8 Dec 2026): the failure says why. again = try again (network, 429, 5xx); late = no answer in 30 s, so it may have arrived (N05); off = no connection;
       stop = retrying cannot help (EmailJS refused it: quota, a disconnected Gmail, a wrong ID), so email leads */
    /* N01: these are the names the EmailJS template prints (template_uk0tnuc, CHANGES_v0.22.1). A name changed on one side only arrives
       empty: that is how briefs came with no name and no email. tools/review/form.js holds the same list */
    function params(data){return {subject:(again()?(AR?'إعادة إرسال: ':'Sent again: '):'')+(AR?'موجز مشروع: ':'Project brief: ')+data.org,name:data.name,email:data.email,reply_to:data.email,org:data.org,
      from:pick('from'),format:fmtIn&&names[fmtIn.value]?names[fmtIn.value][AR?0:1]:(AR?'لم تُحدَّد':'Not chosen'),goal:data.goal,lang:AR?'العربية':'الإنجليزية',page:location.href}}
    /* N08: the page title and the thank-you are both whole when the screen holds them; otherwise the thank-you leads */
    function thanks(){var t=$('h1',okP.closest('section')),pad=parseFloat(getComputedStyle(root).scrollPaddingTop)||0;
      (okP.getBoundingClientRect().bottom-t.getBoundingClientRect().top<innerHeight-pad?t:okP).scrollIntoView({block:'start'})}
    /* N09: a brief of any length goes from the form. EmailJS takes 50 KB a request, about 23,000 Arabic letters: past it the text goes in
       numbered parts. Over 5 parts, about 40 pages, is not a brief, and each part spends one of the month's requests */
    function pack(p){
      function size(s){return window.TextEncoder?new TextEncoder().encode(s).length:s.length*2}
      function part(text,subject){var q={};for(var k in p)q[k]=p[k];q.goal=text;q.subject=subject;
        return JSON.stringify({service_id:EJS.s,template_id:EJS.t,user_id:EJS.k,template_params:q})}
      var one=part(p.goal,p.subject),MAX=48000;if(size(one)<=MAX)return [one];
      var room=MAX-size(part('',p.subject+' (0/0)')),left=p.goal,cut=[];
      if(room<4000)return null;
      while(left){var n=Math.min(left.length,room);while(size(JSON.stringify(left.slice(0,n)))>room)n=Math.floor(n*.9);
        if(n<left.length){var sp=Math.max(left.lastIndexOf('\n',n),left.lastIndexOf(' ',n));if(sp>n*.8)n=sp+1;
          else if(/[\ud800-\udbff]/.test(left.charAt(n-1)))n--}
        cut.push(left.slice(0,n));left=left.slice(n);if(cut.length>5)return null}
      return cut.map(function(t,i){return part(t,p.subject+' ('+(i+1)+'/'+cut.length+')')});
    }
    var fails=0;
    function post(data){
      var lab=send.innerHTML,ctl=window.AbortController?new AbortController():null,to=null,late=false;
      function done(ok,why){clearTimeout(to);send.disabled=false;send.removeAttribute('aria-busy');send.innerHTML=lab;
        if(ok){$$('[data-email]',okP).forEach(function(el){el.textContent=data.email});form.hidden=true;okP.hidden=false;fails=0;form.reset();showFmt('');clearDraft(); /* N03: Back never brings a sent brief */
          thanks();okH.focus({preventScroll:true})}
        else{why=why||'again';if((why==='again'||why==='late')&&++fails>1)why='stop'; /* N12: the second failure in a row leads with email */
          $('#brief-fmail').href=last.href;$$('[data-f]',fail).forEach(function(p){p.hidden=p.getAttribute('data-f')!==why});
          var rt=$('#brief-retry'),fm=$('#brief-fmail');rt.hidden=why==='stop';fm.className=why==='stop'?'btn':'lnk';
          var fl=$('#brief-flong');if(fl)fl.hidden=last.href.length<=2000;
          fail.hidden=false;fail.scrollIntoView({block:'nearest'});(why==='stop'?fm:rt).focus({preventScroll:true})}}
      /* the hidden field stops bots (S10-HD3). A password tool can fill it too, so it never says «received» (N02): the reader gets
         the failure with the email button, and a second press sends */
      if(hp&&hp.value){hp.value='';done(false,'stop');return}
      var bodies=EJS?pack(params(data)):[JSON.stringify(data)];
      if(!bodies){done(false,'stop');return}
      if(navigator.onLine===false){done(false,'off');return}
      try{sessionStorage.setItem(TRY,'1')}catch(e){}
      send.disabled=true;send.setAttribute('aria-busy','true');send.textContent=AR?'جارٍ الإرسال…':'Sending…';fail.hidden=true;
      ship(0);
      function ship(i){var body=bodies[i];
      late=false;to=setTimeout(function(){late=true;if(ctl)ctl.abort()},30000);
      fetch(EP,{method:'POST',headers:{'Content-Type':'application/json'},body:body,keepalive:true,signal:ctl?ctl.signal:undefined})
        .then(function(r){
          if(r.ok&&i<bodies.length-1){clearTimeout(to);setTimeout(function(){ship(i+1)},1200);return} /* the service takes one request a second; a part that fails after another arrived leaves the next send marked */
          if(!i)untry();done(r.ok,r.status===429||r.status>=500?'again':'stop')},function(){done(false,late?'late':navigator.onLine===false?'off':'again')});
      }
    }
    /* every way to send passes the same checks, Try again too (N04) */
    function whole(){var first=null;['from','name','email','org','goal'].forEach(function(n){if(flag(n,bad(n))&&!first)first=n});
      if(first)form.querySelector('[name="'+first+'"]').focus();return !first}
    form.noValidate=true; /* N13: the script brings its own messages; without it the browser checks the fields */
    form.addEventListener('submit',function(e){
      e.preventDefault();if(send&&send.disabled)return;if(!whole())return;
      var data=compose();
      if(EP){post(data);return}
      /* the prototype sends nothing: the brief is composed for email or copy, and the panel's heading takes focus (C-098) */
      btext.textContent=last.text;bmail.href=last.href;blong.hidden=last.href.length<=2000;bstat.textContent='';
      form.hidden=true;out.hidden=false;out.scrollIntoView({block:'start'});outH.focus({preventScroll:true});
    });
    $('#brief-edit').addEventListener('click',function(){out.hidden=true;form.hidden=false;form.elements.namedItem('name').focus()});
    $('#brief-copy').addEventListener('click',function(){copy(bstat)});
    if(fail){$('#brief-retry').addEventListener('click',function(){if(send.disabled||!whole())return;post(compose())});$('#brief-fcopy').addEventListener('click',function(){copy($('#brief-fstat'))})}
  }
  /* N07: the language link opens the same section, or the brief with the same format */
  $$('a.lang').forEach(function(a){a.addEventListener('click',function(){var h=location.hash.slice(1),f=$('#fmt'),t=null;
    if(!h)return;try{t=document.getElementById(decodeURIComponent(h))}catch(e){}
    if(t||(f&&!f.hidden))a.hash=h})});
  /* remember a chosen format for the brief page */
  $$('[data-brief]').forEach(function(a){a.addEventListener('click',function(){try{sessionStorage.setItem('ag-brief',a.getAttribute('data-brief'))}catch(e){}})});
})();
