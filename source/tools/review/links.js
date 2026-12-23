// Every visible internal link on the 24 pages, clicked for real. node tools/review/links.js [base url] [WxH]   (a served dist; default http://localhost:8013 1440x900)
const { chromium } = require('playwright');
const B=(process.argv[2]||'http://localhost:8013').replace(/\/$/,''), [w,h]=(process.argv[3]||'1440x900').split('x').map(Number), touch=w<900;
const slugs=['fifae-world-cup-riyadh-2024','saudi-esports-awards-2025','saudi-national-esports-team-2026','bright-future','prime-eleague-2026','saudi-eleague-pubg-mobile'];
const P=['/','/work/',...slugs.map(s=>`/work/${s}/`),'/services/','/about/','/brief/','/404.html']; const PAGES=[...P,...P.map(u=>'/en'+u)];
(async()=>{ const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'}); const rows=[];
 for(const u of PAGES){ const c=await b.newContext({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch,reducedMotion:'reduce'}); await c.route(/typekit\.net/,r=>r.abort()); await c.route(/^https:\/\/(?!127)/,r=>r.abort());
  const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error'&&!/typekit|ERR_FAILED|404/.test(m.text()))errs.push(m.text())});
  await p.goto(B+u,{waitUntil:'load'});
  const list=await p.evaluate(()=>{const seen={},o=[];document.querySelectorAll('a[href]').forEach((a,i)=>{a.dataset.t=i;const g=a.closest('.menu')?'menu':a.closest('.hd')?'header':a.closest('footer')?'footer':a.classList.contains('skip')?'skip':a.closest('[hidden]')?'hidden':'main';
     const h=a.getAttribute('href'); if(/^[a-z]+:/i.test(h))return; const k=g+h+(a.className||''); if(seen[k])return; seen[k]=1; o.push({i,g,h,t:a.textContent.trim().slice(0,40)})});return o});
  for(const l of list){ if(l.g==='hidden'||l.g==='skip')continue;
    await p.goto(B+u,{waitUntil:'load'});
    await p.evaluate(()=>document.querySelectorAll('a[href]').forEach((a,i)=>a.dataset.t=i));
    const loc=p.locator(`a[data-t="${l.i}"]`);
    if(l.g==='menu'){ if(w>900)continue; await p.click('#menu-btn') }
    if(!(await loc.isVisible())){rows.push({u,...l,r:'not shown at this size'});continue}
    try{ const same=new URL(l.h,B+u); await loc.scrollIntoViewIfNeeded(); await loc.click({timeout:4000}); await p.waitForTimeout(120); await p.waitForLoadState('load'); await p.waitForTimeout(150);
      const got=new URL(p.url()); const ok=got.pathname===same.pathname&&got.hash===same.hash;
      const st=await p.evaluate(()=>{const id=decodeURIComponent(location.hash.slice(1)),t=id&&document.getElementById(id),hd=document.querySelector('.hd').getBoundingClientRect().bottom;return{h1:(document.querySelector('h1')||{}).textContent,y:Math.round(scrollY),t:t?Math.round(t.getBoundingClientRect().top-hd):null,lang:document.documentElement.lang,menu:!document.querySelector('#menu').hidden}});
      rows.push({u,...l,r:ok?'ok':'WRONG '+p.url(),st}) }catch(e){rows.push({u,...l,r:'FAIL '+e.message.split('\n')[0]})}
  }
  if(errs.length)rows.push({u,r:'JS '+[...new Set(errs)].join(' | ')}); await c.close(); }
 await b.close();
 const by={};rows.forEach(r=>{const k=(r.g||'')+' '+(r.r||'').slice(0,60);by[k]=(by[k]||0)+1});console.log(w,rows.length,by);
 console.log('not ok:',rows.filter(r=>r.r!=='ok'&&r.r!=='not shown at this size').slice(0,20));
 console.log('hash landings:',[...new Set(rows.filter(r=>r.st&&r.st.t!==null).map(r=>`${r.u} ${r.h} gap ${r.st.t}`))].slice(0,40));
 console.log('not at top without a hash:',rows.filter(r=>r.st&&!/#/.test(r.h)&&r.st.y>4).map(r=>r.u+' '+r.h+' y'+r.st.y).slice(0,10));
})();
