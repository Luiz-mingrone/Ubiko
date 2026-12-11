/* Golfinhos vistos de cima: de tempos em tempos um grupo pequeno sobe à superfície,
   nada um trecho curto e mergulha de novo. Tudo em unidades do mapa (viewBox do #map). */
(function(){
  const MARGIN=60;   /* distância mínima até a borda da área visível */
  const CLEAR=90;    /* folga mínima até qualquer coisa a evitar (barco, marcas, cards, título) */

  /* intervalo até a próxima aparição: 7 a 15 s */
  function nextDelay(rand){ return 7000+rand()*8000; }

  /* quantos golfinhos no grupo: 1 (50%), 2 (35%), 3 (15%) */
  function podSize(rand){ const r=rand(); return r<.5?1:r<.85?2:3; }

  /* distância de um ponto até um item a evitar: círculo {x,y,r} ou retângulo {x0,y0,x1,y1} */
  function distTo(p,a){
    if('r' in a) return Math.hypot(p.x-a.x,p.y-a.y)-a.r;
    const dx=Math.max(a.x0-p.x,0,p.x-a.x1), dy=Math.max(a.y0-p.y,0,p.y-a.y1);
    return Math.hypot(dx,dy);
  }

  /* sorteia um ponto livre dentro da área visível; null se não achar em `tries` tentativas */
  function pickSpot(view,avoid,rand,tries=20){
    const w=view.x1-view.x0-2*MARGIN, h=view.y1-view.y0-2*MARGIN;
    if(w<=0||h<=0) return null;
    for(let i=0;i<tries;i++){
      const p={x:view.x0+MARGIN+rand()*w, y:view.y0+MARGIN+rand()*h, angle:rand()*360};
      if(avoid.every(a=>distTo(p,a)>CLEAR)) return p;
    }
    return null;
  }

  const NS='http://www.w3.org/2000/svg';
  const DUR=2600, FOLLOW_DELAY=220, SWIM=60, RIPPLE_MS=700;
  const COLOR='#FFFFFF', FOAM='#F2E1BB';
  const PINK='#E88DB4', PINK_CHANCE=1/20;   /* um a cada 20 golfinhos é rosa (boto-cor-de-rosa) */

  function el(tag,attrs){ const e=document.createElementNS(NS,tag); for(const k in attrs) e.setAttribute(k,attrs[k]); return e; }

  /* golfinho visto de cima, apontando para +x: corpo em gota (46 x 12), nadadeiras peitorais e cauda em "V" */
  function buildDolphin(pink=false){
    const g=el('g',{class:pink?'dolphin pink':'dolphin',fill:pink?PINK:COLOR});
    g.appendChild(el('path',{d:'M23,0 C20,-3 14,-6 4,-6 C-8,-6 -16,-3 -20,-1 L-20,1 C-16,3 -8,6 4,6 C14,6 20,3 23,0Z'}));
    g.appendChild(el('path',{d:'M7,-5 L-1,-12 L-4,-5Z M7,5 L-1,12 L-4,5Z'}));
    g.appendChild(el('path',{d:'M-19,0 L-28,-8 L-24,0 L-28,8Z'}));
    return g;
  }

  /* anel de espuma que se abre e some */
  /* fill 'forwards' (e não 'both'): durante o atraso o anel fica invisível em vez de já mostrar o primeiro quadro */
  function ripple(parent,x,y,delay,anims,cls){
    const c=el('circle',{class:cls,cx:x,cy:y,r:34,fill:'none',stroke:FOAM,'stroke-width':1.5,'vector-effect':'non-scaling-stroke'});
    c.style.transformBox='fill-box'; c.style.transformOrigin='center'; c.style.opacity=0;
    parent.appendChild(c);
    anims.push(c.animate([{transform:'scale(.18)',opacity:.45},{transform:'scale(1)',opacity:0}],
      {duration:RIPPLE_MS,delay,easing:'ease-out',fill:'forwards'}));
  }

  /* uma aparição: `count` golfinhos sobem, nadam SWIM unidades na direção spot.angle e mergulham.
     Remove sempre tudo o que criou, mesmo se a animação for cancelada. */
  async function surface(layer,spot,count,rand=Math.random){
    const wrap=el('g',{transform:`translate(${spot.x},${spot.y}) rotate(${spot.angle})`});
    layer.appendChild(wrap);
    const anims=[];
    try{
      for(let i=0;i<count;i++){
        const ox=i?-28:0, oy=i?(i%2?18:-18):0, delay=i*FOLLOW_DELAY;
        const pos=el('g',{transform:`translate(${ox},${oy})`});
        const d=buildDolphin(rand()<PINK_CHANCE);
        d.style.transformBox='fill-box'; d.style.transformOrigin='center'; d.style.opacity=0;
        pos.appendChild(d); wrap.appendChild(pos);
        anims.push(d.animate([
          {transform:'translate(0px,0px) scale(.7)',opacity:0},
          {transform:`translate(${SWIM*.17}px,0px) scale(1)`,opacity:.85,offset:.25},
          {transform:`translate(${SWIM*.8}px,0px) scale(1)`,opacity:.85,offset:.7},
          {transform:`translate(${SWIM}px,0px) scale(.75)`,opacity:0}
        ],{duration:DUR,delay,easing:'ease-in-out',fill:'both'}));
        ripple(pos,0,0,delay,anims,'ripple-rise');                     /* ao subir */
        ripple(pos,SWIM*.85,0,delay+DUR*.7,anims,'ripple-dive');       /* ao mergulhar */
      }
      await Promise.all(anims.map(a=>a.finished));
    } finally {
      wrap.remove();
    }
  }

  /* agendador: no máximo um timer pendente e um grupo na tela */
  function start({layer,getView,getAvoid,isPaused,rand=Math.random}){
    if(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)
      return {stop(){}, spawnNow(){}};
    let timer=null, busy=false, stopped=false;
    function schedule(ms){ clearTimeout(timer); timer=stopped?null:setTimeout(fire,ms); }
    function fire(){
      if(stopped||busy) return;
      if(isPaused()) return schedule(1500);
      const spot=pickSpot(getView(),getAvoid(),rand);
      if(!spot) return schedule(1500);
      busy=true; clearTimeout(timer); timer=null;
      surface(layer,spot,podSize(rand),rand).catch(()=>{}).finally(()=>{ busy=false; schedule(nextDelay(rand)); });
    }
    schedule(nextDelay(rand));
    return {
      stop(){ stopped=true; clearTimeout(timer); timer=null; },
      spawnNow(){ fire(); }
    };
  }

  window.Golfinhos={MARGIN,CLEAR,PINK_CHANCE,nextDelay,podSize,pickSpot,buildDolphin,surface,start};
})();
