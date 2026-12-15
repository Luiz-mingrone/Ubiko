/* Teste do mar cobrindo o Hero: a foto mergulha (zoom, desfoque, tom azul) e o texto afunda com a água.
   Desenho: docs/superpowers/specs/2026-12-10-hero-mergulho-design.md. Resultado em window.__mergulho = {pass, fails}. */
(async function(){
  const fails=[], wait=ms=>new Promise(r=>setTimeout(r,ms));
  const done=()=>{ window.__mergulho={pass:fails.length===0,fails}; };
  const sc=document.getElementById('scr'), sea=document.getElementById('sea'), hero=document.querySelector('.hero');
  const photo=hero.querySelector('.photo'), blur=hero.querySelector('.photo-blur'), shade=document.getElementById('shade');
  const txt=hero.querySelector('.hero-txt'), h1=txt.querySelector('h1'), para=txt.querySelector('p'), hb=txt.querySelector('.btn');
  if(!blur){ fails.push('no .photo-blur'); }
  if(typeof heroDive!=='function'){ fails.push('heroDive is not defined'); return done(); }
  const go=y=>{ sc.scrollTop=y; up(); };
  const S=sea.offsetTop, vh=sc.clientHeight;
  const cs=el=>getComputedStyle(el), op=el=>+cs(el).opacity;
  const scale=()=>new DOMMatrix(cs(photo).transform==='none'?undefined:cs(photo).transform).a;
  const near=(tag,v,want,tol)=>{ if(!(Math.abs(v-want)<=tol)) fails.push(tag+': '+(+v).toFixed(3)+' (want '+want+'±'+tol+')'); };
  const top=()=>txt.getBoundingClientRect().top;

  go(0); await wait(50);
  near('top scale',scale(),1,.005); if(blur) near('top blur',op(blur),0,.01); near('top shade',op(shade),0,.01); near('top h1',op(h1),1,.01);
  const y0=top();

  go(S*.5); await wait(50);
  near('half scale',scale(),1.11,.01); if(blur) near('half blur',op(blur),.5,.02); near('half shade',op(shade),.3,.02);
  near('half text offset',top()-y0,.09*vh,2); near('half h1',op(h1),.45,.02); near('half para',op(para),.45,.02);
  /* o botão desce junto mas não fica transparente (senão o botão fixo "pula" para opaco na troca) */
  for(let el=hb; el && el!==hero; el=el.parentElement) if(op(el)!==1){ fails.push('button stays opaque: '+(el.className||el.tagName)+' opacity '+op(el)); break; }
  /* só transform e opacity mudam a cada quadro: a foto não tem filtro calculado; a cópia desfocada tem um filtro fixo */
  if(cs(photo).filter!=='none') fails.push('photo filter static: photo has filter '+cs(photo).filter);
  const fHalf=blur?cs(blur).filter:'';
  /* a cópia desfocada fica exatamente em cima da foto (senão a imagem aparece dobrada no meio da passagem) */
  if(blur){ const a=photo.getBoundingClientRect(), b=blur.getBoundingClientRect();
    if(['left','top','width','height'].some(k=>Math.abs(a[k]-b[k])>1)) fails.push('blur copy misaligned ('+[b.left-a.left,b.top-a.top,b.width-a.width].map(Math.round)+')'); }
  /* a cor de cima é o azul oceano, abaixo do texto (não mais o azul-marinho por cima de tudo) */
  if(cs(shade).backgroundColor!=='rgb(21, 69, 102)') fails.push('no navy shade: shade is '+cs(shade).backgroundColor);
  if(!(+cs(shade).zIndex < +cs(txt).zIndex)) fails.push('shade not below text (z '+cs(shade).zIndex+' vs '+cs(txt).zIndex+')');
  /* tela redimensionada / idioma trocado: relayout recalcula sem estragar o deslocamento */
  const d1=top()-y0; relayout(); near('offset same after relayout',top()-y0,d1,1);
  /* tela de verdade menor (100 px a menos): o deslocamento acompanha a nova altura */
  sc.style.height=(vh-100)+'px'; relayout(); go(S*.5);
  const y0s=(()=>{ go(0); const t=top(); go(S*.5); return t; })();
  near('offset follows resize',top()-y0s,.09*(vh-100),2);
  sc.style.height=''; relayout(); go(S*.5);
  /* o escurecimento do centro da foto (::after) continua por cima da cópia desfocada */
  if(blur && blur.parentElement!==photo) fails.push('blur copy not inside photo (vignette gets covered)');
  if(blur && cs(blur).zIndex!=='auto') fails.push('blur copy has z-index '+cs(blur).zIndex+' (covers vignette)');
  /* menu (logo e PT/EN) acompanha o tom azul: fica um pouco mais apagado, mas continua clicável */
  const nav=hero.querySelector('nav');
  near('half nav',op(nav),.85,.02); if(cs(nav).pointerEvents==='none') fails.push('nav not clickable');

  go(S); await wait(50);
  near('covered scale',scale(),1.22,.01); if(blur) near('covered blur',op(blur),1,.01); near('covered shade',op(shade),.6,.02); near('covered h1',op(h1),0,.01);

  go(0); await wait(50);
  near('back scale',scale(),1,.005); if(blur) near('back blur',op(blur),0,.01); near('back shade',op(shade),0,.01); near('back h1',op(h1),1,.01);
  if(blur){ if(!/blur\(/.test(cs(blur).filter)) fails.push('blur copy has no blur filter'); if(cs(blur).filter!==fHalf) fails.push('blur filter changes with scroll'); }

  /* movimento reduzido: sem zoom, sem desfoque, texto parado; só o tom azul */
  heroDive(.5,true);
  near('reduced scale',scale(),1,.005); if(blur) near('reduced blur',op(blur),0,.01); near('reduced text',top()-y0,0,1); near('reduced shade',op(shade),.3,.02);
  go(0);

  /* onda: mais alta, em camadas, com espuma; agita mais enquanto sobe e acalma depois */
  const ids=['edgeBack','edgeFront','edgeLine'], el=Object.fromEntries(ids.map(i=>[i,document.getElementById(i)]));
  ids.forEach(i=>{ if(!el[i]) fails.push('no #'+i); });
  /* sem a segunda onda azul nem o pontilhado de espuma */
  ['edgeMid','edgeFoam'].forEach(i=>{ if(document.getElementById(i)) fails.push('#'+i+' still there'); });
  if(document.querySelector('svg.sea-edge [stroke-dasharray]')) fails.push('dotted line still on the wave');
  if(el.edgeLine && cs(el.edgeLine).stroke!=='rgb(255, 255, 255)') fails.push('foam line not white ('+cs(el.edgeLine).stroke+')');
  const eh=document.querySelector('svg.sea-edge').getBoundingClientRect().height;
  if(eh<80) fails.push('edge height '+Math.round(eh)+'px (want >= 80)');
  if(innerWidth>=1440 && eh<140) fails.push('edge height '+Math.round(eh)+'px at '+innerWidth+' (want >= 140)');
  if(el.edgeLine){
    go(S*.38); const hRise=el.edgeLine.getBBox().height;
    go(S); const hCalm=el.edgeLine.getBBox().height;
    if(!(hRise>hCalm*1.3)) fails.push('wave not livelier while rising ('+hRise.toFixed(1)+' vs '+hCalm.toFixed(1)+')');

    /* depois que o mar cobriu o Hero, rolar não redesenha a onda (nada muda nela) */
    let sets=0; const orig=el.edgeLine.setAttribute; el.edgeLine.setAttribute=function(){ sets++; return orig.apply(this,arguments); };
    go(S); sets=0; go(S+200); go(S+400); go(S+600);
    delete el.edgeLine.setAttribute;
    if(sets>0) fails.push('wave redrawn '+sets+'x after hero covered');

    /* movimento reduzido ligado com a página aberta: a onda para de reagir à rolagem */
    go(S); const hFlat=el.edgeLine.getBBox().height;
    Object.defineProperty(REDUCED,'matches',{get:()=>true,configurable:true});
    go(S*.38); const hRed=el.edgeLine.getBBox().height;
    delete REDUCED.matches;
    near('reduced (live) wave height',hRed,hFlat,.5);

    /* a troca para o botão flutuante acontece antes de a crista da onda (não o meio dela) tocar o botão verde */
    /* a onda muda de forma com o tempo: confere em vários momentos */
    const inHeroAt=y=>{ go(y); return fabInHero; }; let worst=-Infinity;
    for(let r=0;r<8;r++){
      go(0); await wait(450);
      let lo=0, hi=S; for(let i=0;i<30;i++){ const m=(lo+hi)/2; if(inHeroAt(m)) lo=m; else hi=m; }
      go(lo); const b=hb.getBoundingClientRect(), L=el.edgeLine, M=L.getScreenCTM(), n=L.getTotalLength();
      let crest=Infinity;
      for(let s=0;s<=n;s+=2){ const p=L.getPointAtLength(s), q=new DOMPoint(p.x,p.y).matrixTransform(M);
        if(q.x>=b.left && q.x<=b.right) crest=Math.min(crest,q.y); }
      worst=Math.max(worst,b.bottom-crest);
    }
    if(!(worst<=2)) fails.push('wave crest swallows the button before the switch ('+Math.round(worst)+'px)');
    go(0);
  }
  /* ondas do mar (linhas que passam): como a vinheta e o barco, só começam depois que o mar cobriu o Hero todo */
  { const sw=document.getElementById('swell'), vr=document.getElementById('vigRect'), T=S+G.mapTop;
    const swOp=()=>+cs(sw).opacity, run=()=>[...sw.children].some(g=>cs(g).animationPlayState==='running');
    for(const [tag,y] of [['top',0],['rising',T*.5],['almost covered',T-2]]){
      go(y); await wait(60);
      if(swOp()>.001) fails.push('sea lines visible while '+tag+' ('+swOp().toFixed(2)+')');
      if(run()) fails.push('sea lines animating while '+tag);
    }
    go(T+vh*.125); await wait(60);
    if(Math.abs(swOp()-+vr.getAttribute('opacity'))>.02) fails.push('sea lines fade differs from the vignette ('+swOp().toFixed(2)+' vs '+vr.getAttribute('opacity')+')');
    go(T+vh*.5); await wait(60);
    if(swOp()<.99) fails.push('sea lines not fully shown after cover ('+swOp().toFixed(2)+')');
    if(!REDUCED.matches && !run()) fails.push('sea lines not animating after cover');
    go(0); }
  /* título do mar antes das ilhas: só "Escolha um de nossos destinos", em PT e EN */
  { const it=document.querySelector('.sea-intro'), txt=()=>it.textContent.replace(/\s+/g,' ').trim(), lang=Idioma.lang;
    Idioma.set('pt'); if(txt()!=='Escolha um de nossos destinos') fails.push('sea title pt "'+txt()+'"');
    Idioma.set('en'); if(txt()!=='Choose one of our destinations') fails.push('sea title en "'+txt()+'"');
    Idioma.set(lang); }
  /* texto sobre a empresa: PT e EN */
  const about=document.querySelector('.sea-about');
  if(!about) fails.push('sea-about missing');
  else { const t=()=>[...about.children].map(e=>e.textContent.replace(/\s+/g,' ').trim()).join(' '), lang=Idioma.lang;
    Idioma.set('pt'); if(t()!=='Transporte turístico em Cananéia A Ubiko leva você de barco até as ilhas e praias da região. Escolha o destino, combine a data pelo WhatsApp e a gente cuida da travessia.') fails.push('about pt "'+t()+'"');
    Idioma.set('en'); if(t()!=='Boat transfers in Cananéia Ubiko takes you by boat to the islands and beaches of the region. Pick a destination, set the date on WhatsApp and we take care of the crossing.') fails.push('about en "'+t()+'"');
    Idioma.set(lang); }
  /* texto sobre a empresa e título do mar: invisíveis e surgindo conforme sobem na tela */
  for(const sel of ['.sea-about','.sea-intro']){ const it=document.querySelector(sel); if(!it) continue;
    const op=()=>+cs(it).opacity,
      /* topo do texto sem a escala (a escala não pode mudar o ponto em que ele começa a surgir) */
      topAt=()=>it.offsetParent.getBoundingClientRect().top+it.offsetTop-sc.getBoundingClientRect().top,
      scl=()=>{ const t=cs(it).transform; return t==='none'?1:new DOMMatrix(t).a; };
    /* rola até o topo do texto ficar na fração f da altura da tela */
    const place=f=>{ go(0); go(Math.max(0,topAt()-vh*f)); };
    go(0); if(op()>.001) fails.push(sel+' visible at page top ('+op().toFixed(2)+')');
    place(.95); if(topAt()>vh*.9){ if(op()>.001) fails.push(sel+' visible near the bottom edge ('+op().toFixed(2)+')');
      if(!REDUCED.matches && scl()>.65) fails.push(sel+' not small near the bottom edge ('+scl().toFixed(2)+')'); }
    place(.65); const mid=op(), ms=scl(); if(!(mid>.2 && mid<.8)) fails.push(sel+' not fading in midway ('+mid.toFixed(2)+')');
    if(!REDUCED.matches && !(ms>.65 && ms<.95)) fails.push(sel+' not growing midway ('+ms.toFixed(2)+')');
    place(.3); if(op()<.99) fails.push(sel+' not fully shown high on screen ('+op().toFixed(2)+')');
    if(Math.abs(scl()-1)>.005) fails.push(sel+' not at full size high on screen ('+scl().toFixed(2)+')');
    /* parado (a 30%): fora da rota, do barco e do botão do WhatsApp, dentro da tela; golfinhos desviam */
    const r=it.getBoundingClientRect(), sr=sc.getBoundingClientRect(), hit=(a,b,p=0)=>!(a.right+p<b.left||a.left-p>b.right||a.bottom+p<b.top||a.top-p>b.bottom);
    const map=document.getElementById('map'), route=document.getElementById('route'), mr=map.getBoundingClientRect(), v=map.viewBox.baseVal, k=mr.width/v.width;
    for(let l=0,L=route.getTotalLength();l<L;l+=5){ const q=route.getPointAtLength(l), x=mr.left+(q.x-v.x)*k, y=mr.top+q.y*k;
      if(x>r.left-12&&x<r.right+12&&y>r.top-12&&y<r.bottom+12){ fails.push(sel+' crosses the route'); break; } }
    if(hit(r,document.getElementById('boat').getBoundingClientRect())) fails.push(sel+' under the boat');
    const fab=document.querySelector('.fab'); if(fab&&!fab.classList.contains('off')&&cs(fab).visibility!=='hidden'&&hit(r,fab.getBoundingClientRect())) fails.push(sel+' under the WhatsApp button');
    if(r.left<sr.left+4||r.right>sr.left+sc.clientWidth-4) fails.push(sel+' off screen x '+Math.round(r.left)+'..'+Math.round(r.right));
    if(sel==='.sea-intro'){
      if(typeof INTRO_Y==='undefined'){ fails.push('INTRO_Y not defined'); }
      else { const cy=((r.top+r.bottom)/2-mr.top)/k;
        if(!(INTRO_Y>=900&&INTRO_Y<=1300)) fails.push('INTRO_Y '+INTRO_Y);
        if(Math.abs(cy-INTRO_Y)>60) fails.push('title centre at map y '+Math.round(cy)+', want '+INTRO_Y); }
      if(hit(r,document.querySelector('.sea-about').getBoundingClientRect())) fails.push('title over the about text');
      /* do repouso do título até a ilha 01: com o card aberto, o título está escondido */
      if(typeof INTRO_Y!=='undefined'){ const card0=document.querySelector('.card'), from=sc.scrollTop, to=from+(+card0.dataset.y-INTRO_Y)*k+vh;
      for(let y=from;y<=to;y+=vh/40){ go(y); if(card0.classList.contains('show')&&op()>.001){ fails.push('title shown with the open card ('+op().toFixed(2)+')'); break; } } } }
    if(typeof window.__galAvoid==='function'){ const cx=v.x+((r.left+r.right)/2-mr.left)/k, cy=((r.top+r.bottom)/2-mr.top)/k;
      if(!window.__galAvoid().some(a=>'x0' in a&&cx>a.x0&&cx<a.x1&&cy>a.y0&&cy<a.y1)) fails.push(sel+' not avoided by dolphins'); }
    go(0); }
  done();
})();
