/* Teste da rota do barco. Rode na página (site-tela-cheia.html) carregando este arquivo.
   Resultado em window.__rota = {pass, fails, hits, stops, end, hscroll, shape}. */
(async function(){
  const sc=document.getElementById('scr'), boat=document.getElementById('boat'), cards=[...document.querySelectorAll('.card')];
  const route=document.getElementById('route'), L=route.getTotalLength();
  const max=sc.scrollHeight-sc.clientHeight, hits=[], stops=[], fails=[];
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  /* sem transição: senão o card é medido na posição inicial da animação (24px abaixo) e o teste passa sem querer */
  const noAnim=document.createElement('style'); noAnim.textContent='.card{transition:none!important}'; document.head.appendChild(noAnim);

  /* ---- formato da rota (unidades do mapa) ---- */
  const STEP=5, pts=[];
  for(let l=0;l<=L-80;l+=STEP){ const p=route.getPointAtLength(l); pts.push([p.x,p.y]); }
  const head=[]; for(let i=1;i<pts.length;i++) head.push(Math.atan2(pts[i][1]-pts[i-1][1],pts[i][0]-pts[i-1][0])*180/Math.PI);
  const dAng=(a,b)=>{let d=Math.abs(a-b)%360; return d>180?360-d:d;};
  let maxTurnDeg=0; for(let i=1;i<head.length;i++) maxTurnDeg=Math.max(maxTurnDeg,dAng(head[i],head[i-1]));
  /* trecho reto: >=120 unidades em que a direção varia menos de 0,5° */
  let straightRuns=0; const RUN=Math.round(120/STEP);
  for(let i=0;i+RUN<head.length;){
    let lo=head[i],hi=head[i],ok=true;
    for(let j=i;j<=i+RUN;j++){ lo=Math.min(lo,head[j]); hi=Math.max(hi,head[j]); if(hi-lo>=.5){ok=false;break;} }
    if(ok){ straightRuns++; i+=RUN; } else i++;
  }
  const xs=pts.map(p=>p[0]), xRange=[Math.round(Math.min(...xs)),Math.round(Math.max(...xs))];
  /* cada marca é o ponto mais externo do seu arco */
  let tipsOutermost=true;
  document.querySelectorAll('.pin .dot').forEach(d=>{
    const cx=+d.getAttribute('cx'), cy=+d.getAttribute('cy'), left=cx<500;
    const near=pts.some(p=>Math.hypot(p[0]-cx,p[1]-cy)<=3);
    const out=pts.some(p=>Math.abs(p[1]-cy)<=400 && (left ? p[0]<cx-3 : p[0]>cx+3));
    if(!near||out) tipsOutermost=false;
  });
  const shape={straightRuns,maxTurnDeg:+maxTurnDeg.toFixed(2),xRange,tipsOutermost};
  if(straightRuns!==0) fails.push('straightRuns '+straightRuns);
  if(maxTurnDeg>2.5) fails.push('maxTurnDeg '+shape.maxTurnDeg);
  if(xRange[0]<150||xRange[1]>850) fails.push('xRange '+xRange);
  if(!tipsOutermost) fails.push('tipsOutermost');

  /* ---- barco x cards ao longo da rolagem ---- */
  let multi=0, labelHits=0;
  const labels=[...document.querySelectorAll('.isle-roll')];
  for(let t=0;t<=max;t+=40){
    sc.scrollTop=t; up();
    const b=boat.getBoundingClientRect();
    if(cards.filter(c=>c.classList.contains('show')).length>1) multi++;
    labels.forEach(l=>{ if(!l.classList.contains('on')) return; const r=l.getBoundingClientRect();
      if(r.bottom<0||r.top>sc.clientHeight) return;
      if(!(b.right<r.left||b.left>r.right||b.bottom<r.top||b.top>r.bottom)) labelHits++; });
    cards.forEach((c,i)=>{
      if(G.mobile || !c.classList.contains('show')) return;   /* celular: o barco pode passar por baixo do painel (pedido do cliente) */
      const r=c.getBoundingClientRect();
      if(r.bottom<0||r.top>sc.clientHeight) return;
      if(!(b.right<r.left||b.left>r.right||b.bottom<r.top||b.top>r.bottom)) hits.push({card:i+1,scroll:t});
    });
  }
  if(multi) fails.push('more than one card open at '+multi+' scroll steps');
  if(labelHits) fails.push('boat over a visible island name '+labelHits);
  if(hits.length) fails.push('hits '+hits.length+' first '+JSON.stringify(hits[0]));

  /* ---- paradas: barco na marca e card inteiro na tela ---- */
  const vh=sc.clientHeight, sea=document.getElementById('sea');
  for(const [i,c] of cards.entries()){
    sc.scrollTop=(+c.dataset.y)*G.k-vh*(G.mobile?.34:.5)+sea.offsetTop+G.mapTop; up();
    const pin=document.querySelectorAll('.pin .dot')[i].getBoundingClientRect(), b=boat.getBoundingClientRect(), r=c.getBoundingClientRect();
    const s={boatOnPin:Math.round(Math.hypot((b.left+b.right)/2-(pin.left+pin.right)/2,(b.top+b.bottom)/2-(pin.top+pin.bottom)/2)),
      cardInView:r.top>=0&&r.bottom<=vh, cardH:Math.round(r.height),
      onlyThis:cards.every((x,j)=>x.classList.contains('show')===(j===i)) && !labels[i].classList.contains('on')};
    if(!s.onlyThis) fails.push('stop '+(i+1)+': wrong card open');
    stops.push(s);
    if(s.boatOnPin>2||!s.cardInView) fails.push('stop '+(i+1)+' '+JSON.stringify(s));
  }

  /* ---- fim: barco na areia ---- */
  sc.scrollTop=max; up(); await wait(50);
  const b=boat.getBoundingClientRect(), sh=document.querySelector('.shore').getBoundingClientRect();
  const end=[Math.round(b.top),Math.round(b.bottom),'shore',Math.round(sh.top),Math.round(sh.bottom)];
  if(b.bottom<sh.top) fails.push('end not on sand '+end);
  const hscroll=document.documentElement.scrollWidth>innerWidth||sc.scrollWidth>sc.clientWidth;
  if(hscroll) fails.push('hscroll');

  noAnim.remove();
  window.__rota={pass:fails.length===0,fails,hits:hits.length,stops,end,hscroll,shape};
})();
