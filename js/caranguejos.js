/* Caranguejos na areia do bloco final: 5 caranguejos vistos de cima andando de lado.
   Comportamento de caranguejo: anda de lado (esquerda/direita), para, às vezes levanta as garras,
   gira um pouco no lugar e de vez em quando dá uma corridinha. Desviam do texto, do botão,
   uns dos outros e do barco (se o barco chegar perto, saem correndo). */
(function(){
  const N=5;
  const BODY='#B4553C', DARK='#7C3326', EYE='#220C10';
  const PAD=14;                 /* folga em volta do texto e do botão */
  const WALK=[32,58], DASH=[115,160];   /* px por segundo */
  const TURN=140;               /* graus por segundo ao girar */
  const AVOID='.eyebrow, h3, p, .btn, .info > div';

  const leg=(d,x)=>`<path d="${d.replace(/(-?\d+(?:\.\d+)?),/g,(m,n)=>(x*n)+',')}"/>`;
  const L1='M7,-3.5 L13,-7 L17,-4', L2='M8.5,0 L15,-1 L19,3', L3='M7.5,3.5 L13,6 L15.5,10.5';
  /* classes com prefixo crab-: ".lb" já é o visualizador de fotos e escondia as patas */
  const claw=s=>`<g class="${s>0?'crab-claw-r':'crab-claw-l'}"><path d="M${5*s},-5.5 L${9*s},-11" stroke="${DARK}" stroke-width="2" stroke-linecap="round"/>`+
    `<ellipse cx="${10.5*s}" cy="-13.5" rx="3.8" ry="2.9" transform="rotate(${-30*s} ${10.5*s} -13.5)" fill="${BODY}" stroke="${DARK}" stroke-width=".8"/>`+
    `<path d="M${9*s},-15.5 L${11.5*s},-13" stroke="${DARK}" stroke-width=".8" stroke-linecap="round"/></g>`;
  const SVG=`<svg viewBox="-22 -18 44 36" aria-hidden="true">
    <ellipse cx="1.5" cy="2.5" rx="11" ry="8" fill="${EYE}" opacity=".13"/>
    <g fill="none" stroke="${DARK}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <g class="crab-leg-a">${leg(L1,1)}${leg(L3,1)}${leg(L2,-1)}</g>
      <g class="crab-leg-b">${leg(L1,-1)}${leg(L3,-1)}${leg(L2,1)}</g>
    </g>
    ${claw(1)}${claw(-1)}
    <g stroke="${DARK}" stroke-width="1" stroke-linecap="round"><path d="M-3,-6 L-3.6,-8.6"/><path d="M3,-6 L3.6,-8.6"/></g>
    <ellipse rx="10" ry="7.2" fill="${BODY}"/>
    <path d="M-6,-1.5 Q0,-4.8 6,-1.5" fill="none" stroke="${DARK}" stroke-width=".9" opacity=".45"/>
    <circle cx="-3.7" cy="-9.2" r="1.35" fill="${EYE}"/><circle cx="3.7" cy="-9.2" r="1.35" fill="${EYE}"/>
  </svg>`;

  const CSS=`
  .crabs{position:absolute;left:0;right:0;top:calc(var(--shore,60px)*-.62);bottom:0;overflow:hidden;pointer-events:none;z-index:1}   /* acima da faixa de areia (.shore), que é posicionada e vem depois no HTML; começa na areia molhada */
  .crab{position:absolute;left:0;top:0;transform-origin:50% 50%;will-change:transform}
  .crab svg{display:block;width:100%;height:auto;overflow:visible}
  .crab .crab-leg-a,.crab .crab-leg-b{transform-origin:0 0}
  .crab.walk .crab-leg-a{animation:crabLeg var(--step,.16s) ease-in-out infinite alternate}
  .crab.walk .crab-leg-b{animation:crabLeg var(--step,.16s) ease-in-out infinite alternate-reverse}
  @keyframes crabLeg{from{transform:rotate(-7deg)}to{transform:rotate(7deg)}}
  .crab .crab-claw-l,.crab .crab-claw-r{transform-origin:0 -4px;transition:transform .22s ease-out}
  .crab.wave .crab-claw-r{transform:rotate(-16deg) translateY(-1.5px)}
  .crab.wave .crab-claw-l{transform:rotate(16deg) translateY(-1.5px)}`;

  const rand=(a,b)=>a+Math.random()*(b-a);
  const norm=a=>((a%360)+540)%360-180;      /* -180..180 */

  function init(){
    const dock=document.querySelector('.dock'); if(!dock) return;
    const st=document.createElement('style'); st.textContent=CSS; document.head.appendChild(st);
    const box=document.createElement('div'); box.className='crabs'; box.setAttribute('aria-hidden','true');
    dock.prepend(box);
    const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
    /* tamanho por tela: celular 68%, tablet 85%, computador 100% */
    const scale=matchMedia('(max-width:599px)').matches?.68:matchMedia('(max-width:819px)').matches?.85:1;

    const crabs=[];
    for(let i=0;i<N;i++){
      const el=document.createElement('div'); el.className='crab'; el.innerHTML=SVG; box.appendChild(el);
      const w=rand(30,40)*scale;
      el.style.width=w+'px';
      /* sea: os 2 primeiros preferem a faixa entre o mar e o texto; os outros 3 andam soltos pela areia */
      crabs.push({el,w,h:w*36/44,r:w*.5,x:-99,y:-99,rot:rand(-20,20),state:'pause',t:rand(.2,2),tx:0,ty:0,trot:0,speed:0,check:0,sea:i<2});
    }

    /* obstáculos em px relativos à caixa dos caranguejos */
    let W=0,H=0,obs=[];
    function measure(){
      const b=box.getBoundingClientRect(); W=b.width; H=b.height;
      obs=[...dock.querySelectorAll(AVOID)].map(e=>e.getBoundingClientRect()).filter(r=>r.width&&r.height)
        .map(r=>({x0:r.left-b.left-PAD,y0:r.top-b.top-PAD,x1:r.right-b.left+PAD,y1:r.bottom-b.top+PAD}));
      const boat=document.getElementById('boat');
      if(boat){ const r=boat.getBoundingClientRect(); if(r.width) obs.push({x0:r.left-b.left-12,y0:r.top-b.top-12,x1:r.right-b.left+12,y1:r.bottom-b.top+12,boat:true}); }
    }
    const distRect=(x,y,a)=>Math.hypot(Math.max(a.x0-x,0,x-a.x1),Math.max(a.y0-y,0,y-a.y1));
    function free(x,y,c){
      if(x<c.r+2||x>W-c.r-2||y<c.r+6||y>H-c.r-6) return false;
      return obs.every(a=>distRect(x,y,a)>c.r*.8);
    }
    function clearOfOthers(x,y,c){ return crabs.every(o=>o===c||Math.hypot(o.x-x,o.y-y)>(o.r+c.r)*1.1&&Math.hypot(o.tx-x,o.ty-y)>(o.r+c.r)*1.1); }
    function pathFree(c,x,y){
      const n=Math.ceil(Math.hypot(x-c.x,y-c.y)/8);
      for(let i=1;i<=n;i++){ const t=i/n; if(!free(c.x+(x-c.x)*t,c.y+(y-c.y)*t,c)) return false; }
      return true;
    }
    /* faixa perto do mar: do topo da areia até o começo do texto */
    function bandY(c){
      const top=Math.min(...obs.filter(o=>!o.boat).map(o=>o.y0),H);
      return top>c.r*2+14?top-c.r:H*.3;
    }
    function place(c){
      for(let i=0;i<300;i++){
        const x=rand(0,W), y=c.sea&&i<200?rand(0,bandY(c)):rand(0,H);
        if(free(x,y,c)&&clearOfOthers(x,y,c)){ c.x=c.tx=x; c.y=c.ty=y; return true; }
      }
      c.x=c.y=-99; return false;
    }
    /* anda de lado: escolhe para onde ir (quase sempre na horizontal, de frente para o mar);
       o corpo gira só o necessário para o movimento ficar de lado */
    function pickTarget(c,flee){
      const band=bandY(c);
      for(let i=0;i<60;i++){
        const wantUp=c.sea&&c.y>band&&i<30;     /* longe do mar: volta subindo */
        let deg;
        if(wantUp) deg=-90+rand(-55,55);
        else if(!flee&&Math.random()<(c.sea?.06:.22)) deg=rand(-180,180);
        else deg=(Math.random()<.5?0:180)+rand(-28,28);
        const ang=deg*Math.PI/180, d=flee?rand(70,150):rand(35,170);
        const x=c.x+Math.cos(ang)*d, y=c.y+Math.sin(ang)*d;
        if(!free(x,y,c)||!clearOfOthers(x,y,c)) continue;
        if(!flee&&!pathFree(c,x,y)) continue;
        if(c.sea&&!flee&&c.y<=band&&y>band&&i<45) continue;   /* já perto do mar: fica na faixa */
        const head=Math.atan2(y-c.y,x-c.x)*180/Math.PI;
        const a=norm(head-c.rot), b=norm(head+180-c.rot);
        c.trot=c.rot+(Math.abs(a)<Math.abs(b)?a:b);
        c.tx=x; c.ty=y;
        const dash=flee||Math.random()<.2;
        c.speed=dash?rand(...DASH):rand(...WALK);
        c.el.style.setProperty('--step',(dash?.08:rand(.13,.18))+'s');
        c.state=Math.abs(c.trot-c.rot)>2?'turn':'walk';
        c.el.classList.add('walk'); c.el.classList.remove('wave');
        return true;
      }
      return false;
    }
    function rest(c){
      c.state='pause'; c.t=Math.random()<.25?rand(2,4.5):rand(.4,1.8);
      c.el.classList.remove('walk');
      c.el.classList.toggle('wave',Math.random()<.22);
      /* às vezes gira um pouco no lugar antes de sair */
      if(Math.random()<.2){ c.trot=c.rot+rand(-60,60); c.state='spin'; c.el.classList.add('walk'); c.el.style.setProperty('--step','.14s'); }
    }
    const draw=c=>{ c.el.style.transform=`translate(${c.x-c.w/2}px,${c.y-c.h/2}px) rotate(${c.rot}deg)`; c.el.style.visibility=c.x<0?'hidden':''; };

    function step(c,dt){
      if(c.x<0){ if(!place(c)) return; }
      c.check-=dt;
      if(c.check<=0){ c.check=.4;
        if(!free(c.x,c.y,c)){            /* texto mudou de lugar, ou o barco chegou: sai correndo */
          if(!pickTarget(c,true)) place(c);
          return;
        }
      }
      if(c.state==='pause'){ c.t-=dt; if(c.t<=0){ c.el.classList.remove('wave'); if(!pickTarget(c,false)){ c.t=.8; } } return; }
      if(c.state==='turn'||c.state==='spin'){
        const d=c.trot-c.rot, s=Math.sign(d)*Math.min(Math.abs(d),TURN*dt); c.rot+=s;
        if(Math.abs(c.trot-c.rot)<.5){ c.rot=c.trot; if(c.state==='turn') c.state='walk'; else { c.state='pause'; c.t=rand(.3,1); c.el.classList.remove('walk'); } }
        return;
      }
      /* walk: arranca, anda e freia perto do alvo, com um leve vaivém */
      const dx=c.tx-c.x, dy=c.ty-c.y, d=Math.hypot(dx,dy);
      const v=c.speed*Math.min(1,.35+d/30);
      if(d<=v*dt){ c.x=c.tx; c.y=c.ty; rest(c); return; }
      c.x+=dx/d*v*dt; c.y+=dy/d*v*dt;
    }

    measure(); crabs.forEach(place); crabs.forEach(draw);
    if(reduce){ window.Caranguejos={crabs,box,obstacles:()=>(measure(),obs)}; return; }

    let on=false, last=0, raf=0, mt=0;
    function frame(ts){
      const dt=Math.min(.05,(ts-(last||ts))/1000); last=ts;
      mt-=dt; if(mt<=0){ measure(); mt=.25; }
      crabs.forEach(c=>{ step(c,dt); draw(c); });
      raf=on?requestAnimationFrame(frame):0;
    }
    function setOn(v){ v=v&&!document.hidden; if(v===on) return; on=v; last=0; if(on&&!raf) raf=requestAnimationFrame(frame); }
    let visible=false;
    new IntersectionObserver(e=>{ visible=e[0].isIntersecting; setOn(visible); },{rootMargin:'100px'}).observe(box);
    document.addEventListener('visibilitychange',()=>setOn(visible));
    new ResizeObserver(()=>{ measure(); crabs.forEach(c=>{ if(!free(c.x,c.y,c)) place(c); draw(c); }); }).observe(box);
    window.Caranguejos={crabs,box,obstacles:()=>(measure(),obs)};
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
})();
