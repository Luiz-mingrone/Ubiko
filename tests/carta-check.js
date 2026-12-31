/* Teste da carta enrolada (rolo fechado + card de papel que se desenrola).
   Rode na página site-tela-cheia.html carregando este arquivo. Resultado em window.__carta = {pass, fails}. */
(async function(){
  const fails=[], wait=ms=>new Promise(r=>setTimeout(r,ms)), near=(a,b,t)=>Math.abs(a-b)<=t;
  const sc=document.getElementById('scr'), sea=document.getElementById('sea');
  const cards=[...document.querySelectorAll('.card')], rolls=[...document.querySelectorAll('.isle-roll')];
  const pins=[...document.querySelectorAll('.pin .dot')];
  const done=()=>{ window.__carta={pass:fails.length===0,fails}; };
  /* aberto = recorte em 0 ou negativo (negativo deixa a sombra aparecer) */
  const insets=c=>{ const m=getComputedStyle(c).clipPath.match(/inset\(([^)]*)\)/); return m?m[1].split(/\s+/).map(parseFloat):null; };
  const fullyOpen=c=>{ if(getComputedStyle(c).clipPath==='none') return true; const v=insets(c); return !!v && v.every(x=>x<=0); };

  /* ---- estrutura ---- */
  if(rolls.length!==3){ fails.push('3 .isle-roll (found '+rolls.length+')'); return done(); }
  if(document.querySelector('.card .num')) fails.push('.card .num still present');
  cards.forEach((c,i)=>{
    const nm=c.querySelector('.card-head .nm'), co=c.querySelector('.card-head .co');
    if(!nm||!co){ fails.push('card '+(i+1)+' missing .card-head .nm/.co'); return; }
    if(rolls[i].querySelector('.nm')?.textContent!==nm.textContent) fails.push('roll '+(i+1)+' name');
    if(!G.mobile && rolls[i].querySelector('.co')?.textContent!==c.dataset.coord) fails.push('roll '+(i+1)+' coord');
    if(co.textContent!==c.dataset.coord) fails.push('card '+(i+1)+' head coord');
    if(c.querySelector('.go')?.textContent.trim()!=='Quero esse passeio') fails.push('card '+(i+1)+' button text');
  });

  /* ---- paradas ---- */
  const vh=sc.clientHeight;
  for(const [i,c] of cards.entries()){
    sc.scrollTop=(+c.dataset.y)*G.k-vh*(G.mobile?.34:.5)+sea.offsetTop+G.mapTop; up();
    await wait(1000);
    const r=c.getBoundingClientRect(), p=pins[i].getBoundingClientRect();
    /* sombra do card aberto não pode ser cortada pelo recorte */
    const iv=insets(c); if(iv && !iv.every(x=>x<=-20)) fails.push('stop '+(i+1)+' open card clips its own shadow ('+getComputedStyle(c).clipPath+')');
    /* só o card aberto entra no Tab */
    cards.forEach((x,j)=>{ const g=x.querySelector('.gallery'); g.focus(); const got=document.activeElement===g;
      if(j!==i && got) fails.push('stop '+(i+1)+' closed card '+(j+1)+' takes keyboard focus');
      g.blur(); });
    /* Review Focus 1: abriu por inteiro e está na tela */
    if(!c.classList.contains('show')||!fullyOpen(c)) fails.push('stop '+(i+1)+' card not fully open ('+getComputedStyle(c).clipPath+')');
    if(r.top<0||r.bottom>vh) fails.push('stop '+(i+1)+' card out of view');
    /* nome da ilha numa linha só, sem estourar o card, e as coordenadas não encostam nele */
    const nm=c.querySelector('.card-head .nm'), nr=nm.getBoundingClientRect(), lh=parseFloat(getComputedStyle(nm).lineHeight)||parseFloat(getComputedStyle(nm).fontSize)*1.3;
    if(nr.height>lh*1.5) fails.push('stop '+(i+1)+' name wraps');
    if(nm.scrollWidth>nm.clientWidth+1||nr.right>r.right-8) fails.push('stop '+(i+1)+' name overflows card');
    if(G.mobile){ const co=c.querySelector('.card-head .co').getBoundingClientRect();
      if(co.width && co.bottom>nr.top+2 && co.left<nr.right) fails.push('stop '+(i+1)+' coords overlap name');
      if(parseFloat(getComputedStyle(nm).fontSize)<20) fails.push('stop '+(i+1)+' name too small'); }
    if(c.querySelector('.chips')) fails.push('card '+(i+1)+' still has chips');
    /* revisão de interface: botão de reserva com 44px, linha de duração, card estreito no tablet */
    const gb=c.querySelector('.go span').getBoundingClientRect();
    if(gb.height<44) fails.push('stop '+(i+1)+' booking button under 44px ('+Math.round(gb.height)+')');
    if(gb.right>r.right-8) fails.push('stop '+(i+1)+' booking button overflows card');
    if(!c.querySelector('.sub + .meta')?.textContent.trim()) fails.push('card '+(i+1)+' missing duration line');
    if(innerWidth>=600 && G.mobile && r.width>561) fails.push('stop '+(i+1)+' card wider than 560px on tablet ('+Math.round(r.width)+')');
    /* celular: o botão flutuante do WhatsApp não pode cobrir o card aberto */
    const fb=document.getElementById('fab').getBoundingClientRect();
    if(G.mobile && getComputedStyle(document.getElementById('fab')).visibility!=='hidden' && r.bottom>fb.top && r.right>fb.left) fails.push('stop '+(i+1)+' WhatsApp button covers the card');
    /* rolo desta ilha escondido; os outros visíveis (se na tela) */
    rolls.forEach((ro,j)=>{
      const rr=ro.getBoundingClientRect(), inView=rr.bottom>0&&rr.top<vh;
      if(j===i && ro.classList.contains('on')) fails.push('stop '+(i+1)+' own roll still visible');
      if(j!==i && inView && !ro.classList.contains('on') && !(G.mobile && rr.top<sc.getBoundingClientRect().top+64)) fails.push('stop '+(i+1)+' roll '+(j+1)+' hidden');
    });
    /* Review Focus 3: galeria clicável no card aberto */
    const g=c.querySelector('.gallery').getBoundingClientRect(), hit=document.elementFromPoint(g.left+g.width/2,g.top+g.height/2);
    if(!hit||!c.querySelector('.gallery').contains(hit)) fails.push('stop '+(i+1)+' gallery not clickable');
  }
  /* card fechado fica escondido de vez quando termina de fechar (o Chrome pode perder o recorte por alguns quadros;
     com visibility:hidden não sobra nada para piscar) */
  sc.scrollTop=0; up(); await wait(1000);   /* 0,5s de animação + o atraso do primeiro quadro (chegou a ~700ms no celular) */
  cards.forEach((c,i)=>{ if(getComputedStyle(c).visibility!=='hidden') fails.push('closed card '+(i+1)+' still visible after closing'); });
  /* Review Focus 3: card fechado não recebe clique */
  cards.forEach((c,i)=>{ if(getComputedStyle(c).pointerEvents!=='none') fails.push('closed card '+(i+1)+' clickable'); });

  /* ---- geometria do rolo fechado ---- */
  for(const [i,ro] of rolls.entries()){
    const c=cards[i];
    sc.scrollTop=(+c.dataset.y)*G.k-vh*.5+sea.offsetTop+G.mapTop+ (G.mobile?0:0);
    /* rola para longe da parada (meio do caminho até a próxima) para o rolo ficar fechado e na tela */
    up();
    const rr=ro.getBoundingClientRect(), p=pins[i].getBoundingClientRect(), pc=(p.top+p.bottom)/2;
    if(!near((rr.top+rr.bottom)/2,pc,3)) fails.push('roll '+(i+1)+' not centered on pin ('+Math.round((rr.top+rr.bottom)/2-pc)+'px)');
    if(!G.mobile){ const cr=c.getBoundingClientRect(); if(!near(rr.width,cr.width,2)) fails.push('roll '+(i+1)+' width != card width'); }
    else if(!(rr.right<p.left||rr.left>p.right)) fails.push('roll '+(i+1)+' overlaps pin');
    /* Review Focus 4: texto cabe no rolo */
    if(ro.scrollWidth>ro.clientWidth+1) fails.push('roll '+(i+1)+' text overflows');
    const n=ro.querySelector('.nm'); if(n.scrollWidth>n.clientWidth+1) fails.push('roll '+(i+1)+' name cut off');
  }

  /* Review Focus 2: liga/desliga rápido não trava a meio caminho */
  const c0=cards[0];
  sc.scrollTop=(+c0.dataset.y)*G.k-vh*(G.mobile?.34:.5)+sea.offsetTop+G.mapTop; up(); await wait(30);
  c0.classList.remove('show'); await wait(150); c0.classList.add('show'); await wait(1000);
  if(!fullyOpen(c0)) fails.push('rapid toggle left card half-open');

  /* descrição longa: com "Ler mais" fechado ou aberto, o card cabe inteiro na tela e o texto todo é alcançável */
  for(const [i,c] of cards.entries()){
    const more=c.querySelector('.more');
    if(!more||more.hidden) continue;
    sc.scrollTop=(+c.dataset.y)*G.k-vh*(G.mobile?.34:.5)+sea.offsetTop+G.mapTop; up(); await wait(900);
    const inView=()=>{ const r=c.getBoundingClientRect(); return r.top>=0&&r.bottom<=vh; };
    if(!inView()) fails.push('card '+(i+1)+' with "more" collapsed out of view');
    more.click(); await wait(900);
    const p=c.querySelector('p');
    if(!inView()) fails.push('card '+(i+1)+' expanded out of view');
    if(more.getAttribute('aria-expanded')!=='true') fails.push('card '+(i+1)+' more aria-expanded');
    if(getComputedStyle(p).webkitLineClamp!=='none'&&getComputedStyle(p).webkitLineClamp!=='') fails.push('card '+(i+1)+' still clamped when expanded');
    if(p.scrollHeight>p.clientHeight+1&&getComputedStyle(p).overflowY!=='auto') fails.push('card '+(i+1)+' text cut but not scrollable');
    more.click(); await wait(300);
    if(c.classList.contains('expanded')) fails.push('card '+(i+1)+' did not collapse');
  }

  /* marcadores 01/02/03: são botões e levam até a ilha, com o foco no card aberto */
  const pb=[...document.querySelectorAll('#prog button')];
  if(pb.length!==3) fails.push('3 island marker buttons (found '+pb.length+')');
  else {
    sc.scrollTop=0; up(); await wait(300);
    pb[1].click(); await wait(1500);
    if(!cards[1].classList.contains('show')) fails.push('marker 02 did not open card 2');
    if(document.activeElement!==cards[1]) fails.push('marker 02 did not focus card 2');
  }

  /* celular: card com o texto inteiro (sem "Ler mais"); se não couber, o card inteiro rola por dentro */
  const goTo=async c=>{ sc.scrollTop=(+c.dataset.y)*G.k-vh*(G.mobile?.34:.5)+sea.offsetTop+G.mapTop; up(); await wait(900); };
  const phoneChecks=(c,i,tag)=>{
    const p=c.querySelector('p'), more=c.querySelector('.more'), L=tag+'phone card '+(i+1);
    if(more && !more.hidden) fails.push(L+' still shows "Ler mais"');
    if(p.scrollHeight>p.clientHeight+1) fails.push(L+' text clamped');
    if(c.getBoundingClientRect().bottom>fabRest()-12+1) fails.push(L+' goes under the WhatsApp button');
    /* rola só quando precisa: com "scrolls" há conteúdo escondido; sem ele o card cabe no espaço */
    const over=c.classList.contains('scrolls');
    /* sem rolagem para os lados e com o desenho a tinta inteiro dentro do papel, no começo e no fim da rolagem */
    if(c.scrollWidth>c.clientWidth) fails.push(L+' scrolls sideways');
    const inside=quando=>{ const d=c.querySelector('.map-isle').getBoundingClientRect(), b=c.getBoundingClientRect();
      if(d.left<b.left||d.right>b.right||d.top<b.top||d.bottom>b.bottom) fails.push(L+' drawing outside the card '+quando); };
    inside('at start');
    if(over){ const st=c.scrollTop; c.scrollTop=c.scrollHeight; inside('at end'); c.scrollTop=st; }
    if(over && !(c.scrollHeight>c.clientHeight+8)) fails.push(L+' scrolls but nothing hidden');
    if(!over && c.offsetHeight>fabRest()-12-56+1) fails.push(L+' too tall but does not scroll');
    return over;
  };
  if(G.mobile){
    for(const [i,c] of cards.entries()){
      await goTo(c);
      if(!phoneChecks(c,i,'')) continue;
      const go=c.querySelector('.go'), L='phone card '+(i+1);
      if(getComputedStyle(c).overflowY!=='auto') fails.push(L+' not scrollable');
      if(getComputedStyle(c).overscrollBehaviorY!=='auto') fails.push(L+' traps the page scroll');
      if(!c.classList.contains('more-below')) fails.push(L+' no fade at start');
      const inBox=()=>{ const g=go.getBoundingClientRect(), b=c.getBoundingClientRect(); return g.top>=b.top-1&&g.bottom<=b.bottom+1; };
      if(!inBox()) fails.push(L+' booking link hidden at start');
      c.scrollTop=c.scrollHeight; c.dispatchEvent(new Event('scroll')); await wait(50);
      if(c.classList.contains('more-below')) fails.push(L+' fade still at end');
      if(!inBox()) fails.push(L+' booking link hidden at end');
      /* barra do botão: ocupa a largura toda do card, na mesma cor do papel */
      if(go.getBoundingClientRect().width<c.clientWidth-2) fails.push(L+' booking bar narrower than the card ('+Math.round(go.getBoundingClientRect().width)+' vs '+c.clientWidth+')');
      if(getComputedStyle(go).backgroundColor!==getComputedStyle(c).backgroundColor) fails.push(L+' booking bar colour differs from the card');
      /* no fim do card, continuar rolando (roda ou dedo) move a página; no começo, a roda para baixo não move */
      const r0=c.getBoundingClientRect(), mx=r0.left+r0.width/2, my=r0.top+r0.height/2;
      let s0=sc.scrollTop; c.dispatchEvent(new WheelEvent('wheel',{deltaY:120,bubbles:true,cancelable:true,clientX:mx,clientY:my})); await wait(80);
      if(!(sc.scrollTop>s0+50)) fails.push(L+' wheel at the end does not move the page');
      await goTo(c);
      s0=sc.scrollTop;
      const T=(type,y)=>{ const t=new Touch({identifier:7,target:c,clientX:mx,clientY:y}); c.dispatchEvent(new TouchEvent(type,{bubbles:true,cancelable:true,touches:type==='touchend'?[]:[t],changedTouches:[t]})); };
      c.scrollTop=c.scrollHeight; c.dispatchEvent(new Event('scroll'));
      T('touchstart',my); T('touchmove',my-60); T('touchmove',my-120); T('touchend',my-120); await wait(80);
      if(!(sc.scrollTop>s0+60)) fails.push(L+' finger drag at the end does not move the page');
      await goTo(c); c.scrollTop=0; c.dispatchEvent(new Event('scroll'));
      s0=sc.scrollTop; c.dispatchEvent(new WheelEvent('wheel',{deltaY:120,bubbles:true,cancelable:true,clientX:mx,clientY:my})); await wait(80);
      if(Math.abs(sc.scrollTop-s0)>1) fails.push(L+' wheel at the start moves the page instead of the card');
      /* trava: a rolagem que estava rolando o card não passa para a página ao chegar no fim;
         só uma rolagem nova, começando com o card já no limite, move a página */
      const meio=()=>Math.min(40,Math.floor((c.scrollHeight-c.clientHeight)/2));   /* card com pouca sobra: 40px já seria o fim */
      const W=()=>c.dispatchEvent(new WheelEvent('wheel',{deltaY:120,bubbles:true,cancelable:true,clientX:mx,clientY:my}));
      await wait(500); c.scrollTop=meio(); c.dispatchEvent(new Event('scroll'));
      s0=sc.scrollTop; W(); await wait(40);
      c.scrollTop=c.scrollHeight; c.dispatchEvent(new Event('scroll'));   /* o card chega no fim durante a mesma rolagem */
      W(); await wait(40); W(); await wait(40);
      if(Math.abs(sc.scrollTop-s0)>1) fails.push(L+' same wheel scroll spills from the card to the page');
      await wait(500); W(); await wait(80);
      if(!(sc.scrollTop>s0+50)) fails.push(L+' new wheel scroll at the end does not move the page');
      await goTo(c); c.scrollTop=meio(); c.dispatchEvent(new Event('scroll')); s0=sc.scrollTop;
      T('touchstart',my); T('touchmove',my-30);
      c.scrollTop=c.scrollHeight; c.dispatchEvent(new Event('scroll'));
      T('touchmove',my-90); T('touchmove',my-150); T('touchend',my-150); await wait(80);
      if(Math.abs(sc.scrollTop-s0)>1) fails.push(L+' same finger drag spills from the card to the page');
      T('touchstart',my); T('touchmove',my-60); T('touchmove',my-120); T('touchend',my-120); await wait(80);
      if(!(sc.scrollTop>s0+60)) fails.push(L+' new finger drag at the end does not move the page');
      c.querySelector('.gallery').click(); await wait(400);
      if(!document.querySelector('.lb.open')) fails.push(L+' gallery does not open when scrolled');
      document.querySelector('.lb-x').click(); await wait(400);
      sc.scrollTop=0; up(); await wait(600); await goTo(c);
      if(c.scrollTop!==0) fails.push(L+' did not reopen at the top');
    }
    /* card deixado aberto pelo "Ler mais" do computador + troca de idioma: continua igual no celular */
    const c3=cards[2]; c3.classList.add('expanded'); Idioma.set('en'); await wait(600); await goTo(c3);
    phoneChecks(c3,2,'EN ');
    Idioma.set('pt'); await wait(600);
  } else {
    cards.forEach((c,i)=>{ const d=c.querySelector('.map-isle').getBoundingClientRect(), b=c.getBoundingClientRect();
      if(d.left<b.left||d.right>b.right||d.bottom>b.bottom) fails.push('desktop card '+(i+1)+' drawing outside the card'); });
    cards.forEach((c,i)=>{ if(c.style.maxHeight!==''||c.classList.contains('scrolls')) fails.push('desktop card '+(i+1)+' has phone scroll cap'); });
  }

  /* Review Focus 5: tema noturno mantém o papel */
  const th=sc.dataset.theme; sc.dataset.theme=th==='day'?'night':'day'; await wait(30);
  if(getComputedStyle(c0).backgroundColor!=='rgb(242, 225, 187)') fails.push('card not paper in other theme ('+getComputedStyle(c0).backgroundColor+')');
  sc.dataset.theme=th;
  done();
})();
