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
  const ids=['edgeBack','edgeMid','edgeFront','edgeLine','edgeFoam'], el=Object.fromEntries(ids.map(i=>[i,document.getElementById(i)]));
  ids.forEach(i=>{ if(!el[i]) fails.push('no #'+i); });
  if(el.edgeLine && cs(el.edgeLine).stroke!=='rgb(255, 255, 255)') fails.push('foam line not white ('+cs(el.edgeLine).stroke+')');
  const eh=document.querySelector('svg.sea-edge').getBoundingClientRect().height;
  if(eh<80) fails.push('edge height '+Math.round(eh)+'px (want >= 80)');
  if(innerWidth>=1440 && eh<140) fails.push('edge height '+Math.round(eh)+'px at '+innerWidth+' (want >= 140)');

  /* ondulação de baía: pixels reais, espuma em fios, degradê, anda para a direita, crista pontuda */
  const svgE=document.querySelector('svg.sea-edge'), vb=()=>svgE.viewBox.baseVal;
  const linePts=()=>el.edgeLine.getAttribute('d').slice(1).split(' L').map(s=>s.split(',').map(Number));
  const vbOk=()=>vb() && Math.abs(vb().width-svgE.clientWidth)<=1 && Math.abs(vb().height-svgE.clientHeight)<=1;
  if(!vbOk()) fails.push('viewBox not in px ('+(vb()?vb().width+'x'+vb().height:'none')+' vs '+svgE.clientWidth+'x'+svgE.clientHeight+')');
  if(el.edgeFoam){
    if(el.edgeFoam.tagName!=='g') fails.push('foam is not a group of strands');
    else if(el.edgeFoam.children.length>12) fails.push('foam bounded: '+el.edgeFoam.children.length);
  }
  if(svgE.querySelector('[stroke-dasharray]')) fails.push('dashed foam still there');
  /* nenhum filtro na faixa (pesa no celular): nem atributo nem CSS */
  [svgE,...svgE.querySelectorAll('*')].forEach(n=>{ if(n.hasAttribute('filter')||(cs(n).filter&&cs(n).filter!=='none')) fails.push('filter on '+(n.id||n.tagName)); });
  if(el.edgeLine && el.edgeFoam){
    /* espuma: em vários quadros, todo fio desenhado tem pelo menos 2 pontos e fica abaixo do fio de luz
       (a borda de cima do traço não passa da linha) */
    const lineYat=x=>{ const p=linePts(); let j=0; while(j<p.length-2&&p[j+1][0]<x) j++; const a=p[j], b=p[j+1], f=b[0]===a[0]?0:(x-a[0])/(b[0]-a[0]); return a[1]+(b[1]-a[1])*f; };
    let worstUp=-Infinity, empty=0;
    for(let r=0;r<30;r++){ await new Promise(res=>requestAnimationFrame(res));
      for(const s of el.edgeFoam.children){ const d=s.getAttribute('d'); if(!d) continue;
        const pts=d.slice(1).split(' L').map(q=>q.split(',').map(Number)); if(pts.length<2){ empty++; continue; }
        const hw=+s.getAttribute('stroke-width')/2;
        for(const [x,y] of pts) worstUp=Math.max(worstUp,lineYat(x)-(y-hw)); } }
    if(empty) fails.push('foam strand with a single point ('+empty+'x)');
    if(worstUp>.05) fails.push('foam pokes above the light line by '+worstUp.toFixed(2)+'px');
  }
  /* emenda: na última linha de pixels da faixa só aparece a frente (nunca a camada clara de trás) */
  { const r=svgE.getBoundingClientRect(); let bad=0;
    for(let x=r.left+5;x<r.right-5;x+=Math.max(10,r.width/40)){ const hit=document.elementFromPoint(x,r.bottom-1);
      if(hit===el.edgeBack||hit===el.edgeMid) bad++; }
    if(bad) fails.push('back layer shows at the seam ('+bad+' points)'); }
  /* uma janela redimensionada redesenha a onda uma vez só */
  if(el.edgeLine){ let n=0; const o=el.edgeLine.setAttribute; el.edgeLine.setAttribute=function(){ n++; return o.apply(this,arguments); };
    dispatchEvent(new Event('resize')); delete el.edgeLine.setAttribute;
    if(n!==1) fails.push('wave redrawn '+n+'x on one resize'); }
  /* se a faixa medir 0 de largura num navegador, o tamanho vem do retângulo real (não do tamanho antigo) */
  if(typeof edgeSize==='function'){ svgE.style.width='50%';
    Object.defineProperty(svgE,'clientWidth',{get:()=>0,configurable:true}); Object.defineProperty(svgE,'clientHeight',{get:()=>0,configurable:true});
    edgeSize(); const want=svgE.getBoundingClientRect().width, got=vb()?vb().width:0;
    if(Math.abs(got-want)>1) fails.push('size when strip measures 0: viewBox '+Math.round(got)+' vs real '+Math.round(want));
    delete svgE.clientWidth; delete svgE.clientHeight; svgE.style.width=''; edgeSize();
    }
  if(el.edgeFront && !/^url\(/.test(cs(el.edgeFront).fill)) fails.push('front has no gradient');
  if(el.edgeLine){
    /* y da linha em x uniforme (interpolado), para comparar dois momentos */
    const sample=()=>{ const p=linePts(), W=svgE.clientWidth, out=[]; let j=0;
      for(let x=0;x<=W;x+=2){ while(j<p.length-2 && p[j+1][0]<x) j++; const a=p[j], b=p[j+1]; const f=b[0]===a[0]?0:(x-a[0])/(b[0]-a[0]); out.push(a[1]+(b[1]-a[1])*f); }
      return out; };
    /* em 4 momentos seguidos, o perfil 250 ms depois está sempre deslocado para a direita (2 a 20 px);
       uma onda que balança no lugar dá deslocamentos que mudam de sinal */
    go(0); await wait(300); const shifts=[];
    for(let r=0;r<4;r++){ const s1=sample(); await wait(250); const s2=sample();
      let best=0, bestErr=Infinity;
      for(let sh=-15;sh<=15;sh++){ let e=0,n=0; for(let i=20;i<s1.length-20;i++){ const k=i-sh; if(k>=0&&k<s2.length){ e+=(s2[i]-s1[k])**2; n++; } } e/=n; if(e<bestErr){ bestErr=e; best=sh*2; } }
      shifts.push(best); }
    if(!shifts.every(b=>b>=2 && b<=20)) fails.push('wave does not travel right (shifts '+shifts.join(',')+' px in 250ms)');
    /* crista pontuda: perto do topo (2% da altura da faixa) cada crista é mais estreita que cada vale perto do fundo.
       Medido com edgeSurface(ms) em 17 instantes ao longo de um período inteiro da onda longa (16 s), somando todas
       as cristas e vales: largura média crista / vale < .8 (onda redonda de antes: ~1,1–1,4; agora ~.6 no desktop, ~.4 no celular) */
    if(typeof edgeSurface!=='function') fails.push('no edgeSurface(ms) to check the wave shape');
    else { const cw=[],tw=[], cut=svgE.clientHeight*.02;
      for(let ms=0;ms<=16000;ms+=1000){ const p=edgeSurface(ms);
        const widthAt=(i,sign)=>{ const y0=p[i][1]; let l=i,r=i; while(l>0&&sign*(p[l-1][1]-y0)<=cut) l--; while(r<p.length-1&&sign*(p[r+1][1]-y0)<=cut) r++; return (l===0||r===p.length-1)?null:p[r][0]-p[l][0]; };
        for(let i=1;i<p.length-1;i++){ const y=p[i][1];
          if(y<p[i-1][1]&&y<=p[i+1][1]){ const w=widthAt(i,1); if(w) cw.push(w); }
          if(y>p[i-1][1]&&y>=p[i+1][1]){ const w=widthAt(i,-1); if(w) tw.push(w); } } }
      const avg=a=>a.reduce((s,v)=>s+v,0)/a.length, q=avg(cw)/avg(tw);
      if(!(q<.8)) fails.push('crest not pointier than trough (crest/trough width '+q.toFixed(2)+')'); }
    /* no pico da agitação a crista não dá laço */
    go(S*.38); { const p=linePts(); for(let i=1;i<p.length;i++) if(p[i][0]<p[i-1][0]-.01){ fails.push('no loops at max agitation (x goes back at '+i+')'); break; } }
    /* a frente desce além da faixa: a emenda de baixo não mostra a camada clara */
    { const ys=el.edgeFront.getAttribute('d').match(/-?[\d.]+,-?[\d.]+/g).map(s=>+s.split(',')[1]);
      if(!(Math.max(...ys)>=svgE.clientHeight+4)) fails.push('front covers the seam (max y '+Math.max(...ys)+' vs '+svgE.clientHeight+')'); }
    /* tela girada / redimensionada: o viewBox acompanha */
    svgE.style.width='70%'; dispatchEvent(new Event('resize')); await wait(80);
    if(!vbOk()) fails.push('viewBox follows width ('+(vb()?vb().width:'none')+' vs '+svgE.clientWidth+')');
    svgE.style.width=''; dispatchEvent(new Event('resize')); await wait(80);
    go(0);
  }
  if(el.edgeLine){
    go(S*.38); const hRise=el.edgeLine.getBBox().height;
    go(S); const hCalm=el.edgeLine.getBBox().height;
    if(!(hRise>hCalm*1.3)) fails.push('wave not livelier while rising ('+hRise.toFixed(1)+' vs '+hCalm.toFixed(1)+')');

    /* depois que o mar cobriu o Hero, rolar não redesenha a onda (nada muda nela) */
    let sets=0; const orig=el.edgeLine.setAttribute; el.edgeLine.setAttribute=function(){ sets++; return orig.apply(this,arguments); };
    go(S); sets=0; go(S+200); go(S+400); go(S+600);
    delete el.edgeLine.setAttribute;
    if(sets>0) fails.push('wave redrawn '+sets+'x after hero covered');

    /* com a faixa fora da tela (pessoa lendo os cards), a onda não é redesenhada a cada quadro (bateria do celular) */
    { go(S+vh*2); await wait(500); let n=0; const o=el.edgeLine.setAttribute;
      el.edgeLine.setAttribute=function(){ n++; return o.apply(this,arguments); };
      await wait(400); delete el.edgeLine.setAttribute;
      if(n>0) fails.push('wave redrawn '+n+'x per 400ms while off screen');
      go(0); await wait(500); n=0; el.edgeLine.setAttribute=function(){ n++; return o.apply(this,arguments); };
      await wait(300); delete el.edgeLine.setAttribute;
      if(n===0) fails.push('wave not animating again back on screen'); }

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
  done();
})();
