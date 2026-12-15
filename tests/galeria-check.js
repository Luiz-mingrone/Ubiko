/* Teste da galeria de fotos no mar (trecho depois do Marujá).
   Desenho: docs/superpowers/specs/2026-12-15-galeria-mar-design.md. Resultado em window.__galeria = {pass, fails}. */
(async function(){
  const fails=[], wait=ms=>new Promise(r=>setTimeout(r,ms));
  const done=()=>{ window.__galeria={pass:fails.length===0,fails}; };
  const $=s=>document.querySelector(s);
  const map=$('#map'), boatLayer=$('#boatLayer'), route=$('#route');

  /* ---- mapa ---- */
  if(typeof GAL_Y==='undefined'||typeof MAP_H==='undefined'){ fails.push('MAP_H/GAL_Y not defined'); return done(); }
  if(map.viewBox.baseVal.height!==6600) fails.push('map height '+map.viewBox.baseVal.height);
  if(boatLayer.viewBox.baseVal.height!==6600) fails.push('boatLayer height '+boatLayer.viewBox.baseVal.height);
  ['.seafill','#vigRect'].forEach(s=>{ if(+$(s).getAttribute('height')<6600) fails.push(s+' short'); });
  const L=route.getTotalLength(), end=route.getPointAtLength(L);
  if(!(end.y>=6580)) fails.push('route ends at '+Math.round(end.y));
  /* x da rota numa altura y (a rota sempre desce) */
  const routeXAt=y=>{ let lo=0,hi=L; for(let i=0;i<30;i++){ const m=(lo+hi)/2; if(route.getPointAtLength(m).y<y) lo=m; else hi=m; } return route.getPointAtLength(lo).x; };
  /* na altura de cada polaroide a rota está do lado oposto: i par (polaroide à esquerda) → rota à direita */
  GAL_Y.forEach((y,i)=>{ const x=routeXAt(y); if(i%2?x>360:x<640) fails.push('route at '+y+' x='+Math.round(x)); });
  const swellY=[...document.querySelectorAll('#swell path')].map(p=>p.getBBox().y);
  if(Math.max(...swellY)<6000) fails.push('swell stops at '+Math.round(Math.max(...swellY)));

  /* ---- polaroides ---- */
  const sc=$('#scr'), sea=$('#sea'), vh=sc.clientHeight, cs=el=>getComputedStyle(el);
  const go=y=>{ sc.scrollTop=y; up(); };
  const polas=[...document.querySelectorAll('.pola')];
  if(polas.length!==5){ fails.push('polaroids '+polas.length); return done(); }
  const scr=()=>sc.getBoundingClientRect();
  /* rola até o topo (sem transform) da polaroide ficar na fração f da altura da tela */
  const place=(p,f)=>{ go(0); const top=p.getBoundingClientRect().top; go(0); const base=sea.offsetTop+p.offsetTop; go(Math.max(0,base-vh*f)); };
  const tilt=p=>{ const m=new DOMMatrix(cs(p).transform==='none'?undefined:cs(p).transform); return Math.atan2(m.b,m.a)*180/Math.PI; };
  const scl=p=>{ const m=new DOMMatrix(cs(p).transform==='none'?undefined:cs(p).transform); return Math.hypot(m.a,m.b); };
  const hits=(a,b,pad=0)=>!(a.right+pad<b.left||a.left-pad>b.right||a.bottom+pad<b.top||a.top-pad>b.bottom);
  const fab=$('.fab'), mapR=()=>map.getBoundingClientRect(), vb=()=>map.viewBox.baseVal;
  const routePx=()=>{ const out=[], mr=mapR(), v=vb(), k=mr.width/v.width; for(let l=0;l<L;l+=5){ const p=route.getPointAtLength(l); if(p.y>4100&&p.y<6100) out.push([mr.left+(p.x-v.x)*k, mr.top+p.y*k]); } return out; };
  const sides=polas.map(p=>p.dataset.side);
  if(sides.join()!=='left,right,left,right,left') fails.push('sides '+sides.join());
  polas.forEach((p,i)=>{
    place(p,.95);
    if(+cs(p).opacity>.001) fails.push('pola '+i+' visible near bottom ('+(+cs(p).opacity).toFixed(2)+')');
    place(p,.35);
    const r=p.getBoundingClientRect(), s=scr();
    if(+cs(p).opacity<.99) fails.push('pola '+i+' not shown at rest ('+(+cs(p).opacity).toFixed(2)+')');
    if(Math.abs(scl(p)-1)>.005) fails.push('pola '+i+' not full size at rest ('+scl(p).toFixed(2)+')');
    const a=tilt(p); if(!(Math.abs(a)>=1&&Math.abs(a)<=6.01)) fails.push('pola '+i+' tilt '+a.toFixed(1));
    if(r.left<s.left+4||r.right>s.left+sc.clientWidth-4) fails.push('pola '+i+' off screen x '+Math.round(r.left)+'..'+Math.round(r.right));
    if(routePx().some(([x,y])=>x>r.left-12&&x<r.right+12&&y>r.top-12&&y<r.bottom+12)) fails.push('pola '+i+' crosses the route');
    if(fab && !fab.classList.contains('off') && cs(fab).visibility!=='hidden' && hits(r,fab.getBoundingClientRect())) fails.push('pola '+i+' under the WhatsApp button at rest');
  });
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
  /* card do Marujá fechado antes da primeira polaroide: barco na altura GAL_Y[0]-20 */
  { let lo=0,hi=sc.scrollHeight; const boatY=()=>{ const b=$('#boat').getBoundingClientRect(), mr=mapR(); return ((b.top+b.bottom)/2-mr.top)/(mr.width/vb().width); };
    for(let i=0;i<30;i++){ const m=(lo+hi)/2; go(m); if(boatY()<GAL_Y[0]-20) lo=m; else hi=m; }
    go(lo); if(document.querySelector('.card.show')) fails.push('Marujá card still open at the gallery'); }
  /* golfinhos desviam das polaroides visíveis */
  place(polas[1],.35);
  if(typeof window.__galAvoid!=='function') fails.push('__galAvoid missing');
  else { const list=window.__galAvoid(), r=polas[1].getBoundingClientRect(), mr=mapR(), v=vb(), k=mr.width/v.width;
    const cx=v.x+((r.left+r.right)/2-mr.left)/k, cy=((r.top+r.bottom)/2-mr.top)/k;
    if(!list.some(a=>'x0' in a && cx>a.x0&&cx<a.x1&&cy>a.y0&&cy<a.y1 && (a.y1-a.y0)<1e4)) fails.push('dolphins do not avoid polaroid 1'); }
  go(0);

  done();
})();
