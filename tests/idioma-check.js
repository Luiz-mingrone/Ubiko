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

  /* menu suspenso: começa fechado, abre no botão, fecha com Esc (foco volta ao botão), clique fora ou escolha */
  const bt=document.querySelector('.lang-btn'), menu=document.querySelector('.lang-menu');
  if(!bt||!menu){ window.__idioma={pass:false,fails:['language dropdown missing']}; Idioma.set(start); return; }
  const op=l=>menu.querySelector('[data-lang="'+l+'"]'), open=()=>bt.getAttribute('aria-expanded')==='true'&&getComputedStyle(menu).visibility==='visible';
  const key=k=>document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true,cancelable:true}));
  const sc=document.getElementById('scr'), y0=sc.scrollTop; sc.scrollTop=0; await wait(300);
  if(open()) fails.push('menu starts open');
  if(bt.textContent.trim()!=='PT'||bt.getAttribute('aria-label')!=='Idioma: Português') fails.push('pt button '+bt.textContent.trim()+' / '+bt.getAttribute('aria-label'));
  bt.click(); await wait(250);
  if(!open()) fails.push('menu did not open');
  if(document.activeElement!==op('pt')) fails.push('focus not on current language');
  ['pt','en'].forEach(l=>{ const r=op(l).getBoundingClientRect(), h=document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2);
    if(!op(l).contains(h)) fails.push(l+' option covered');
    if(r.left<0||r.right>innerWidth||r.height<44) fails.push(l+' option size/position '+Math.round(r.left)+'..'+Math.round(r.right)+' h'+Math.round(r.height)); });
  key('ArrowDown'); if(document.activeElement!==op('en')) fails.push('arrow down');
  key('Escape'); await wait(250);
  if(open()||document.activeElement!==bt) fails.push('Esc did not close and return focus');
  bt.click(); await wait(50); document.body.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); await wait(250);
  if(open()) fails.push('outside click did not close');
  bt.click(); await wait(50); op('en').click(); await wait(250);
  if(open()) fails.push('menu still open after choosing');
  if(bt.textContent.trim()!=='EN'||bt.getAttribute('aria-label')!=='Language: English') fails.push('en button '+bt.textContent.trim()+' / '+bt.getAttribute('aria-label'));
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
  if(op('en').getAttribute('aria-checked')!=='true'||op('pt').getAttribute('aria-checked')!=='false') fails.push('EN not marked as chosen');
  try{ if(localStorage.getItem('ubiko-lang')!=='en') fails.push('choice not saved'); }catch(e){}

  op('pt').click(); await wait(50);
  const back=snap();
  if(JSON.stringify(back)!==JSON.stringify(pt)) fails.push('switching back to PT did not restore the original text');

  Idioma.set(start); sc.scrollTop=y0;
  window.__idioma={pass:fails.length===0,fails};
})();
