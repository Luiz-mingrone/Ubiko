/* Teste do mar cobrindo o Hero: a foto mergulha (zoom, desfoque, tom azul) e o texto afunda com a água.
   Desenho: docs/superpowers/specs/2026-12-10-hero-mergulho-design.md. Resultado em window.__mergulho = {pass, fails}. */
(async function(){
  const fails=[], wait=ms=>new Promise(r=>setTimeout(r,ms));
  const done=()=>{ window.__mergulho={pass:fails.length===0,fails}; };
  const sc=document.getElementById('scr'), sea=document.getElementById('sea'), hero=document.querySelector('.hero');
  const photo=hero.querySelector('.photo'), blur=hero.querySelector('.photo-blur'), shade=document.getElementById('shade');
  const txt=hero.querySelector('.hero-txt'), h1=txt.querySelector('h1'), para=txt.querySelector('p'), hb=txt.querySelector('.btn');
  if(!blur){ fails.push('no .photo-blur'); }
  if(typeof heroDive!=='function'){ fails.push('heroDive is not defined'); return done(); }
  const go=y=>{ sc.scrollTop=y; up(); };
  const S=sea.offsetTop, vh=sc.clientHeight;
  const cs=el=>getComputedStyle(el), op=el=>+cs(el).opacity;
  const scale=()=>new DOMMatrix(cs(photo).transform==='none'?undefined:cs(photo).transform).a;
  const near=(tag,v,want,tol)=>{ if(!(Math.abs(v-want)<=tol)) fails.push(tag+': '+(+v).toFixed(3)+' (want '+want+'±'+tol+')'); };
  const top=()=>txt.getBoundingClientRect().top;

  go(0); await wait(50);
  near('top scale',scale(),1,.005); if(blur) near('top blur',op(blur),0,.01); near('top shade',op(shade),0,.01); near('top h1',op(h1),1,.01);
  const y0=top();

  go(S*.5); await wait(50);
  near('half scale',scale(),1.11,.01); if(blur) near('half blur',op(blur),.5,.02); near('half shade',op(shade),.3,.02);
  near('half text offset',top()-y0,.09*vh,2); near('half h1',op(h1),.45,.02); near('half para',op(para),.45,.02);
  /* o botão desce junto mas não fica transparente (senão o botão fixo "pula" para opaco na troca) */
  for(let el=hb; el && el!==hero; el=el.parentElement) if(op(el)!==1){ fails.push('button stays opaque: '+(el.className||el.tagName)+' opacity '+op(el)); break; }
  /* só transform e opacity mudam a cada quadro: a foto não tem filtro calculado; a cópia desfocada tem um filtro fixo */
  if(cs(photo).filter!=='none') fails.push('photo filter static: photo has filter '+cs(photo).filter);
  const fHalf=blur?cs(blur).filter:'';
  /* a cópia desfocada fica exatamente em cima da foto (senão a imagem aparece dobrada no meio da passagem) */
  if(blur){ const a=photo.getBoundingClientRect(), b=blur.getBoundingClientRect();
    if(['left','top','width','height'].some(k=>Math.abs(a[k]-b[k])>1)) fails.push('blur copy misaligned ('+[b.left-a.left,b.top-a.top,b.width-a.width].map(Math.round)+')'); }
  /* a cor de cima é o azul oceano, abaixo do texto (não mais o azul-marinho por cima de tudo) */
  if(cs(shade).backgroundColor!=='rgb(21, 69, 102)') fails.push('no navy shade: shade is '+cs(shade).backgroundColor);
  if(!(+cs(shade).zIndex < +cs(txt).zIndex)) fails.push('shade not below text (z '+cs(shade).zIndex+' vs '+cs(txt).zIndex+')');
  /* tela redimensionada / idioma trocado: relayout recalcula sem estragar o deslocamento */
  const d1=top()-y0; relayout(); near('offset follows resize',top()-y0,d1,1);

  go(S); await wait(50);
  near('covered scale',scale(),1.22,.01); if(blur) near('covered blur',op(blur),1,.01); near('covered shade',op(shade),.6,.02); near('covered h1',op(h1),0,.01);

  go(0); await wait(50);
  near('back scale',scale(),1,.005); if(blur) near('back blur',op(blur),0,.01); near('back shade',op(shade),0,.01); near('back h1',op(h1),1,.01);
  if(blur){ if(!/blur\(/.test(cs(blur).filter)) fails.push('blur copy has no blur filter'); if(cs(blur).filter!==fHalf) fails.push('blur filter changes with scroll'); }

  /* movimento reduzido: sem zoom, sem desfoque, texto parado; só o tom azul */
  heroDive(.5,true);
  near('reduced scale',scale(),1,.005); if(blur) near('reduced blur',op(blur),0,.01); near('reduced text',top()-y0,0,1); near('reduced shade',op(shade),.3,.02);
  go(0);

  /* onda: mais alta, em camadas, com espuma; agita mais enquanto sobe e acalma depois */
  const ids=['edgeBack','edgeMid','edgeFront','edgeLine','edgeFoam'], el=Object.fromEntries(ids.map(i=>[i,document.getElementById(i)]));
  ids.forEach(i=>{ if(!el[i]) fails.push('no #'+i); });
  if(el.edgeLine && cs(el.edgeLine).stroke!=='rgb(255, 255, 255)') fails.push('foam line not white ('+cs(el.edgeLine).stroke+')');
  const eh=document.querySelector('svg.sea-edge').getBoundingClientRect().height;
  if(eh<80) fails.push('edge height '+Math.round(eh)+'px (want >= 80)');
  if(innerWidth>=1440 && eh<140) fails.push('edge height '+Math.round(eh)+'px at '+innerWidth+' (want >= 140)');
  if(el.edgeLine){
    go(S*.38); const hRise=el.edgeLine.getBBox().height;
    go(S); const hCalm=el.edgeLine.getBBox().height;
    if(!(hRise>hCalm*1.3)) fails.push('wave not livelier while rising ('+hRise.toFixed(1)+' vs '+hCalm.toFixed(1)+')');
    go(0);
  }
  done();
})();
