/* Carrega rota-check.js na página aberta e devolve um resumo curto (para rodar via ferramenta ou console). */
(async()=>{
  delete window.__rota; delete window.__rotaSummary;   /* nunca reaproveitar o resultado de uma rodada anterior */
  await new Promise(r=>setTimeout(r,800));
  const s=document.createElement('script'); s.src='tests/rota-check.js?'+Date.now(); document.body.appendChild(s);
  for(let i=0;i<200&&!window.__rota;i++) await new Promise(r=>setTimeout(r,200));
  delete window.__carta; const s2=document.createElement('script'); s2.src='tests/carta-check.js?'+Date.now(); document.body.appendChild(s2);
  for(let i=0;i<200&&!window.__carta;i++) await new Promise(r=>setTimeout(r,200));
  const R=window.__rota, C=window.__carta||{pass:false,fails:['carta-check did not finish']};
  window.__rotaSummary=JSON.stringify({vp:innerWidth+'x'+innerHeight,pass:R.pass&&C.pass,fails:R.fails,carta:C.fails,shape:R.shape,cardH:R.stops.map(s=>s.cardH),end:R.end});
})();
