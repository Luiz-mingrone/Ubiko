/* Carrega rota-check.js na página aberta e devolve um resumo curto (para rodar via ferramenta ou console). */
(async()=>{
  delete window.__rota; delete window.__rotaSummary;   /* nunca reaproveitar o resultado de uma rodada anterior */
  const lang0=window.Idioma&&Idioma.lang; if(lang0) Idioma.set('pt');   /* os testes conferem os textos em português */
  await new Promise(r=>setTimeout(r,800));
  delete window.__abertura; const s0=document.createElement('script'); s0.src='tests/abertura-check.js?'+Date.now(); document.body.appendChild(s0);
  for(let i=0;i<100&&!window.__abertura;i++) await new Promise(r=>setTimeout(r,200));
  const AB=window.__abertura||{pass:false,fails:['abertura-check did not finish']};
  const s=document.createElement('script'); s.src='tests/rota-check.js?'+Date.now(); document.body.appendChild(s);
  for(let i=0;i<200&&!window.__rota;i++) await new Promise(r=>setTimeout(r,200));
  delete window.__carta; const s2=document.createElement('script'); s2.src='tests/carta-check.js?'+Date.now(); document.body.appendChild(s2);
  for(let i=0;i<200&&!window.__carta;i++) await new Promise(r=>setTimeout(r,200));
  delete window.__idioma; const s3=document.createElement('script'); s3.src='tests/idioma-check.js?'+Date.now(); document.body.appendChild(s3);
  for(let i=0;i<50&&!window.__idioma;i++) await new Promise(r=>setTimeout(r,200));
  delete window.__barco; const s4=document.createElement('script'); s4.src='tests/barco-check.js?'+Date.now(); document.body.appendChild(s4);
  for(let i=0;i<50&&!window.__barco;i++) await new Promise(r=>setTimeout(r,200));
  const B=window.__barco||{pass:false,fails:['barco-check did not finish']};
  delete window.__fab; const s5=document.createElement('script'); s5.src='tests/fab-check.js?'+Date.now(); document.body.appendChild(s5);
  for(let i=0;i<150&&!window.__fab;i++) await new Promise(r=>setTimeout(r,200));
  const F=window.__fab||{pass:false,fails:['fab-check did not finish']};
  delete window.__mergulho; const s6=document.createElement('script'); s6.src='tests/mergulho-check.js?'+Date.now(); document.body.appendChild(s6);
  for(let i=0;i<50&&!window.__mergulho;i++) await new Promise(r=>setTimeout(r,200));
  const M=window.__mergulho||{pass:false,fails:['mergulho-check did not finish']};
  delete window.__galeria; const s7=document.createElement('script'); s7.src='tests/galeria-check.js?'+Date.now(); document.body.appendChild(s7);
  for(let i=0;i<300&&!window.__galeria;i++) await new Promise(r=>setTimeout(r,200));
  const GL=window.__galeria||{pass:false,fails:['galeria-check did not finish']};
  delete window.__faq; const s8=document.createElement('script'); s8.src='tests/faq-check.js?'+Date.now(); document.body.appendChild(s8);
  for(let i=0;i<100&&!window.__faq;i++) await new Promise(r=>setTimeout(r,200));
  const Q=window.__faq||{pass:false,fails:['faq-check did not finish']};
  delete window.__paradoTeste; const s9=document.createElement('script'); s9.src='tests/parado-check.js?'+Date.now(); document.body.appendChild(s9);
  for(let i=0;i<250&&!window.__paradoTeste;i++) await new Promise(r=>setTimeout(r,200));
  const P=window.__paradoTeste||{pass:false,fails:['parado-check did not finish']};
  const R=window.__rota, C=window.__carta||{pass:false,fails:['carta-check did not finish']}, I=window.__idioma||{pass:false,fails:['idioma-check did not finish']};
  if(lang0) Idioma.set(lang0);
  window.__rotaSummary=JSON.stringify({vp:innerWidth+'x'+innerHeight,pass:AB.pass&&R.pass&&C.pass&&I.pass&&B.pass&&F.pass&&M.pass&&GL.pass&&Q.pass&&P.pass,fails:R.fails,carta:C.fails,idioma:I.fails,barco:B.fails,fab:F.fails,mergulho:M.fails,galeria:GL.fails,abertura:AB.fails,faq:Q.fails,parado:P.fails,shape:R.shape,cardH:R.stops.map(s=>s.cardH),end:R.end});
})();
