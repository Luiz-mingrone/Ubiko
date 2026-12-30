/* Teste das perguntas frequentes. Rode na página carregando este arquivo. Resultado em window.__faq = {pass, fails}. */
(async function(){
  const fails=[], wait=ms=>new Promise(r=>setTimeout(r,ms)), sc=document.getElementById('scr'), y0=sc.scrollTop, lang=Idioma.lang;
  const faq=document.querySelector('.faq'), done=()=>{ Idioma.set(lang); sc.scrollTop=y0; window.__faq={pass:fails.length===0,fails}; };
  if(!faq){ fails.push('faq missing'); return done(); }
  const ds=[...faq.querySelectorAll('details')];
  /* tocar numa pergunta não pinta nem seleciona nada; com o teclado o contorno continua aparecendo */
  for(const e of [...ds.map(d=>d.querySelector('summary')),faq.querySelector('.faq-wa')]){ const c=getComputedStyle(e);
    if(c.webkitTapHighlightColor!=='rgba(0, 0, 0, 0)') fails.push('tap highlight '+c.webkitTapHighlightColor);
    if(e.matches('summary')&&c.userSelect!=='none') fails.push('question text selectable'); }
  if(ds.length<6) fails.push('questions '+ds.length);
  /* fica no mar, entre o Marujá e a galeria, sem encostar na rota, no card, nas polaroides nem na borda */
  const map=document.getElementById('map'), route=document.getElementById('route'), hit=(a,b,p=0)=>!(a.right+p<b.left||a.left-p>b.right||a.bottom+p<b.top||a.top-p>b.bottom);
  const lugar=l=>{ const r=faq.getBoundingClientRect(), k=G.k, mr=map.getBoundingClientRect(), vx=map.viewBox.baseVal.x, s=sc.getBoundingClientRect();
    if(r.left<s.left+6||r.right>s.left+sc.clientWidth-6) fails.push(l+' off screen '+Math.round(r.left)+'..'+Math.round(r.right));
    if(r.top<mr.top+3820*k+100) fails.push(l+' too close to Marujá');
    if(Math.min(...galPolas.map(p=>p.getBoundingClientRect().top))<r.bottom+24) fails.push(l+' touches the polaroids');
    if(G.mobile){ if(r.width<Math.min(780,sc.clientWidth*.93)) fails.push(l+' not almost full width '+Math.round(r.width)); return; }   /* celular: a rota passa por trás da placa */
    for(let i=0,T=route.getTotalLength();i<T;i+=6){ const q=route.getPointAtLength(i), x=mr.left+(q.x-vx)*k, y=mr.top+q.y*k; if(x>r.left-16&&x<r.right&&y>r.top&&y<r.bottom){ fails.push(l+' over the route'); break; } } };
  /* rolando do Marujá até a galeria: nunca aparece junto do card e o barco nunca passa por cima */
  { const mr=map.getBoundingClientRect(), a=sc.scrollTop+mr.top+3820*G.k-sc.clientHeight*.6, b=sc.scrollTop+faq.getBoundingClientRect().bottom, bo=document.getElementById('boat'); let viu=false, atras=false;
    for(let y=a;y<b;y+=sc.clientHeight/25){ sc.scrollTop=y; up(); const on=faq.classList.contains('in'); viu=viu||on;
      if(on&&document.querySelector('.card.show')){ fails.push('shown with an open card'); break; }
      const b=bo.getBoundingClientRect(), f=faq.getBoundingClientRect();
      if(on&&hit(b,f)){ if(!G.mobile){ fails.push('boat over the questions'); break; }
        atras=true;
        const by=(b.top+b.bottom)/2, bx=(b.left+b.right)/2;   /* passa por trás do meio da placa */
        if(by>f.top+f.height*.25&&by<f.bottom-10&&Math.abs(bx-(f.left+f.right)/2)>f.width*.12){ fails.push('boat not behind the middle '+Math.round(bx)); break; }
        if(+getComputedStyle(document.getElementById('boatLayer')).zIndex>=+getComputedStyle(faq).zIndex){ fails.push('boat in front of the sign'); break; } } }
    if(G.mobile&&!atras) fails.push('boat never passes behind the sign');
    if(!viu) fails.push('never shown'); }
  for(const l of ['pt','en','es']){ Idioma.set(l); await wait(60); const alt=sc.scrollHeight; lugar(l);
    for(const [i,d] of ds.entries()){ const s=d.querySelector('summary'), p=d.querySelector('p');
      if(d.open) fails.push(l+' question '+(i+1)+' starts open');
      s.scrollIntoView({block:'center'}); up(); await wait(20);
      const r=s.getBoundingClientRect(), h=document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2);
      if(r.height<44) fails.push(l+' question '+(i+1)+' touch height '+Math.round(r.height));
      if(!s.contains(h)) fails.push(l+' question '+(i+1)+' covered');
      s.click(); await wait(20);
      if(!d.open||!(p.getBoundingClientRect().height>10)) fails.push(l+' question '+(i+1)+' does not open');
      if(p.scrollWidth>p.clientWidth+1||s.scrollWidth>s.clientWidth+1) fails.push(l+' question '+(i+1)+' text cut');
      if(sc.scrollHeight!==alt) fails.push(l+' opening moved the page'); if(d===ds[1]) lugar(l+' open');
      if(ds.filter(x=>x.open).length!==1) fails.push(l+' more than one open');
      s.click(); await wait(20); }
    const u=decodeURIComponent(faq.querySelector('.faq-wa').href), quer={pt:'Olá! Tenho uma dúvida',en:'Hi! I have a question',es:'¡Hola! Tengo una duda'}[l];
    if(!u.includes('wa.me/')||!u.includes(quer)) fails.push(l+' WhatsApp link '+u);
    if(sc.scrollWidth>sc.clientWidth) fails.push(l+' hscroll'); }
  done();
})();
