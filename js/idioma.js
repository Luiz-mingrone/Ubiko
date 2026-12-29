/* Português / inglês.
   - O texto em português fica no próprio HTML; aqui só está o inglês.
   - Elementos traduzidos: data-i18n="chave" (troca o conteúdo, aceita <br> e <span>)
     e data-i18n-attr="atributo:chave;outro:chave" (alt, aria-label, title).
   - Textos montados pelo JS (mensagens do WhatsApp, rótulos das bolinhas) ficam em JS_TXT, nos dois idiomas.
   - Escolha: ?lang=en no endereço > escolha salva no navegador > português.
   - Ao trocar, dispara o evento "langchange" no document. */
(function(){
  const EN={
    'doc.title':'Ubiko · Boat tours in Cananéia',
    'hero.tag':'your photo here',
    'hero.p':'Discover its history, nature and beauty',
    'btn.book':'Book on WhatsApp →',
    'hero.hint':'scroll to sail<br>↓',
    'intro.h3':'Choose one of our destinations',
    'about.h':'Boat transfers in Cananéia',
    'about.p':'Ubiko takes you by boat to the islands and beaches of the region. Pick a destination, set the date on WhatsApp and we take care of the crossing.',
    'card.go':'I want this tour',
    'c1.meta':'About 4 h · departs at 9 am (example)','c2.meta':'About 4 h · departs at 9 am (example)','c3.meta':'About 4 h · departs at 9 am (example)',
    'prog':'Islands','prog1':'Go to Praia do Pereirinha','prog2':'Go to Ilha do Bom Abrigo','prog3':'Go to Marujá',
    'c1.sub':'An encounter with the dolphins of Ilha do Cardoso',
    'c1.p':'Praia do Pereirinha is one of Cananéia’s best-known tours, famous for the chance to spot <b>Guiana dolphins</b>.<br>Besides the long stretch of sand and usually calm waters, the place offers a close look at the preserved nature of Ilha do Cardoso.',
    'c1.gal':'See photos: Praia do Pereirinha',
    'c1.a2':'Guiana dolphins','c1.a3':'Ilha do Cardoso forest',   /* "Praia do Pereirinha" é nome próprio */
    'c2.p':'One of the most special places on the Cananéia coast. Its small <b>sheltered beach</b> and waters that, on good days, turn <b>crystal clear</b> make it a perfect spot to take in the scenery and relax. At the top of the island, the <b>lighthouse</b> completes the view and recalls the region’s seafaring history. The tour depends on <b>sea conditions</b>.',
    'c2.sub':'Open sea, clear waters and untouched nature',
    'c2.gal':'See photos: Ilha do Bom Abrigo',
    'c2.a1':'Bom Abrigo lighthouse','c2.a2':'Dolphins along the way','c2.a3':'The island’s beach',
    'c3.p':'On the southern tip of Ilha do Cardoso, Marujá is a <b>caiçara community</b> (traditional coastal fishing folk) that keeps a simple seaside way of life. With beautiful views of <b>mangroves</b> and <b>Atlantic Forest</b> along the way, enjoy a <b>long beach</b>, <b>trails</b> through nature and the warm welcome of the locals. It’s the perfect getaway for anyone who wants to escape the routine, get a taste of caiçara culture and enjoy an unhurried day.',
    'c3.sub':'Beach and caiçara tradition',
    'c3.gal':'See photos: Marujá',
    'c3.a2':'Mangroves','c3.a3':'Atlantic Forest trail',   /* "Praia do Marujá" é nome próprio: igual nos dois idiomas */
    'dock.eyebrow':'End of the route',
    'dock.h3':'Ready to<br>come aboard?',
    'dock.p':'Send us a message with the date and the number of people. We’ll reply with times and prices.',
    'info.board':'<b>Boarding</b>Cananéia pier (example)',
    'info.hours':'<b>Hours</b>Every day, 8am to 5pm',
    'foot.name':'© 2026 Company name',
    'fab':'Book on WhatsApp',
    'lb':'Island photos','lb.close':'Close','lb.prev':'Previous photo','lb.next':'Next photo',
    'gal.title':'Cananéia up close',
    'lang':'Language',
    'abertura':'Loading'
  };
  const JS_TXT={
    pt:{wa:'Olá! Quero reservar um passeio de barco.\n\nData: \nNúmero de pessoas: ',
        waIsle:'Olá! Quero reservar o passeio para {art} {nome}.\n\nData: \nNúmero de pessoas: ',
        photoN:'Foto {n} de {m}', more:'Ler mais', less:'Ler menos', galT:'Cananéia de perto', galOpen:'Ver fotos: Cananéia de perto · {t}',
        gal1:'Pôr do sol no canal', gal2:'Golfinhos no caminho', gal3:'Manguezal', gal4:'Aves no fim da tarde', gal5:'Praia deserta', gal6:'Comunidade caiçara', gal7:'Píer do Marujá', gal8:'Trilha na Mata Atlântica', gal9:'Volta ao entardecer', gal10:'Farol do Bom Abrigo', gal11:'Caranguejo na areia', gal12:'Caiaque no estuário'},
    en:{wa:'Hi! I’d like to book a boat tour.\n\nDate: \nNumber of people: ',
        waIsle:'Hi! I’d like to book the tour to {nome}.\n\nDate: \nNumber of people: ',
        photoN:'Photo {n} of {m}', more:'Read more', less:'Show less', galT:'Cananéia up close', galOpen:'See photos: Cananéia up close · {t}',
        gal1:'Sunset on the channel', gal2:'Dolphins along the way', gal3:'Mangrove', gal4:'Birds at dusk', gal5:'Empty beach', gal6:'Caiçara community', gal7:'Marujá pier', gal8:'Atlantic Forest trail', gal9:'Heading back at sunset', gal10:'Bom Abrigo lighthouse', gal11:'Crab on the sand', gal12:'Kayaking the estuary'}
  };
  const KEY='ubiko-lang';
  const PT={}, PT_ATTR=new Map();
  let lang='pt';
  const langBox=document.querySelector('.lang'), langBtn=document.querySelector('.lang-btn'), langOps=[...document.querySelectorAll('.lang-menu [data-lang]')];

  /* guarda o português que está no HTML, para poder voltar a ele */
  document.querySelectorAll('[data-i18n]').forEach(el=>{ PT[el.dataset.i18n]=el.innerHTML; });
  document.querySelectorAll('[data-i18n-attr]').forEach(el=>{
    PT_ATTR.set(el,el.dataset.i18nAttr.split(';').map(p=>{ const [a,k]=p.split(':'); return [a,k,el.getAttribute(a)]; }));
  });
  PT['doc.title']=document.title;

  function apply(){
    const en=lang==='en';
    document.documentElement.lang=en?'en':'pt-BR';
    document.title=en?EN['doc.title']:PT['doc.title'];
    document.querySelectorAll('[data-i18n]').forEach(el=>{
      const k=el.dataset.i18n, v=en&&k in EN?EN[k]:PT[k];
      if(el.innerHTML!==v) el.innerHTML=v;
    });
    PT_ATTR.forEach((list,el)=>list.forEach(([a,k,pt])=>el.setAttribute(a,en&&k in EN?EN[k]:pt)));
    langOps.forEach(b=>b.setAttribute('aria-checked',String(b.dataset.lang===lang)));
    if(langBtn){ langBtn.querySelector('.lang-atual').textContent=en?'EN':'PT'; langBtn.setAttribute('aria-label',en?'Language: English':'Idioma: Português'); }
    document.dispatchEvent(new CustomEvent('langchange',{detail:{lang}}));
  }
  function set(l){
    l=l==='en'?'en':'pt';
    if(l===lang&&document.documentElement.dataset.langReady) return;
    lang=l; document.documentElement.dataset.langReady='1';
    try{ localStorage.setItem(KEY,lang); }catch(e){}
    apply();
  }
  function t(key,vars){
    let s=JS_TXT[lang][key]||JS_TXT.pt[key]||'';
    for(const k in vars||{}) s=s.replace('{'+k+'}',vars[k]);
    return s;
  }

  /* menu do idioma: abre no botão; fecha ao escolher, com Esc, ao clicar fora, ao sair com Tab ou ao rolar a página */
  if(langBtn){
    const isOpen=()=>langBtn.getAttribute('aria-expanded')==='true';
    const abrir=v=>langBtn.setAttribute('aria-expanded',String(v));
    const fechar=()=>{ if(isOpen()){ abrir(false); langBtn.focus({preventScroll:true}); } };
    langBtn.addEventListener('click',()=>{ if(isOpen()){ fechar(); return; }
      abrir(true); (langOps.find(b=>b.dataset.lang===lang)||langOps[0]).focus({preventScroll:true}); });
    langBtn.addEventListener('keydown',e=>{ if(e.key==='ArrowDown'&&!isOpen()){ e.preventDefault(); langBtn.click(); } });
    langOps.forEach((b,i)=>{
      b.addEventListener('click',()=>{ set(b.dataset.lang); fechar(); });
      b.addEventListener('keydown',e=>{ const n=langOps.length, to={ArrowDown:(i+1)%n,ArrowUp:(i+n-1)%n,Home:0,End:n-1}[e.key];
        if(to!==undefined){ e.preventDefault(); langOps[to].focus({preventScroll:true}); } });
    });
    langBox.addEventListener('keydown',e=>{ if(e.key==='Escape'&&isOpen()){ e.stopPropagation(); fechar(); } });
    langBox.addEventListener('focusout',e=>{ if(e.relatedTarget&&!langBox.contains(e.relatedTarget)) abrir(false); });
    document.addEventListener('pointerdown',e=>{ if(!langBox.contains(e.target)) abrir(false); });
    const scr=document.getElementById('scr'); if(scr) scr.addEventListener('scroll',()=>{ if(isOpen()) abrir(false); },{passive:true});
  }
  let start=new URLSearchParams(location.search).get('lang');
  if(!start){ try{ start=localStorage.getItem(KEY); }catch(e){} }
  lang=start==='en'?'en':'pt';
  document.documentElement.dataset.langReady='1';
  apply();
  window.Idioma={get lang(){return lang},set,t};
})();
