/* Teste da tela de abertura: abre a página num iframe (mesmo site, tamanho da janela) para ver a tela desde o começo.
   Desenho: docs/superpowers/specs/2026-12-19-tela-abertura-design.md. Resultado em window.__abertura = {pass, fails}. */
(async function(){
  const fails=[], wait=ms=>new Promise(r=>setTimeout(r,ms));
  const htmlText=await (await fetch('index.html?'+Date.now(),{cache:'no-store'})).text();
  if(!/<noscript>[^]*#abertura[^]*<\/noscript>/.test(htmlText)) fails.push('noscript rule missing');

  async function rodada(en){
    const tag=(en?'en ':'pt ');
    const tok='abertura='+Date.now()+(en?'&lang=en':'');
    const fr=document.createElement('iframe');
    fr.style.cssText=`position:fixed;left:-10000px;top:0;width:${innerWidth}px;height:${innerHeight}px;border:0`;
    document.body.appendChild(fr); fr.src='./?'+tok;
    let W,doc;
    for(let i=0;i<600;i++){ W=fr.contentWindow; try{ doc=W.document; }catch(e){ doc=null; }
      if(doc&&W.location.href.includes(tok)&&doc.readyState!=='loading') break; await wait(10); }
    if(!doc||!W.location.href.includes(tok)){ fails.push(tag+'iframe never loaded'); fr.remove(); return; }
    const cs=el=>W.getComputedStyle(el);
    const a=doc.getElementById('abertura');
    if(!a){ fails.push(tag+'abertura missing'); }
    else {
      const r=a.getBoundingClientRect();
      if(r.left>0||r.top>0||r.right<W.innerWidth||r.bottom<W.innerHeight) fails.push(tag+'abertura does not cover the viewport');
      const fab=doc.querySelector('.fab'); if(fab&&(parseInt(cs(a).zIndex)||0)<=(parseInt(cs(fab).zIndex)||0)) fails.push(tag+'abertura below the fab');
      if(cs(a).backgroundColor!=='rgb(21, 69, 102)') fails.push(tag+'abertura bg '+cs(a).backgroundColor);
      if(a.getAttribute('role')!=='status') fails.push(tag+'abertura role');
      /* aviso para leitor de tela: texto de verdade, que entra junto com o símbolo (a mudança é o que faz o leitor anunciar) */
      const tx=a.querySelector('.ab-txt');
      if(!tx||tx.textContent!==(en?'Loading':'Carregando')) fails.push(tag+'abertura text '+(tx&&tx.textContent));
      else if(!/abTexto/.test(cs(tx).animationName)||parseFloat(cs(tx).animationDelay)<0.3) fails.push(tag+'abertura text not announced as a change');
      /* enquanto a tela cobre a página, o Tab não alcança nada por baixo */
      if(a.isConnected&&!a.classList.contains('sai')){
        ['.frame','#lb'].forEach(q=>{ if(!doc.querySelector(q).hasAttribute('inert')) fails.push(tag+q+' reachable under abertura'); }); }
      /* saída de emergência só em CSS: some sozinha mesmo se um script quebrar antes de registrar o limite */
      if(!/abSai/.test(cs(a).animationName)||parseFloat(cs(a).animationDelay)>4.5) fails.push(tag+'no css failsafe');
      const sim=a.querySelector('svg'); if(!sim||parseFloat(cs(sim).animationDelay)<0.3) fails.push(tag+'symbol shows without delay');
    }
    let max; try{ max=W.eval('ABERTURA_MAX'); }catch(e){ max=undefined; }
    if(max!==4000) fails.push(tag+'ABERTURA_MAX '+max);
    /* espera sair do DOM; no instante em que sai, guarda as posições do h1 do Hero e do título do mar */
    let gone=false;
    for(let t=0;t<(max||4000)+1500;t+=50){ if(!doc.getElementById('abertura')){ gone=true; break; } await wait(50); }
    if(a&&!gone) fails.push(tag+'abertura never removed');
    if(gone){
      ['.frame','#lb'].forEach(q=>{ if(doc.querySelector(q).hasAttribute('inert')) fails.push(tag+q+' still inert after abertura'); });
      const h1=doc.querySelector('.hero h1'), it=doc.querySelector('.sea-intro');
      const h1T0=h1.getBoundingClientRect().top, itT0=it.style.top;
      const f=W.__aberturaFechou;
      if(!f) fails.push(tag+'__aberturaFechou missing');
      else { if(f.ms>(max||4000)+500) fails.push(tag+'closed late '+Math.round(f.ms));   /* folga para computador ocupado */
        if(f.motivo==='pronta'&&(f.fontes!=='loaded'||!f.foto)) fails.push(tag+'closed as ready before fonts/photo'); }
      /* entrada do título: letras animadas logo depois da tela; ao terminar, o h1 volta a ser texto simples e tudo fica visível */
      const box=doc.querySelector('.hero-txt'), menos=W.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if(!menos&&(!box.classList.contains('entra')||h1.querySelectorAll('.l').length!==8||h1.getAttribute('aria-label')!=='Cananéia')) fails.push(tag+'title entrance missing');
      /* a cor do título não muda durante a entrada: letras da cor do título e nenhuma animação mexendo em cor */
      if(!menos&&[...h1.querySelectorAll('.l,.l i')].some(e=>cs(e).color!==cs(h1).color||e.getAnimations().some(a=>a.effect.getKeyframes().some(k=>'color' in k)))) fails.push(tag+'title changes colour during the entrance');
      const antes=[...h1.querySelectorAll('.l')].map(l=>l.getBoundingClientRect().left);   /* a caixa .l não gira; só o miolo é animado */
      await wait(2300);
      if(box.classList.contains('entra')||h1.innerHTML.trim()!=='Cananéia') fails.push(tag+'title entrance did not clean up');
      const rg=doc.createRange(), pulo=Math.max(0,...antes.map((x,i)=>{ rg.setStart(h1.firstChild,i); rg.setEnd(h1.firstChild,i+1); return Math.abs(rg.getBoundingClientRect().left-x); }));
      if(pulo>1) fails.push(tag+'title jumps '+pulo.toFixed(1)+'px when the entrance ends');
      ['p','.btn'].forEach(q=>{ if(+cs(box.querySelector(q)).opacity<.99) fails.push(tag+q+' not visible after entrance'); });
      /* se saiu pelo limite, as fontes podem chegar depois e mexer no layout: só vale quando saiu pronta */
      if(f&&f.motivo==='pronta'&&(Math.abs(h1.getBoundingClientRect().top-h1T0)>1||it.style.top!==itT0)) fails.push(tag+'layout moved after reveal ('+itT0+' → '+it.style.top+')');
    }
    if(!doc.querySelector('link[rel=preload][as=image][href="img/hero.webp?v=2"]')) fails.push(tag+'hero preload missing');
      /* fontes no próprio site: as duas da primeira tela com prioridade e nada vindo de fora */
      if(doc.querySelectorAll('link[rel="preload"][as="font"][crossorigin]').length!==2) fails.push(tag+'font preload missing');
      if(W.performance.getEntriesByType('resource').some(e=>/googleapis|gstatic/.test(e.name))) fails.push(tag+'external font request');
    fr.remove();
  }
  await rodada(false); await rodada(true);
  window.__abertura={pass:fails.length===0,fails};
})();
