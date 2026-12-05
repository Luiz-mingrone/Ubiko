/* Teste do botão do WhatsApp: no Hero só o botão verde; na Rota só o botão fixo, com animação de troca.
   Desenho: docs/superpowers/specs/2026-12-05-whatsapp-hero-fab-design.md. Resultado em window.__fab = {pass, fails}. */
(async function(){
  const fails=[], wait=ms=>new Promise(r=>setTimeout(r,ms));
  const sc=document.getElementById('scr'), sea=document.getElementById('sea'), fab=document.getElementById('fab');
  const hb=document.querySelector('.hero .btn'), card=document.querySelector('.sea .card');
  const vis=el=>getComputedStyle(el).visibility!=='hidden';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const go=y=>{ sc.scrollTop=y; up(); };
  const route=()=>(+card.dataset.y)*G.k-sc.clientHeight*(G.mobile?.34:.5)+sea.offsetTop+G.mapTop;
  const running=()=>fab.getAnimations({subtree:true}).filter(a=>a.playState==='running').length;
  const clean=tag=>{
    if(fab.style.width||fab.style.height||fab.style.transform) fails.push(tag+': inline styles left on fab ('+fab.getAttribute('style')+')');
    const w=fab.getBoundingClientRect().width; if(w<55||w>63) fails.push(tag+': fab width '+Math.round(w));
  };
  const onlyGreen=tag=>{
    if(!vis(hb)) fails.push(tag+': green button hidden');
    if(vis(fab)) fails.push(tag+': fab visible in hero');
    const r=fab.getBoundingClientRect(), at=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
    if(at&&fab.contains(at)) fails.push(tag+': fab clickable in hero');
  };
  const onlyFab=tag=>{
    if(vis(hb)) fails.push(tag+': green button still visible');
    if(!vis(fab)) fails.push(tag+': fab hidden in route');
    if(running()) fails.push(tag+': animation still running');
    clean(tag);
  };

  go(0); await wait(700); onlyGreen('top');
  go(route()); await wait(50);
  if(!reduced && !running()) fails.push('no animation on switch');
  await wait(700); onlyFab('route');
  go(0); await wait(700); onlyGreen('back to top');
  /* ida e volta rápidas: a última direção vence */
  go(route()); await wait(150); go(0); await wait(150); go(route()); await wait(800); onlyFab('rapid toggle');
  /* seção final e depois direto para o topo */
  go(sc.scrollHeight); await wait(700);
  if(vis(fab)) fails.push('fab visible in the final section');
  go(0); await wait(700); onlyGreen('final then top');
  /* foco do teclado passa de um botão para o outro (não volta para o começo da página) */
  hb.focus(); go(route()); await wait(700);
  if(document.activeElement!==fab) fails.push('focus lost going to route ('+document.activeElement.tagName+')');
  fab.focus(); go(0); await wait(700);
  if(document.activeElement!==hb) fails.push('focus lost going to hero ('+document.activeElement.tagName+')');
  hb.blur();
  window.__fab={pass:fails.length===0,fails};
})();
