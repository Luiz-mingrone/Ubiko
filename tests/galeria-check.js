/* Teste da galeria de fotos no mar (trecho depois do Marujá).
   Desenho: docs/superpowers/specs/2026-12-15-galeria-mar-design.md. Resultado em window.__galeria = {pass, fails}. */
(async function(){
  const fails=[], wait=ms=>new Promise(r=>setTimeout(r,ms));
  const done=()=>{ window.__galeria={pass:fails.length===0,fails}; };
  const $=s=>document.querySelector(s);
  const map=$('#map'), boatLayer=$('#boatLayer'), route=$('#route');

  /* ---- mapa ---- */
  if(typeof GAL_TOP==='undefined'||typeof MAP_H==='undefined'){ fails.push('MAP_H/GAL_TOP not defined'); return done(); }
  const FS=FAQ_S;   /* o mapa cresce com as perguntas frequentes, antes da galeria */
  if(map.viewBox.baseVal.height!==6000+FS) fails.push('map height '+map.viewBox.baseVal.height);
  if(boatLayer.viewBox.baseVal.height!==6000+FS) fails.push('boatLayer height '+boatLayer.viewBox.baseVal.height);
  ['.seafill','#vigRect'].forEach(s=>{ if(+$(s).getAttribute('height')<6000+FS) fails.push(s+' short'); });
  const L=route.getTotalLength(), end=route.getPointAtLength(L);
  if(!(end.y>=5980+FS)) fails.push('route ends at '+Math.round(end.y));
  /* x da rota numa altura y (a rota sempre desce) */
  const routeXAt=y=>{ let lo=0,hi=L; for(let i=0;i<30;i++){ const m=(lo+hi)/2; if(route.getPointAtLength(m).y<y) lo=m; else hi=m; } return route.getPointAtLength(lo).x; };
  /* a rota contorna o montinho pela direita */
  for(let y=4450+FS;y<=5250+FS;y+=50){ const x=routeXAt(y); if(x<640){ fails.push('route at '+y+' x='+Math.round(x)); break; } }
  /* ondas de 500 em 500: a última fica a no máximo 500 (mais a altura dela) do fim do mapa */
  const swellY=[...document.querySelectorAll('#swell path')].map(p=>p.getBBox().y);
  if(Math.max(...swellY)<5400+FS) fails.push('swell stops at '+Math.round(Math.max(...swellY)));

  /* ---- polaroides ---- */
  const sc=$('#scr'), sea=$('#sea'), vh=sc.clientHeight, cs=el=>getComputedStyle(el);
  const go=y=>{ sc.scrollTop=y; up(); };
  const polas=[...document.querySelectorAll('.pola')];
  if(polas.length!==4){ fails.push('polaroids '+polas.length); return done(); }
  const scr=()=>sc.getBoundingClientRect();
  /* rola até o topo (sem transform) da polaroide ficar na fração f da altura da tela */
  const place=(p,f)=>{ go(0); const base=sea.offsetTop+p.offsetTop; go(Math.max(0,base-vh*f)); };
  const tilt=p=>{ const m=new DOMMatrix(cs(p).transform==='none'?undefined:cs(p).transform); return Math.atan2(m.b,m.a)*180/Math.PI; };
  const scl=p=>{ const m=new DOMMatrix(cs(p).transform==='none'?undefined:cs(p).transform); return Math.hypot(m.a,m.b); };
  const hits=(a,b,pad=0)=>!(a.right+pad<b.left||a.left-pad>b.right||a.bottom+pad<b.top||a.top-pad>b.bottom);
  const fab=$('.fab'), mapR=()=>map.getBoundingClientRect(), vb=()=>map.viewBox.baseVal;
  const routePx=()=>{ const out=[], mr=mapR(), v=vb(), k=mr.width/v.width; for(let l=0;l<L;l+=5){ const p=route.getPointAtLength(l); if(p.y>4100+FS&&p.y<6100+FS) out.push([mr.left+(p.x-v.x)*k, mr.top+p.y*k]); } return out; };
  /* um montinho só: cada polaroide encosta (16px) em outra; tamanhos levemente diferentes (maior/menor entre 1,1 e 1,3) */
  { place(polas[2],.5); await wait(700); const R=polas.map(p=>p.getBoundingClientRect());
    R.forEach((r,i)=>{ if(!R.some((o,j)=>j!==i&&hits(r,o,16))) fails.push('pola '+i+' apart from the group'); });
    const W=polas.map(p=>p.offsetWidth), q=Math.max(...W)/Math.min(...W);
    if(!(q>=1.1&&q<=1.3)) fails.push('size ratio '+q.toFixed(2)+' ('+W.join()+')'); }
  /* pop: ao entrar na tela a polaroide aparece de uma vez, crescendo além do tamanho e assentando (não acompanha a rolagem devagar) */
  { const p=polas[0]; place(p,.95); await wait(50);
    /* rola aos poucos até ela entrar (no celular alto, só depois que o card do Marujá fecha) */
    let f=.95; while(f>.2 && !p.classList.contains('in')){ f-=.01; place(p,f); }
    if(f>.76) fails.push('popped below 75% of the screen ('+f.toFixed(2)+')');
    let big=0; const t0=performance.now();
    while(performance.now()-t0<600){ big=Math.max(big,scl(p)); await wait(16); }
    if(!(big>1.02)) fails.push('no pop overshoot (max scale '+big.toFixed(3)+')');
    await wait(250);
    if(+cs(p).opacity<.99||Math.abs(scl(p)-1)>.005) fails.push('not fully shown 850ms after entering (opacity '+(+cs(p).opacity).toFixed(2)+', scale '+scl(p).toFixed(2)+')'); }
  for(const [i,p] of polas.entries()){
    place(p,.95);
    if(+cs(p).opacity>.001) fails.push('pola '+i+' visible near bottom ('+(+cs(p).opacity).toFixed(2)+')');
    place(p,.35); await wait(700);
    const r=p.getBoundingClientRect(), s=scr();
    if(+cs(p).opacity<.99) fails.push('pola '+i+' not shown at rest ('+(+cs(p).opacity).toFixed(2)+')');
    if(Math.abs(scl(p)-1)>.005) fails.push('pola '+i+' not full size at rest ('+scl(p).toFixed(2)+')');
    const a=tilt(p); if(!(Math.abs(a)>=1&&Math.abs(a)<=6.01)) fails.push('pola '+i+' tilt '+a.toFixed(1));
    if(r.left<s.left+4||r.right>s.left+sc.clientWidth-4) fails.push('pola '+i+' off screen x '+Math.round(r.left)+'..'+Math.round(r.right));
    if(routePx().some(([x,y])=>x>r.left-12&&x<r.right+12&&y>r.top-12&&y<r.bottom+12)) fails.push('pola '+i+' crosses the route');
    if(fab && !fab.classList.contains('off') && cs(fab).visibility!=='hidden' && hits(r,fab.getBoundingClientRect())) fails.push('pola '+i+' under the WhatsApp button at rest');
  }
  /* legenda, alt e rótulo em PT e EN */
  const cap=p=>p.querySelector('.cap').textContent, alt=p=>p.querySelector('img.on').alt, lab=p=>p.getAttribute('aria-label');
  const p0=polas[0], ptCap=cap(p0);
  if(!ptCap||alt(p0)!==ptCap) fails.push('pt caption/alt "'+ptCap+'" / "'+alt(p0)+'"');
  if(!/^Ver fotos: Cananéia de perto/.test(lab(p0)||'')) fails.push('pt label "'+lab(p0)+'"');
  Idioma.set('en');
  if(cap(p0)===ptCap||alt(p0)!==cap(p0)) fails.push('en caption not applied "'+cap(p0)+'"');
  if(!/^See photos: Cananéia up close/.test(lab(p0)||'')) fails.push('en label "'+lab(p0)+'"');
  if($('.galeria').getAttribute('aria-label')!=='Cananéia up close') fails.push('en gallery label');
  Idioma.set('pt');
  if(cap(p0)!==ptCap) fails.push('back to pt failed');
  /* card do Marujá fechado antes da primeira polaroide: barco na altura GAL_TOP-20 */
  { let lo=0,hi=sc.scrollHeight; const boatY=()=>{ const b=$('#boat').getBoundingClientRect(), mr=mapR(); return ((b.top+b.bottom)/2-mr.top)/(mr.width/vb().width); };
    for(let i=0;i<30;i++){ const m=(lo+hi)/2; go(m); if(boatY()<GAL_TOP-20) lo=m; else hi=m; }
    go(lo); if(document.querySelector('.card.show')) fails.push('Marujá card still open at the gallery'); }
  /* card aberto e polaroide visível nunca dividem a tela: varre do Marujá até a primeira polaroide */
  { const mar=[...document.querySelectorAll('.card')].pop(), from=sea.offsetTop+mar.offsetTop-vh, to=sea.offsetTop+polas[0].offsetTop;
    for(let y=from;y<=to;y+=vh/40){ go(y); if(document.querySelector('.card.show')){ const v=polas.filter(p=>+cs(p).opacity>.001);
      if(v.length){ fails.push('card open with polaroid '+polas.indexOf(v[0])+' at '+(+cs(v[0]).opacity).toFixed(2)); break; } } } }
  /* golfinhos desviam das polaroides visíveis */
  place(polas[1],.35);
  if(typeof window.__galAvoid!=='function') fails.push('__galAvoid missing');
  else { const list=window.__galAvoid(), r=polas[1].getBoundingClientRect(), mr=mapR(), v=vb(), k=mr.width/v.width;
    const cx=v.x+((r.left+r.right)/2-mr.left)/k, cy=((r.top+r.bottom)/2-mr.top)/k;
    if(!list.some(a=>'x0' in a && cx>a.x0&&cx<a.x1&&cy>a.y0&&cy<a.y1 && (a.y1-a.y0)<1e4)) fails.push('dolphins do not avoid polaroid 1'); }
  go(0);

  /* ---- troca e visualizador (relógio real) ---- */
  const lbEl=$('#lb'), shownNow=()=>polas.map(p=>p.dataset.photo);
  place(polas[1],.35); await wait(300);
  const first=polas[1].dataset.photo; await wait(5600);
  if(polas[1].dataset.photo===first) fails.push('visible polaroid did not swap in 5.6s');
  if(new Set(shownNow()).size!==polas.length) fails.push('repeated photo '+shownNow().join());
  /* polaroide fora da tela não troca */
  { const ph=shownNow().join(); go(0); await wait(6000);
    if(shownNow().join()!==ph) fails.push('off-screen polaroid swapped'); }
  /* mouse por cima e foco: não troca */
  place(polas[1],.35); polas[1].dispatchEvent(new PointerEvent('pointerenter',{pointerType:'mouse'}));
  { const ph=polas[1].dataset.photo; await wait(6000); if(polas[1].dataset.photo!==ph) fails.push('hovered polaroid swapped'); }
  polas[1].dispatchEvent(new PointerEvent('pointerleave',{pointerType:'mouse'}));
  document.dispatchEvent(new KeyboardEvent('keydown',{key:'Tab'})); polas[1].focus({preventScroll:true});
  { const ph=polas[1].dataset.photo; await wait(6000); if(polas[1].dataset.photo!==ph) fails.push('focused polaroid swapped'); }
  /* clique abre o visualizador na foto da polaroide */
  { const ph=+polas[1].dataset.photo; polas[1].click(); await wait(100);
    if(!lbEl.classList.contains('open')) fails.push('viewer did not open');
    const count=lbEl.querySelector('figcaption span').textContent, title=lbEl.querySelector('figcaption b').textContent;
    if(count!==(ph+1)+' / 12') fails.push('count "'+count+'" want '+(ph+1)+' / 12');
    if(!title.startsWith('Cananéia de perto · ')) fails.push('title "'+title+'"');
    if(!lbEl.querySelector('img').src.endsWith(`foto-${String(ph+1).padStart(2,'0')}.svg`)) fails.push('viewer image '+lbEl.querySelector('img').src);
    /* seta até uma foto mostrada em outra polaroide: a de origem não muda; até uma livre: mostra ela */
    const others=polas.filter((_,i)=>i!==1).map(p=>+p.dataset.photo), next=$('.lb-next');
    let guard=0; while(!others.includes(+lbEl.querySelector('figcaption span').textContent.split(' / ')[0]-1) && guard++<12) next.click();
    if(polas[1].dataset.photo!==String(ph) && others.includes(+polas[1].dataset.photo)) fails.push('origin duplicated a photo shown elsewhere');
    if(new Set(shownNow()).size!==polas.length) fails.push('repeated photo after viewer '+shownNow().join());
    guard=0; while(others.includes(+lbEl.querySelector('figcaption span').textContent.split(' / ')[0]-1) && guard++<12) next.click();
    const want=+lbEl.querySelector('figcaption span').textContent.split(' / ')[0]-1;
    if(+polas[1].dataset.photo!==want) fails.push('origin does not follow the viewer ('+polas[1].dataset.photo+' vs '+want+')');
    document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'})); window.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'})); await wait(50);
    if(lbEl.classList.contains('open')) fails.push('viewer did not close');
    if(document.activeElement!==polas[1]) fails.push('focus did not return to the polaroid');
    polas[1].blur();
    const after=polas[1].dataset.photo; await wait(4500);
    if(polas[1].dataset.photo!==after) fails.push('polaroid swapped right after closing the viewer'); }
  /* toque no celular: o navegador manda mouseenter de compatibilidade e deixa o foco no botão; a polaroide continua trocando */
  { place(polas[1],.35); const p=polas[1];
    p.dispatchEvent(new PointerEvent('pointerdown',{pointerType:'touch',bubbles:true})); p.dispatchEvent(new PointerEvent('pointerenter',{pointerType:'touch'}));
    p.dispatchEvent(new MouseEvent('mouseenter')); p.focus({preventScroll:true}); p.click(); await wait(100);
    document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'})); window.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'})); await wait(50);
    const ph=p.dataset.photo; await wait(6000);
    if(p.dataset.photo===ph) fails.push('tapped polaroid froze (focus/hover after touch)'); p.blur(); }
  /* movimento reduzido: nenhuma troca */
  { Object.defineProperty(REDUCED,'matches',{get:()=>true,configurable:true});
    const snap=shownNow().join(); await wait(6000);
    if(shownNow().join()!==snap) fails.push('swapped with reduced motion');
    delete REDUCED.matches; }
  go(0);

  done();
})();
