/* Hero parado: depois de alguns segundos sem ninguém mexer, o título ganha uma animação curta e, em seguida,
   o botão de reserva respinga. As três do título se revezam: onda, vento e peixe. Só roda no topo da página;
   tocar, rolar ou teclar interrompe com suavidade. Quem pede menos movimento não vê nada disso. */
(function(){
  const ESPERA=6000;    /* tempo parado até a primeira animação */
  const PAUSA=12000;    /* descanso entre uma rodada e outra */
  const ORDEM=['onda','vento','peixe'];
  const NS='http://www.w3.org/2000/svg', {sin,cos,exp,PI,min,max,random,atan2,floor}=Math;
  const el=(p,t,a)=>{ const e=document.createElementNS(NS,t); set(e,a); p.appendChild(e); return e; };
  const set=(e,a)=>{ for(const k in a) e.setAttribute(k,a[k]); };
  const vai=(k,a,b)=>{ k=min(1,max(0,(k-a)/(b-a))); return k*k*(3-2*k); };   /* 0 antes de a, 1 depois de b, suave no meio */

  /* gota desenhada com a ponta para cima; gira para o lado redondo ir na frente do movimento */
  const GOTA='M0,-3.2C1.5,-.8 2.2,.5 2.2,1.5A2.2,2.2 0 0 1 -2.2,1.5C-2.2,.5 -1.5,-.8 0,-3.2Z';
  const gota=(p,q)=>({...q,e:el(p,'path',{class:'gota',d:GOTA,fill:random()<.35?'#BFE9F5':'#fff',opacity:0})});
  function cai(q,t){
    const u=t-q.a; if(u<0||u>q.vida*1.4){ set(q.e,{opacity:0}); return; }
    const vy=q.vy+q.g*u, x=q.x+q.vx*u, y=q.y+q.vy*u+q.g*u*u/2;
    set(q.e,{transform:`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(atan2(-q.vx,vy)*180/PI).toFixed(1)}) scale(${q.s.toFixed(2)})`,opacity:(.95*(1-vai(u,q.vida*.7,q.vida*1.4))).toFixed(2)});
  }

  /* ---- animações do título: recebem as medidas (m) e o desenho por cima (arte); devolvem o quadro do instante t (s).
     m: em = tamanho da letra, W = largura, topo e pe = alto e base das maiúsculas, c = centro de cada letra.
     As letras nunca mudam de cor. ---- */
  const TITULO={
    onda:{dur:2300,monta:(m,L)=>t=>L.forEach((e,i)=>{ const p=(t-i*.11)/1.45; if(p<=0||p>=1){ e.style.transform=''; return; }
      const s=sin(PI*p); e.style.transform=`translateY(${(-sin(p*2*PI)*m.em*.1375*s).toFixed(2)}px) rotate(${(-sin(p*2*PI+.8)*1.6*s).toFixed(2)}deg)`; })},
    vento:{dur:3400,monta:(m,L,arte)=>{
      const R=[.12,.42,.74].map((y,i)=>({y:m.topo+m.em*.7*y,a:i*.16,e:el(arte,'path',{fill:'none',stroke:'#fff','stroke-width':max(1.3,m.em*.012),'stroke-linecap':'round',opacity:0})}));
      L.forEach(e=>e.style.transformOrigin='50% 85%');
      return t=>{
        const fim=1-vai(t,2.6,3.4);   /* o balanço termina antes de as letras voltarem a ser texto */
        L.forEach((e,i)=>{ const p=t-i*.075-.15, v=(p<=0?0:p<.45?vai(p,0,.45):exp(-(p-.45)*1.9)*cos((p-.45)*6.5))*fim; e.style.transform=`translateX(${(v*m.em*.035).toFixed(2)}px) skewX(${(-13*v).toFixed(2)}deg)`; });
        R.forEach(q=>{ const p=(t-q.a)/1.35; if(p<=0||p>=1) return set(q.e,{opacity:0}); const X=-m.em*.7+p*(m.W+m.em*1.4); let d='';
          for(let j=0;j<=14;j++){ const x=X-m.em*.9*j/14; d+=(j?'L':'M')+x.toFixed(1)+','+(q.y+sin(x/m.em*3.2)*m.em*.05).toFixed(1); } set(q.e,{d,opacity:(.7*sin(PI*p)).toFixed(2)}); });
      }; }},
    peixe:{dur:3300,monta:(m,L,arte)=>{
      const u=m.em/100, s=u*1.15, SALTO=.72, POUSA=[1,3,6], y0=m.topo-9*s, pts=[[-m.em*.45,m.pe],...POUSA.map(i=>[m.c[i],y0]),[m.W+m.em*.45,m.pe]];   /* pula o É, por causa do acento */
      const gotas=POUSA.flatMap((i,j)=>[...Array(6)].map((_,n)=>gota(arte,{x:m.c[i],y:m.topo,vx:(n%2?1:-1)*u*(30+random()*70),vy:-u*(110+random()*90),g:u*1120,s:max(.5,u*(.6+random()*.5)),a:(j+1)*SALTO,vida:.45})));
      const g=el(arte,'g',{class:'peixe',fill:'#fff',stroke:'#154566','stroke-width':1.1,opacity:0}), rabo=el(g,'path',{d:'M-9,0L-19,-8C-16,-3 -16,3 -19,8Z'});
      el(g,'path',{d:'M15,0C9,-8.5 -4,-9 -11,-1L-11,1C-4,9 9,8.5 15,0Z'}); el(g,'path',{d:'M-2,-7C1,-13 6,-13 7,-6Z'}); el(g,'circle',{cx:8.5,cy:-1.8,r:1.5,fill:'#154566',stroke:'none'});
      return t=>{
        const j=min(3,floor(t/SALTO)), p=min(1,t/SALTO-j), a=pts[j], b=pts[j+1], alt=m.em*(j===2?.52:.36), x=a[0]+(b[0]-a[0])*p, y=a[1]+(b[1]-a[1])*p-4*alt*p*(1-p), dir=atan2(b[1]-a[1]-4*alt*(1-2*p),b[0]-a[0])*180/PI;
        set(g,{transform:`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${dir.toFixed(1)}) scale(${s.toFixed(3)})`,opacity:(vai(t,0,.18)*(1-vai(t,SALTO*4-.2,SALTO*4))).toFixed(2)});
        set(rabo,{transform:`translate(-9 0) scale(${(.75+.25*sin(t*26)).toFixed(2)} 1) translate(9 0)`});
        POUSA.forEach((i,n)=>{ const z=t-(n+1)*SALTO; L[i].style.transform=z<0||z>1.3?'':`translateY(${(m.em*.12*sin(z*11)*exp(-z*5)).toFixed(2)}px)`; });
        gotas.forEach(q=>cai(q,t));
      }; }}
  };

  /* ---- respingo do botão: ele sobe, cai depressa e bate na água; as gotas saltam na batida, parte por trás e parte pela frente.
     Depois ele afunda um pouco e boia até parar ---- */
  const RESPINGO=2100, TOPO=.4, BATE=.6, ALTURA=13, NA_FRENTE=11;   /* TOPO e BATE em segundos */
  function alturaBotao(t){
    if(t<TOPO) return -ALTURA*sin(t/TOPO*PI/2);
    if(t<BATE){ const u=(t-TOPO)/(BATE-TOPO); return -ALTURA*(1-u*u); }
    const u=t-BATE; return 8*sin(u*12)*exp(-u*4)*(1-vai(u,1,1.4));
  }
  function respingo(btn,tras,frente){
    const w=btn.offsetWidth, h=btn.offsetHeight, a=()=>BATE+random()*.09;
    /* saem da borda de baixo do botão, onde ele toca a água */
    const lados=[...Array(22)].map((_,i)=>{ const l=i%2?1:-1; return gota(tras,{x:w/2+l*w*(.27+random()*.2),y:h*.92,vx:l*(35+random()*90),vy:-(135+random()*145),g:460,s:.75+random()*.8,a:a(),vida:.85}); });
    const meio=[...Array(NA_FRENTE)].map((_,i)=>gota(frente,{x:w*(.07+.86*(i+random()*.8)/NA_FRENTE),y:h+3,vx:(random()-.5)*60,vy:-(135+random()*120),g:430,s:.95+random()*.75,a:a(),vida:.9}));
    return t=>{ btn.style.transform=`translateY(${alturaBotao(t).toFixed(2)}px)`; lados.forEach(q=>cai(q,t)); meio.forEach(q=>cai(q,t)); };
  }

  /* sc = quem rola; separa(h1) troca o texto por letras soltas e devolve a função que desfaz;
     livre() diz se o topo está à vista e desocupado */
  function start({h1,btn,sc,separa,livre}){
    const menos=matchMedia('(prefers-reduced-motion: reduce)');
    let timer=null, raf=0, desfaz=null, fazendo=null, vez=0, saindo=null;
    const agenda=ms=>{ clearTimeout(timer); timer=setTimeout(rodada,ms); };
    const rodar=(dur,f)=>new Promise(ok=>{ const t0=performance.now(); const q=ms=>{ const t=min(dur,max(0,ms-t0)); f(t/1000); if(t<dur) raf=requestAnimationFrame(q); else ok(); }; raf=requestAnimationFrame(q); });
    const camada=(ref,antes,cls)=>{ const s=document.createElementNS(NS,'svg'); s.setAttribute('class','parado-arte '+cls); s.setAttribute('aria-hidden','true'); ref[antes?'before':'after'](s); return s; };

    async function titulo(id){
      fazendo=id; const junta=separa(h1); h1.classList.add('solto'); const letras=[...h1.querySelectorAll('.l i')], arte=document.createElementNS(NS,'svg'), base=document.createElement('b');
      arte.setAttribute('class','parado-arte'); arte.setAttribute('aria-hidden','true'); arte.style.cssText='left:0;top:0;width:100%;height:100%';
      base.style.cssText='display:inline-block;width:0;height:0'; h1.append(base);
      const r=h1.getBoundingClientRect(), em=parseFloat(getComputedStyle(h1).fontSize), pe=base.getBoundingClientRect().bottom-r.top; base.remove(); h1.append(arte);
      const m={em,W:r.width,pe,topo:pe-em*.7,c:letras.map(e=>{ const b=e.getBoundingClientRect(); return b.left+(b.width-em*.06)/2-r.left; })};
      desfaz={partes:letras,artes:[arte],fim(){ junta(); h1.classList.remove('solto'); }};
      await rodar(TITULO[id].dur,TITULO[id].monta(m,letras,arte)); limpa();
    }
    async function botao(){
      fazendo='botao'; const tras=camada(btn,true,'tras'), frente=camada(btn,false,'frente');
      [tras,frente].forEach(s=>s.style.cssText=`left:${btn.offsetLeft}px;top:${btn.offsetTop}px;width:${btn.offsetWidth}px;height:${btn.offsetHeight}px`);
      desfaz={partes:[btn],artes:[tras,frente],fim(){ tras.remove(); frente.remove(); btn.style.transform=btn.style.transition=''; }};
      await rodar(RESPINGO,respingo(btn,tras,frente)); limpa();
    }
    function limpa(){ cancelAnimationFrame(raf); clearTimeout(saindo); saindo=null; const d=desfaz; desfaz=null; fazendo=null; if(d) d.fim(); }
    /* interrompe: as partes voltam ao lugar em 0,25 s, sem salto */
    function para(){
      if(!desfaz||saindo) return; cancelAnimationFrame(raf);
      desfaz.partes.forEach(e=>{ e.style.transition='transform .25s ease-out'; e.style.transform='none'; }); desfaz.artes.forEach(s=>{ s.style.transition='opacity .2s'; s.style.opacity=0; });
      saindo=setTimeout(limpa,260);
    }
    async function rodada(){
      if(menos.matches||document.hidden||desfaz||!livre()){ agenda(ESPERA); return; }
      const id=ORDEM[vez++%ORDEM.length]; await titulo(id); await botao(); agenda(PAUSA);
    }
    /* se a rodada for interrompida, as promessas dela nunca terminam: quem marca a próxima é o mexeu() */
    const mexeu=()=>{ para(); agenda(ESPERA); };
    ['pointerdown','keydown','wheel','touchstart'].forEach(e=>addEventListener(e,mexeu,{passive:true}));
    sc.addEventListener('scroll',mexeu,{passive:true});
    addEventListener('pointermove',e=>{ if(e.pointerType==='mouse'&&!desfaz) agenda(ESPERA); },{passive:true});   /* o mouse só adia; não corta o que já começou */
    ['resize','langchange'].forEach(e=>(e==='resize'?window:document).addEventListener(e,()=>{ limpa(); agenda(ESPERA); }));
    document.addEventListener('visibilitychange',()=>{ limpa(); agenda(ESPERA); });
    agenda(ESPERA);
    return {titulo,botao,rodada,para,limpa,get fazendo(){ return fazendo; }};
  }
  window.HeroParado={ESPERA,PAUSA,ORDEM,start};
})();
