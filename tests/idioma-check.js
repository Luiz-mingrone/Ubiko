/* Teste da troca de idioma (js/idioma.js). Rode na página carregando este arquivo.
   Resultado em window.__idioma = {pass, fails}. Termina de volta no idioma em que começou. */
(async function(){
  const fails=[], wait=ms=>new Promise(r=>setTimeout(r,ms));
  const start=Idioma.lang;
  const snap=()=>({
    html:[...document.querySelectorAll('[data-i18n]')].map(e=>e.innerHTML),
    attrs:[...document.querySelectorAll('[data-i18n-attr]')].map(e=>e.dataset.i18nAttr.split(';').map(p=>e.getAttribute(p.split(':')[0])).join('|')),
    wa:[...document.querySelectorAll('.btn,#fab,.card .go')].map(a=>decodeURIComponent(a.href)),
    title:document.title});
  Idioma.set('pt'); await wait(50);
  const pt=snap();
  if(document.documentElement.lang!=='pt-BR') fails.push('pt: html lang '+document.documentElement.lang);

  document.querySelector('.lang button[data-lang="en"]').click(); await wait(50);
  const en=snap();
  if(Idioma.lang!=='en') fails.push('EN button did not switch');
  if(document.documentElement.lang!=='en') fails.push('en: html lang '+document.documentElement.lang);
  /* todo texto marcado precisa mudar em inglês (o que for igual nos dois idiomas não leva marcação) */
  pt.html.forEach((h,i)=>{ if(en.html[i]===h) fails.push('not translated: '+h.slice(0,40)); });
  pt.attrs.forEach((h,i)=>{ if(en.attrs[i]===h) fails.push('attr not translated: '+h.slice(0,40)); });
  if(en.title===pt.title) fails.push('title not translated');
  if(en.wa.some(u=>/Olá|Quero|Data:/.test(u))) fails.push('WhatsApp message still in Portuguese');
  const go=document.querySelector('.card .go');
  if(!go.querySelector('.x')) fails.push('X mark lost after switching');
  const nome=go.closest('.card').querySelector('.card-head .nm').textContent;
  if(!decodeURIComponent(go.href).includes(nome)) fails.push('island name missing in EN WhatsApp message');
  if(document.querySelector('.lang button[data-lang="en"]').getAttribute('aria-pressed')!=='true') fails.push('EN not marked pressed');
  try{ if(localStorage.getItem('ubiko-lang')!=='en') fails.push('choice not saved'); }catch(e){}

  document.querySelector('.lang button[data-lang="pt"]').click(); await wait(50);
  const back=snap();
  if(JSON.stringify(back)!==JSON.stringify(pt)) fails.push('switching back to PT did not restore the original text');

  Idioma.set(start);
  window.__idioma={pass:fails.length===0,fails};
})();
