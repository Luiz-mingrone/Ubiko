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
  const FOAM='#FFFFFF';
  const PINK_CHANCE=1/20;   /* um a cada 20 golfinhos é rosa (boto-cor-de-rosa) */
  /* cores realistas (fora da paleta do site): golfinho-nariz-de-garrafa cinza, dorso escuro e flancos claros; boto rosado */
  const TONES={
    gray:{flank:'#B3BDC4', side:'#84919C', back:'#56636F', fin:'#5F6C78', fluke:'#55626E'},
    pink:{flank:'#F0C4C9', side:'#DE9DA8', back:'#C47A88', fin:'#C98290', fluke:'#BC7381'}
  };
  const TAIL_BEAT=650;   /* uma batida de cauda (ida ou volta) */

  function el(tag,attrs){ const e=document.createElementNS(NS,tag); for(const k in attrs) e.setAttribute(k,attrs[k]); return e; }

  /* gradientes e desfoque da sombra, uma vez por <svg> */
  function ensureDefs(svg){
    if(!svg || svg.querySelector('#dolphinShadowBlur')) return;
    const defs=el('defs',{});
    for(const k in TONES){
      const t=TONES[k], lg=el('linearGradient',{id:'dolphinBody-'+k,x1:0,y1:0,x2:0,y2:1});
      [[0,t.flank],[.28,t.side],[.5,t.back],[.72,t.side],[1,t.flank]].forEach(([o,c])=>lg.appendChild(el('stop',{offset:o,'stop-color':c})));
      defs.appendChild(lg);
    }
    const f=el('filter',{id:'dolphinShadowBlur',x:'-30%',y:'-60%',width:'160%',height:'220%'});
    f.appendChild(el('feGaussianBlur',{stdDeviation:1.8}));
    defs.appendChild(f);
    svg.insertBefore(defs,svg.firstChild);
  }

  /* golfinho visto de cima, apontando para +x (bico em x=28, ponta da cauda em x=-26, ~54 x 24 com as nadadeiras):
     bico curto, melão, corpo fusiforme, peitorais varridas para trás, barbatana dorsal vista de cima como uma lâmina escura,
     cauda em meia-lua (em .fluke, articulada na raiz para bater), sombra desfocada embaixo d'água */
  const BODY='M28,0 C28,-1.3 26,-2 23.5,-2.4 C21.5,-4.6 17,-6.2 10,-6.6 C2,-7 -6,-5.4 -12,-3 C-15,-2 -17,-1.6 -18,-1.4 L-18,1.4 C-17,1.6 -15,2 -12,3 C-6,5.4 2,7 10,6.6 C17,6.2 21.5,4.6 23.5,2.4 C26,2 28,1.3 28,0Z';
  function buildDolphin(pink=false){
    const t=TONES[pink?'pink':'gray'];
    const g=el('g',{class:pink?'dolphin pink':'dolphin'});
    const shadow=el('g',{transform:'translate(2.5,3.5) scale(1.04)',opacity:.32,filter:'url(#dolphinShadowBlur)'});
    shadow.appendChild(el('path',{d:BODY,fill:'#06243A'}));
    g.appendChild(shadow);
    g.appendChild(el('path',{class:'pecs',fill:t.fin,d:'M11,-5.8 C9,-8.5 6,-10.8 2.5,-11.6 C3.4,-9.4 4.6,-7.4 6,-6.4Z M11,5.8 C9,8.5 6,10.8 2.5,11.6 C3.4,9.4 4.6,7.4 6,6.4Z'}));
    const tail=el('g',{transform:'translate(-17,0)'}), fluke=el('g',{class:'fluke'});
    fluke.appendChild(el('path',{fill:t.fluke,d:'M1,-1.3 C-0.5,-5 -2.5,-9 -5.8,-12 C-6.6,-12.6 -7.6,-12 -7.3,-11 C-6.2,-7.5 -5.6,-3.5 -6,-0.9 L-4.8,0 L-6,0.9 C-5.6,3.5 -6.2,7.5 -7.3,11 C-7.6,12 -6.6,12.6 -5.8,12 C-2.5,9 -0.5,5 1,1.3Z'}));
    tail.appendChild(fluke); g.appendChild(tail);
    g.appendChild(el('path',{class:'body',d:BODY,fill:`url(#dolphinBody-${pink?'pink':'gray'})`}));
    g.appendChild(el('path',{fill:t.back,opacity:.9,d:'M7,0 C4,-1.3 -1,-1.6 -4.5,-0.7 C-1,0.3 3,0.4 7,0Z'}));   /* barbatana dorsal */
    g.appendChild(el('ellipse',{cx:6,cy:-2.4,rx:7,ry:.8,fill:'#FFFFFF',opacity:.15}));                  /* brilho da pele molhada */
    g.appendChild(el('ellipse',{cx:15.5,cy:0,rx:.9,ry:.45,fill:'#2B343C',opacity:.6}));                   /* espiráculo */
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
    layer.appendChild(wrap); ensureDefs(layer.ownerSVGElement);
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
        /* cauda batendo enquanto nada (gira na raiz, que é a origem do grupo .fluke) */
        const fl=d.querySelector('.fluke'); fl.style.transformOrigin='0px 0px';
        anims.push(fl.animate([{transform:'rotate(-9deg)'},{transform:'rotate(9deg)'}],
          {duration:TAIL_BEAT,delay,iterations:Math.round(DUR/TAIL_BEAT),direction:'alternate',easing:'ease-in-out'}));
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
