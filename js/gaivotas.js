/* Gaivotas vistas de cima: de tempos em tempos (menos que os golfinhos) um bando pequeno
   atravessa o mar de um lado a outro, em um ângulo sorteado, com a sombra no mar.
   Tudo em unidades do mapa (viewBox do #map). */
(function(){
  const CLEAR=40;       /* folga mínima entre a trajetória e o que deve ser evitado (cards, rolos, título) */
  const EDGE=90;        /* começa e termina fora da área visível */
  const TILT=30;        /* desvio máximo da horizontal, em graus */
  const SPEED=[144,204];/* unidades do mapa por segundo (+20% sobre 120-170) */
  const FLAP_MS=1700;   /* ciclo da asa: duas batidas e um planeio */
  const SHADOW={x:18,y:26};
  const BODY='#FBF7EF', TIP='#13213D', SHADE='#13213D';
  const NS='http://www.w3.org/2000/svg';

  /* intervalo até o próximo bando: 16 a 30 s (golfinhos: 7 a 15 s) */
  function nextDelay(rand){ return 16000+rand()*14000; }

  /* quantas gaivotas: 1 (45%), 2 (35%), 3 (20%) */
  function flockSize(rand){ const r=rand(); return r<.45?1:r<.8?2:3; }

  function distTo(p,a){
    if('r' in a) return Math.hypot(p.x-a.x,p.y-a.y)-a.r;
    const dx=Math.max(a.x0-p.x,0,p.x-a.x1), dy=Math.max(a.y0-p.y,0,p.y-a.y1);
    return Math.hypot(dx,dy);
  }
  /* menor distância entre o segmento p0-p1 e um item a evitar (amostrado a cada 15 unidades) */
  function segDist(p0,p1,a){
    const n=Math.max(2,Math.ceil(Math.hypot(p1.x-p0.x,p1.y-p0.y)/15));
    let m=Infinity;
    for(let i=0;i<=n;i++){ const t=i/n; m=Math.min(m,distTo({x:p0.x+(p1.x-p0.x)*t,y:p0.y+(p1.y-p0.y)*t},a)); }
    return m;
  }

  /* sorteia a travessia: lado de entrada, altura e ângulo. null se nada passar livre */
  function pickPath(view,avoid,rand,tries=24){
    const h=view.y1-view.y0, w=view.x1-view.x0;
    if(h<160||w<200) return null;
    for(let i=0;i<tries;i++){
      const tilt=(rand()*2-1)*TILT*Math.PI/180, yMid=view.y0+h*(.15+rand()*.7);
      const half=w/2+EDGE, dy=Math.tan(tilt)*half, xMid=(view.x0+view.x1)/2;
      let p0={x:xMid-half,y:yMid-dy}, p1={x:xMid+half,y:yMid+dy};
      if(rand()<.5) [p0,p1]=[p1,p0];
      /* o meio da travessia precisa ficar dentro da tela; as pontas podem sair por cima/baixo */
      if(avoid.every(a=>segDist(p0,p1,a)>CLEAR))
        return {p0,p1,angle:Math.atan2(p1.y-p0.y,p1.x-p0.x)*180/Math.PI};
    }
    return null;
  }

  function el(tag,attrs){ const e=document.createElementNS(NS,tag); for(const k in attrs) e.setAttribute(k,attrs[k]); return e; }

  /* gaivota vista de cima, bico para +x: asas longas dobradas no punho, pontas escuras */
  const WING='M5,-2 Q5,-9 2,-13 L-9,-28 Q-6,-19 -6,-12 L-5,-2Z';
  const WTIP='M-3.5,-20.5 L-9,-28 L-6.6,-19.5Z';
  function buildGull(shadow=false){
    const g=el('g',{class:shadow?'gull-shadow':'gull'});
    const wings=el('g',{class:'wings'});
    for(const s of [1,-1]){
      const w=el('g',{transform:`scale(1,${s})`});
      w.appendChild(el('path',{d:WING,fill:shadow?SHADE:BODY}));
      if(!shadow) w.appendChild(el('path',{d:WTIP,fill:TIP}));
      wings.appendChild(w);
    }
    g.appendChild(wings);
    g.appendChild(el('path',{d:'M13,0 C11,-3 4,-3.4 -6,-2.6 L-12,-1.6 L-12,1.6 L-6,2.6 C4,3.4 11,3 13,0Z',fill:shadow?SHADE:BODY}));
    return g;
  }

  /* um bando atravessa a tela. Remove tudo o que criou, mesmo se cancelado */
  async function fly(layer,path,count,rand=Math.random){
    const wrap=el('g',{class:'flock'}), shadows=el('g',{opacity:.16}), birds=el('g',{});
    wrap.appendChild(shadows); wrap.appendChild(birds); layer.appendChild(wrap);
    const {p0,p1,angle}=path, a=angle*Math.PI/180;
    const dur=Math.hypot(p1.x-p0.x,p1.y-p0.y)/(SPEED[0]+rand()*(SPEED[1]-SPEED[0]))*1000;
    const anims=[];
    /* posição no bando (em relação à líder, no sentido do voo): atrás e para os lados */
    const slots=[[0,0],[-38,30],[-62,-34]];
    try{
      for(let i=0;i<count;i++){
        const [bx,by]=slots[i], jx=(rand()-.5)*14, jy=(rand()-.5)*14;
        const ox=(bx+jx)*Math.cos(a)-(by+jy)*Math.sin(a), oy=(bx+jx)*Math.sin(a)+(by+jy)*Math.cos(a);
        const scale=.9+rand()*.2, lag=i*120;
        const phase=-rand()*FLAP_MS;
        for(const sh of [true,false]){
          const g=buildGull(sh), dx=sh?SHADOW.x:0, dy=sh?SHADOW.y:0;
          (sh?shadows:birds).appendChild(g);
          const at=p=>`translate(${p.x+ox+dx}px,${p.y+oy+dy}px) rotate(${angle}deg) scale(${scale})`;
          anims.push(g.animate([{transform:at(p0)},{transform:at(p1)}],{duration:dur,delay:lag,easing:'linear',fill:'both'}));
          /* bater de asas: a envergadura vista de cima encolhe quando a asa sobe */
          const wf=g.querySelector('.wings').animate([
            {transform:'scale(1,1)',offset:0},{transform:'scale(1,.45)',offset:.13},{transform:'scale(1,1)',offset:.26},
            {transform:'scale(1,.45)',offset:.39},{transform:'scale(1,1)',offset:.52},{transform:'scale(1,1)',offset:1}
          ],{duration:FLAP_MS,delay:phase,iterations:Infinity,easing:'ease-in-out'});
          anims[anims.length-1].finished.finally(()=>wf.cancel());
        }
      }
      await Promise.all(anims.map(x=>x.finished));
    } finally {
      wrap.remove();
    }
  }

  /* agendador: no máximo um bando na tela */
  function start({layer,getView,getAvoid,isPaused,rand=Math.random}){
    if(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)
      return {stop(){}, spawnNow(){}};
    let timer=null, busy=false, stopped=false;
    function schedule(ms){ clearTimeout(timer); timer=stopped?null:setTimeout(fire,ms); }
    function fire(){
      if(stopped||busy) return;
      if(isPaused()) return schedule(2000);
      const path=pickPath(getView(),getAvoid(),rand);
      if(!path) return schedule(2000);
      busy=true; clearTimeout(timer); timer=null;
      fly(layer,path,flockSize(rand),rand).catch(()=>{}).finally(()=>{ busy=false; schedule(nextDelay(rand)); });
    }
    schedule(5000+rand()*6000);   /* o primeiro bando vem mais cedo */
    return {
      stop(){ stopped=true; clearTimeout(timer); timer=null; },
      spawnNow(){ fire(); }
    };
  }

  window.Gaivotas={TILT,nextDelay,flockSize,pickPath,buildGull,fly,start};
})();
