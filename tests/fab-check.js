/* Teste do botão do WhatsApp: no Hero só o botão verde; na Rota só o botão fixo, com animação de troca.
   Desenho: docs/superpowers/specs/2026-12-05-whatsapp-hero-fab-design.md. Resultado em window.__fab = {pass, fails}. */
(async function(){
  const fails=[], wait=ms=>new Promise(r=>setTimeout(r,ms));
  const sc=document.getElementById('scr'), sea=document.getElementById('sea'), fab=document.getElementById('fab');
  const hb=document.querySelector('.hero .btn'), card=document.querySelector('.sea .card'), txt=fab.querySelector('.fab-txt');
  const edge=document.querySelector('svg.sea-edge');
  const vis=el=>getComputedStyle(el).visibility!=='hidden';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const go=y=>{ sc.scrollTop=y; up(); };
  const route=()=>(+card.dataset.y)*G.k-sc.clientHeight*(G.mobile?.34:.5)+sea.offsetTop+G.mapTop;
  /* rolagem em que a onda alcança o botão verde. O botão desce com o texto (mergulho do Hero), então o ponto
     é procurado de verdade: a distância onda–botão só diminui ao rolar, uma busca binária basta */
  const inHeroAt=y=>{ sc.scrollTop=y; up(); return fabInHero; };
  let lo=0, hi=sea.offsetTop; for(let i=0;i<30;i++){ const m=(lo+hi)/2; if(inHeroAt(m)) lo=m; else hi=m; }
  go(0); const T=lo, M=Math.min(90,sc.clientHeight*.2), past=T+M, before=Math.max(0,T-M);   /* a onda se mexe sozinha e muda o ponto da troca em até ~45px */
  /* espera a troca terminar (máquina lenta demora mais que os 500ms); se em 3s não terminou, segue e o teste acusa */
  const assenta=async()=>{ await wait(700); const t=performance.now(); while(performance.now()-t<3000 && (flight||running())) await wait(50); }
  const running=()=>fab.getAnimations({subtree:true}).concat(hb.getAnimations()).filter(a=>a.playState==='running' && !(a instanceof CSSTransition)).length;   /* o esmaecer de .off é CSS e não conta */
  const width=()=>fab.getBoundingClientRect().width;
  const restW=tag=>{ const w=width(); if(w<55||w>63) fails.push(tag+': fab width '+Math.round(w)); };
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
    restW(tag);
  };

  await assenta(); onlyGreen('top');
  /* passar da onda devagar: anima (parte de perto dela; de longe a troca é direta) */
  go(before); go(past); await wait(50);
  if(!reduced && !running()) fails.push('no animation on switch');
  if(!reduced && txt.style.fontSize!==getComputedStyle(hb).fontSize) fails.push('label font not copied ('+txt.style.fontSize+')');
  await assenta(); onlyFab('route');
  go(route()); await wait(300); onlyFab('card 1');
  go(before); await assenta(); onlyGreen('back to top');
  /* ida e volta rápidas: a última direção vence, terminando na Rota e no Hero */
  go(past); await wait(150); go(before); await wait(150); go(past); await assenta(); onlyFab('rapid toggle to route');
  go(before); await wait(150); go(past); await wait(150); go(before); await assenta(); onlyGreen('rapid toggle to hero');
  /* voltar no meio da animação: continua do tamanho em que estava (não pula para o fim) */
  if(!reduced){
    go(past); await wait(100);
    const w1=width(); go(before); const w2=width();
    if(Math.abs(w2-w1)>5) fails.push('reverse jumps ('+Math.round(w1)+' to '+Math.round(w2)+'px)');
    await assenta(); onlyGreen('after reverse');
  }
  /* inverter no mesmo instante em que a troca começa (animação ainda em zero): nada pode pular para o outro formato */
  if(!reduced){
    go(before); await assenta(); go(past); go(before);
    if(vis(fab)&&width()<80) fails.push('instant reverse to hero flashes the small button');
    await assenta(); onlyGreen('instant reverse to hero');
    go(past); await assenta(); go(before); go(past);
    if(width()>80) fails.push('instant reverse to route flashes the pill');
    await assenta(); onlyFab('instant reverse to route');
    go(before); await assenta();
  }
  /* volta ao Hero continuando a rolar para cima durante o voo: o botão verde sobe junto (ele desce com o texto),
     e o voo tem de pousar onde ele está agora, não onde estava no começo */
  if(!reduced){
    go(past); await wait(700);
    go(before); await wait(30); go(Math.max(0,before-160)); await wait(10);
    const a=fab.getAnimations()[0];
    if(!a) fails.push('no flight back to hero');
    else { a.pause(); a.currentTime=499.9; const fr=fab.getBoundingClientRect(), br=hb.getBoundingClientRect();
      if(Math.abs(fr.bottom-br.bottom)>3||Math.abs(fr.right-br.right)>3) fails.push('flight lands off the button ('+Math.round(fr.bottom-br.bottom)+'px)');
      a.play(); }
    await assenta(); onlyGreen('scroll up during flight');
  }
  /* o cálculo dos cards usa o lugar de descanso do botão fixo, não o lugar dele no meio da animação */
  if(typeof fabRest!=='function') fails.push('no fabRest()');
  else if(!reduced){
    go(past); await wait(700); const r0=fabRest();
    go(before); await wait(700); go(past); await wait(20);
    fab.getAnimations().forEach(a=>{ a.pause(); a.currentTime=150; });
    const r1=fabRest(); fab.getAnimations().forEach(a=>a.play());
    if(Math.abs(r1-r0)>1) fails.push('fabRest moves mid-animation ('+Math.round(r0)+' vs '+Math.round(r1)+')');
    await wait(700);
  }
  /* seção final e depois direto para o topo (tecla Home): troca sem voo, não sai de um canto vazio */
  go(sc.scrollHeight); await wait(700);
  if(vis(fab)) fails.push('fab visible in the final section');
  go(0); await wait(30);
  if(running()) fails.push('big jump to top animates');
  await assenta(); onlyGreen('final then top');
  go(route()); await wait(30);
  if(running()) fails.push('big jump to route animates');
  await assenta(); onlyFab('top then route');
  go(0); await wait(700);
  /* movimento reduzido: um some e o outro aparece com um esmaecer rápido */
  setFabMode(false,'fade'); await wait(40);
  if(!hb.getAnimations().length||!fab.getAnimations().length) fails.push('fade: not both buttons fading');
  if(!vis(hb)||!vis(fab)) fails.push('fade: both buttons should show while fading');
  await wait(400); onlyFab('after fade');
  setFabMode(true,'fade'); await wait(400); onlyGreen('fade back');
  /* foco do teclado passa de um botão para o outro (não volta para o começo da página) */
  hb.focus(); go(past); await wait(700);
  if(document.activeElement!==fab) fails.push('focus lost going to route ('+document.activeElement.tagName+')');
  fab.focus(); go(before); await wait(700);
  if(document.activeElement!==hb) fails.push('focus lost going to hero ('+document.activeElement.tagName+')');
  hb.blur(); go(0);
  window.__fab={pass:fails.length===0,fails};
})();
