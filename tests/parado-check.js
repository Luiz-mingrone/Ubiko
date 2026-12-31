/* Teste do topo parado (js/parado.js): espera, revezamento do título, respingo do botão, interrupção e limpeza.
   Resultado em window.__paradoTeste = {pass, fails}. */
(async function(){
  const fails=[], wait=ms=>new Promise(r=>setTimeout(r,ms)), sc=document.getElementById('scr'), h1=document.querySelector('.hero h1'), btn=document.querySelector('.hero .btn');
  const ate=async(f,ms)=>{ const t0=performance.now(); while(performance.now()-t0<ms){ if(f()) return performance.now()-t0; await wait(30); } return null; };
  const limpo=tag=>{ if(h1.innerHTML.trim()!=='Cananéia'||h1.classList.contains('solto')||h1.hasAttribute('aria-label')) fails.push(tag+': title not back to plain text');
    if(btn.style.transform||btn.style.transition) fails.push(tag+': button style left behind'); if(document.querySelector('.parado-arte')) fails.push(tag+': drawings left behind'); };
  if(HeroParado.ORDEM.join()!=='onda,vento,peixe') fails.push('order '+HeroParado.ORDEM);
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){ sc.scrollTop=0; await wait(HeroParado.ESPERA+800); if(heroParado.fazendo) fails.push('moves with reduced motion'); }
  else {
    const cor=getComputedStyle(h1).color, r0=btn.getBoundingClientRect(), vistos=[];
    /* três esperas de verdade: cada uma traz a animação seguinte; rolar interrompe e deixa tudo como era */
    for(let n=0;n<3;n++){
      sc.scrollTop=n%2?0:1; await wait(50); sc.scrollTop=0; await wait(350);
      const t=await ate(()=>heroParado.fazendo,HeroParado.ESPERA+1500);
      if(t===null){ fails.push('idle '+n+': nothing started'); continue; }
      if(t<HeroParado.ESPERA-900) fails.push('idle '+n+': started too early '+Math.round(t));
      vistos.push(heroParado.fazendo); await wait(600);
      const ls=[...h1.querySelectorAll('.l i')];
      if(ls.length!==8||h1.getAttribute('aria-label')!=='Cananéia') fails.push(vistos[n]+': letters missing');
      if(ls.some(e=>getComputedStyle(e).color!==cor)) fails.push(vistos[n]+': title changes colour');
      if(vistos[n]!=='peixe'&&!ls.some(e=>e.style.transform)) fails.push(vistos[n]+': letters do not move');
      if(vistos[n]==='peixe'&&!h1.querySelector('.peixe')) fails.push('fish missing');
      sc.scrollTop=3; await wait(500); limpo('interrupted '+vistos[n]); sc.scrollTop=0;
    }
    const i0=HeroParado.ORDEM.indexOf(vistos[0]); if(vistos.some((v,i)=>v!==HeroParado.ORDEM[(i0+i)%3])) fails.push('no rotation: '+vistos);
    /* respingo: gotas atrás e na frente, algumas passando sobre o botão, com o lado redondo na direção do movimento */
    await wait(400); const fim=heroParado.botao(); let sobre=0, errado=0, medidas=0, alto=0, saiu=null; const ant=new Map();
    const le=e=>{ const m=/translate\(([-\d.]+) ([-\d.]+)\) rotate\(([-\d.]+)\)/.exec(e.getAttribute('transform')||''); return m&&+e.getAttribute('opacity')>.2?m.slice(1).map(Number):null; };
    const h=btn.offsetHeight, w=btn.offsetWidth, z=s=>+getComputedStyle(document.querySelector('.parado-arte.'+s)).zIndex;
    if(!(z('tras')<+getComputedStyle(btn).zIndex&&+getComputedStyle(btn).zIndex<z('frente'))) fails.push('splash layers out of order');
    for(let i=0;i<115;i++){ await new Promise(requestAnimationFrame); await wait(15);
      const by=+(/translateY\(([-\d.]+)px/.exec(btn.style.transform)||[0,0])[1]; alto=Math.min(alto,by);
      if(saiu===null&&[...document.querySelectorAll('.parado-arte .gota')].some(e=>+e.getAttribute('opacity')>0)) saiu={by,alto};
      document.querySelectorAll('.parado-arte.frente .gota').forEach(e=>{ const p=le(e); if(p&&p[0]>0&&p[0]<w&&p[1]>h*.3&&p[1]<h) sobre++; });
      document.querySelectorAll('.parado-arte .gota').forEach(e=>{ const p=le(e), a=ant.get(e); ant.set(e,p); if(!p||!a) return; const dx=p[0]-a[0], dy=p[1]-a[1], d=Math.hypot(dx,dy); if(d<3) return;
        const g=p[2]*Math.PI/180; medidas++; if((-Math.sin(g)*dx+Math.cos(g)*dy)/d<.5) errado++; }); }
    /* as gotas só saem na batida: o botão já subiu, já caiu e encostou na água */
    if(!saiu||saiu.alto>-6||saiu.by<-1) fails.push('drops leave before the button hits the water '+JSON.stringify(saiu));
    if(!sobre) fails.push('no drop passes in front of the button'); if(!medidas||errado>medidas*.08) fails.push('drops point the wrong way '+errado+'/'+medidas);
    await Promise.race([fim,wait(2500)]); await wait(50); limpo('after splash');
    const r1=btn.getBoundingClientRect(); if(Math.abs(r1.top-r0.top)>1||Math.abs(r1.left-r0.left)>1) fails.push('button moved');
  }
  window.__paradoTeste={pass:fails.length===0,fails};
})();
