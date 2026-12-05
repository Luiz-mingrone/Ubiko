/* Teste do barco que troca de cor ao clicar (docs/superpowers/specs/2026-12-05-barco-cores-design.md).
   Rode via tests/rota-run.js. Resultado em window.__barco = {pass, fails}. */
(async function(){
  const fails=[], wait=ms=>new Promise(r=>setTimeout(r,ms));
  const done=()=>{ window.__barco={pass:fails.length===0,fails}; };
  const sc=document.getElementById('scr'), sea=document.getElementById('sea'), boat=document.getElementById('boat');
  const hit=document.querySelector('#boatLayer .boat-hit');
  if(!hit){ fails.push('no .boat-hit'); return done(); }
  const use=boat.querySelector('use'), fill=()=>getComputedStyle(use).fill;
  const WANT=['rgb(242, 225, 187)','rgb(245, 138, 85)','rgb(255, 209, 102)','rgb(85, 221, 224)','rgb(255, 255, 255)'];

  /* barco no mar, entre as ilhas 01 e 02 (cards fechados) */
  sc.scrollTop=2020*G.k-sc.clientHeight*(G.mobile?.34:.5)+sea.offsetTop+G.mapTop; up(); await wait(400);
  const hs=getComputedStyle(hit);
  if(!['auto','default'].includes(hs.cursor)) fails.push('cursor hints the click ('+hs.cursor+')');
  if(hs.touchAction!=='manipulation') fails.push('touch-action is '+hs.touchAction);
  if(!/drop-shadow/.test(getComputedStyle(boat).filter)) fails.push('boat has no shadow');
  if(fill()!=='rgb(255, 255, 255)') fails.push('does not start white ('+fill()+')');

  const r=use.getBoundingClientRect(), cx=r.left+r.width/2, cy=r.top+r.height/2;
  /* a área de toque não pode mudar o tamanho medido do barco (caranguejos, golfinhos e testes de rota usam #boat) */
  const br=boat.getBoundingClientRect();
  if(Math.abs(br.width-r.width)>2||Math.abs(br.height-r.height)>2) fails.push('hit area inflates #boat box ('+Math.round(br.width)+'x'+Math.round(br.height)+' vs logo '+Math.round(r.width)+'x'+Math.round(r.height)+')');
  /* a área de toque cobre o barco todo (proa e fundo do casco também respondem) */
  const hr=hit.getBoundingClientRect(), rad=hr.width/2, hx=hr.left+rad, hy=hr.top+hr.height/2;
  if(Math.abs(hx-cx)>2||Math.abs(hy-cy)>2) fails.push('hit area not centered on the boat');
  if(rad<r.height/2||rad<r.width/2) fails.push('hit area smaller than the boat (r '+Math.round(rad)+'px, boat '+Math.round(r.width)+'x'+Math.round(r.height)+')');
  if(rad*2<56) fails.push('hit area under 56px');
  if(document.elementFromPoint(cx+120,cy)===hit) fails.push('hit area reaches 120px from the boat');
  const at=document.elementFromPoint(cx,cy);
  if(at!==hit) fails.push('boat center does not hit .boat-hit ('+(at&&at.outerHTML.slice(0,40))+')');
  const keys=localStorage.length, top0=sc.scrollTop;
  const click=(x,y)=>{ const el=document.elementFromPoint(x,y); el&&el.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:x,clientY:y})); };
  for(const [i,w] of WANT.entries()){ click(cx,cy); await wait(30); if(fill()!==w) fails.push('click '+(i+1)+': '+fill()+' (want '+w+')'); }
  if(Math.abs(sc.scrollTop-top0)>1) fails.push('clicking the boat scrolled the page');
  if(localStorage.length!==keys) fails.push('color saved in localStorage');
  /* clique longe do barco não muda a cor */
  const f0=fill(); click(cx+120,cy); await wait(30);
  if(fill()!==f0) fails.push('click 120px away changed the color');
  /* volta a branco para não afetar outros testes */
  for(let n=0; n<5 && fill()!=='rgb(255, 255, 255)'; n++){ click(cx,cy); await wait(10); }
  done();
})();
