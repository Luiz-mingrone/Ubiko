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

  done();
})();
