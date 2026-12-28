/* Teste dos caranguejos na areia. Rode na página carregando este arquivo.
   Resultado em window.__crabs = {pass, fails, moved, walkedSideways}. */
(async function(){
  const fails=[], wait=ms=>new Promise(r=>setTimeout(r,ms));
  const sc=document.getElementById('scr');
  sc.scrollTop=sc.scrollHeight; if(window.up) up(); await wait(600);
  const K=window.Caranguejos;
  if(!K){ window.__crabs={pass:false,fails:['window.Caranguejos missing']}; return; }
  const crabs=K.crabs;
  if(crabs.length!==5) fails.push('expected 5 crabs, found '+crabs.length);
  /* largura: 30 a 40 px no computador, 15% menor no tablet e 32% menor no celular */
  const k=innerWidth<600?.68:innerWidth<820?.85:1;
  crabs.forEach((c,i)=>{ if(c.w<30*k-.1||c.w>40*k+.1) fails.push('crab '+(i+1)+' width '+c.w.toFixed(1)); });
  const start=crabs.map(c=>[c.x,c.y]);
  let overlap=0, outside=0, sideways=0, steps=0;
  for(let i=0;i<40;i++){
    await wait(100);
    const obs=K.obstacles().filter(o=>!o.boat), b=K.box.getBoundingClientRect();
    crabs.forEach(c=>{
      if(c.x<0) return;
      const r=c.el.getBoundingClientRect(), cx=(r.left+r.right)/2-b.left, cy=(r.top+r.bottom)/2-b.top;
      /* o texto (com folga) nunca fica sob o corpo do caranguejo */
      if(obs.some(o=>cx>o.x0+6&&cx<o.x1-6&&cy>o.y0+6&&cy<o.y1-6)) overlap++;
      if(cx<0||cx>b.width||cy<0||cy>b.height) outside++;
      if(c.state==='walk'){ steps++;
        /* anda de lado: direção do movimento quase na horizontal do corpo */
        const head=Math.atan2(c.ty-c.y,c.tx-c.x)*180/Math.PI, d=Math.abs(((head-c.rot)%180+270)%180-90);
        if(d<35) sideways++;
      }
    });
  }
  /* 6 patas e 2 garras visíveis (nenhuma classe da página pode esconder partes do caranguejo) */
  crabs.forEach((c,i)=>{
    const legs=[...c.el.querySelectorAll('svg path')].filter(p=>p.closest('g[class^="crab-leg"]'));
    const shown=legs.filter(p=>{ const r=p.getBoundingClientRect(); return r.width>0&&r.height>0; }).length;
    if(shown!==6) fails.push('crab '+(i+1)+' shows '+shown+' legs');
    if(c.el.querySelectorAll('ellipse').length<3) fails.push('crab '+(i+1)+' claws');
  });
  /* perto do mar: pelo menos 2 na faixa entre a areia e o começo do texto */
  {
    const obs=K.obstacles().filter(o=>!o.boat), top=Math.min(...obs.map(o=>o.y0));
    const nearSea=crabs.filter(c=>c.x>=0&&c.y<=top).length;
    if(nearSea<2) fails.push('only '+nearSea+' crabs near the sea');
    window.__crabsNearSea=nearSea;
  }
  const moved=crabs.filter((c,i)=>Math.hypot(c.x-start[i][0],c.y-start[i][1])>5).length;
  if(moved<3) fails.push('only '+moved+' crabs moved in 4s');
  if(overlap) fails.push('crab over text '+overlap);
  if(outside) fails.push('crab outside sand '+outside);
  if(steps&&sideways/steps<.95) fails.push('not walking sideways '+sideways+'/'+steps);
  /* camadas: nada da página (faixa de areia, blocos) pode ficar por cima de um caranguejo,
     nem na beira da areia, onde a faixa .shore se sobrepõe */
  const shore=document.querySelector('.shore'), b=K.box.getBoundingClientRect(), probe=crabs[0];
  const old=[probe.x,probe.y,probe.state]; probe.state='pause'; probe.t=99;
  shore.style.pointerEvents='auto'; probe.el.style.pointerEvents='auto';
  let covered=0;
  for(const [fx,fy] of [[.3,0],[.5,0],[.7,0],[.5,.5]]){
    probe.x=b.width*fx; probe.y=probe.r+8+(b.height-2*probe.r-16)*fy;
    probe.el.style.transform=`translate(${probe.x-probe.w/2}px,${probe.y-probe.h/2}px) rotate(${probe.rot}deg)`;
    const r=probe.el.getBoundingClientRect(), hit=document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2);
    if(!probe.el.contains(hit)) covered++;
  }
  shore.style.pointerEvents=''; probe.el.style.pointerEvents=''; [probe.x,probe.y]=old; probe.state='pause'; probe.t=.5;
  if(covered) fails.push('crab covered by another layer at '+covered+' spots');
  if(document.documentElement.scrollWidth>innerWidth||sc.scrollWidth>sc.clientWidth) fails.push('hscroll');
  window.__crabs={pass:fails.length===0,fails,moved,walkedSideways:sideways+'/'+steps};
})();
