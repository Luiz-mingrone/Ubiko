/* Português / inglês / espanhol.
   - O texto em português fica no próprio HTML; aqui estão o inglês (EN) e o espanhol (ES).
   - Elementos traduzidos: data-i18n="chave" (troca o conteúdo, aceita <br> e <span>)
     e data-i18n-attr="atributo:chave;outro:chave" (alt, aria-label, title).
   - Textos montados pelo JS (mensagens do WhatsApp, rótulos das bolinhas) ficam em JS_TXT, nos três idiomas.
   - Novo idioma: um bloco de textos aqui, uma linha em LANGS, um bloco em JS_TXT e um botão em .lang-menu, no index.html.
   - Escolha: ?lang=en ou ?lang=es no endereço > escolha salva no navegador > português.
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
    'faq.h3':'Frequently asked questions','faq.p':'Didn’t find your answer?','faq.wa':'Ask us on WhatsApp →',
    'faq.q1':'How do I book?',
    'faq.a1':'Send us a WhatsApp message with the destination, the date and the number of people. We’ll reply with available times and prices.',
    'faq.q2':'How much does a tour cost?',
    'faq.a2':'Prices are given on WhatsApp. Tell us which destination you want, the date and how many people are coming.',
    'faq.q3':'Which places can I visit?',
    'faq.a3':'There are three destinations today: Praia do Pereirinha, Ilha do Bom Abrigo and Marujá. Each one has photos and a description along the route, further up this page.',
    'faq.q4':'Will I definitely see dolphins?',
    'faq.a4':'We can’t guarantee it, as they are wild animals. Praia do Pereirinha is known for the chance to spot Guiana dolphins.',
    'faq.q5':'What if the weather is bad?',
    'faq.a5':'The tour to Ilha do Bom Abrigo is on the open sea and depends on sea conditions. Close to the date, check the forecast with us on WhatsApp.',
    'faq.q6':'What should I bring?',
    'faq.a6':'Sunscreen, a hat or cap, insect repellent, water, swimwear, a towel and a light jacket for the wind. A waterproof bag helps protect your phone.',
    'fab':'Book on WhatsApp',
    'lb':'Island photos','lb.close':'Close','lb.prev':'Previous photo','lb.next':'Next photo',
    'gal.title':'Cananéia up close',
    'lang':'Language',
    'abertura':'Loading'
  };
  const ES={
    'doc.title':'Ubiko · Paseos en barco en Cananéia',
    'hero.tag':'tu foto aquí',
    'hero.p':'Descubre su historia, su naturaleza y su belleza',
    'btn.book':'Reservar por WhatsApp →',
    'hero.hint':'desliza para navegar<br>↓',
    'intro.h3':'Elige uno de nuestros destinos',
    'about.h':'Transporte turístico en Cananéia',
    'about.p':'Ubiko te lleva en barco a las islas y playas de la región. Elige el destino, acuerda la fecha por WhatsApp y nosotros nos encargamos de la travesía.',
    'card.go':'Quiero este paseo',
    'c1.meta':'Unas 4 h · salida a las 9 h (ejemplo)','c2.meta':'Unas 4 h · salida a las 9 h (ejemplo)','c3.meta':'Unas 4 h · salida a las 9 h (ejemplo)',
    'prog':'Islas','prog1':'Ir a Praia do Pereirinha','prog2':'Ir a Ilha do Bom Abrigo','prog3':'Ir a Marujá',
    'c1.sub':'Un encuentro con los delfines de Ilha do Cardoso',
    'c1.p':'Praia do Pereirinha es uno de los paseos más conocidos de Cananéia, famoso por la posibilidad de ver <b>delfines costeros</b>.<br>Además de su extensa franja de arena y sus aguas generalmente tranquilas, el lugar permite conocer de cerca la naturaleza preservada de Ilha do Cardoso.',
    'c1.gal':'Ver fotos: Praia do Pereirinha',
    'c1.a2':'Delfines costeros','c1.a3':'Bosque de Ilha do Cardoso',
    'c2.p':'Uno de los destinos más especiales de la costa de Cananéia. Su pequeña <b>playa resguardada</b> y sus aguas que, en días de buenas condiciones, se vuelven <b>cristalinas</b> hacen del lugar un escenario perfecto para apreciar el paisaje y relajarse. En lo alto de la isla, el <b>faro</b> completa la vista y evoca la historia de la navegación en la región. El paseo depende de las <b>condiciones del mar</b>.',
    'c2.sub':'Mar abierto, aguas claras y naturaleza preservada',
    'c2.gal':'Ver fotos: Ilha do Bom Abrigo',
    'c2.a1':'Faro de Bom Abrigo','c2.a2':'Delfines en el camino','c2.a3':'Playa de la isla',
    'c3.p':'Al sur de Ilha do Cardoso, Marujá es una <b>comunidad caiçara</b> (pescadores tradicionales de la costa) que conserva un modo de vida sencillo junto al mar. Con hermosas vistas de <b>manglares</b> y de la <b>Mata Atlántica</b> por el camino, disfruta de una <b>playa extensa</b>, <b>senderos</b> en plena naturaleza y la hospitalidad de su gente. Es el destino perfecto para quien quiere salir de la rutina, conocer la cultura caiçara y pasar un día sin prisa.',
    'c3.sub':'Playa y tradición caiçara',
    'c3.gal':'Ver fotos: Marujá',
    'c3.a2':'Manglar','c3.a3':'Sendero en la Mata Atlántica',
    'dock.eyebrow':'Fin de la ruta',
    'dock.h3':'¿Todo listo<br>para embarcar?',
    'dock.p':'Envíanos un mensaje con la fecha y el número de personas. Te respondemos con horarios y precios.',
    'info.board':'<b>Embarque</b>Muelle de Cananéia (ejemplo)',
    'info.hours':'<b>Horario</b>Todos los días, de 8 h a 17 h',
    'faq.h3':'Preguntas frecuentes','faq.p':'¿No encontraste tu respuesta?','faq.wa':'Pregunta por WhatsApp →',
    'faq.q1':'¿Cómo hago para reservar?',
    'faq.a1':'Envíanos un mensaje por WhatsApp con el destino, la fecha y el número de personas. Te respondemos con los horarios disponibles y los precios.',
    'faq.q2':'¿Cuánto cuesta el paseo?',
    'faq.a2':'Los precios se informan por WhatsApp. Dinos qué destino quieres, la fecha y cuántas personas van.',
    'faq.q3':'¿Qué lugares puedo visitar?',
    'faq.a3':'Hoy son tres destinos: Praia do Pereirinha, Ilha do Bom Abrigo y Marujá. Cada uno tiene fotos y una descripción en la ruta, más arriba en esta página.',
    'faq.q4':'¿Es seguro que veré delfines?',
    'faq.a4':'No se puede garantizar, porque son animales libres en la naturaleza. Praia do Pereirinha es conocida por la posibilidad de ver delfines costeros.',
    'faq.q5':'¿Y si hace mal tiempo?',
    'faq.a5':'El paseo a Ilha do Bom Abrigo es en mar abierto y depende de las condiciones del mar. Cerca de la fecha, confirma con nosotros por WhatsApp cómo está el pronóstico.',
    'faq.q6':'¿Qué debo llevar?',
    'faq.a6':'Protector solar, sombrero o gorra, repelente, agua, traje de baño, toalla y un abrigo ligero para el viento. Una bolsa impermeable ayuda a proteger el celular.',
    'fab':'Reservar por WhatsApp',
    'lb':'Fotos de la isla','lb.close':'Cerrar','lb.prev':'Foto anterior','lb.next':'Foto siguiente',
    'gal.title':'Cananéia de cerca',
    'lang':'Idioma',
    'abertura':'Cargando'
  };
  /* idiomas do menu: código do <html lang>, sigla e rótulo do botão, textos (o português vem do HTML) */
  const LANGS={
    pt:{html:'pt-BR',sigla:'PT',rotulo:'Idioma: Português',txt:{}},
    en:{html:'en',sigla:'EN',rotulo:'Language: English',txt:EN},
    es:{html:'es',sigla:'ES',rotulo:'Idioma: Español',txt:ES}
  };
  const JS_TXT={
    pt:{wa:'Olá! Quero reservar um passeio de barco.\n\nData: \nNúmero de pessoas: ',
        waIsle:'Olá! Quero reservar o passeio para {art} {nome}.\n\nData: \nNúmero de pessoas: ',
        waFaq:'Olá! Tenho uma dúvida sobre os passeios: ',
        photoN:'Foto {n} de {m}', more:'Ler mais', less:'Ler menos', galT:'Cananéia de perto', galOpen:'Ver fotos: Cananéia de perto · {t}',
        gal1:'Pôr do sol no canal', gal2:'Golfinhos no caminho', gal3:'Manguezal', gal4:'Aves no fim da tarde', gal5:'Praia deserta', gal6:'Comunidade caiçara', gal7:'Píer do Marujá', gal8:'Trilha na Mata Atlântica', gal9:'Volta ao entardecer', gal10:'Farol do Bom Abrigo', gal11:'Caranguejo na areia', gal12:'Caiaque no estuário'},
    en:{wa:'Hi! I’d like to book a boat tour.\n\nDate: \nNumber of people: ',
        waIsle:'Hi! I’d like to book the tour to {nome}.\n\nDate: \nNumber of people: ',
        waFaq:'Hi! I have a question about the tours: ',
        photoN:'Photo {n} of {m}', more:'Read more', less:'Show less', galT:'Cananéia up close', galOpen:'See photos: Cananéia up close · {t}',
        gal1:'Sunset on the channel', gal2:'Dolphins along the way', gal3:'Mangrove', gal4:'Birds at dusk', gal5:'Empty beach', gal6:'Caiçara community', gal7:'Marujá pier', gal8:'Atlantic Forest trail', gal9:'Heading back at sunset', gal10:'Bom Abrigo lighthouse', gal11:'Crab on the sand', gal12:'Kayaking the estuary'},
    es:{wa:'¡Hola! Quiero reservar un paseo en barco.\n\nFecha: \nNúmero de personas: ',
        waIsle:'¡Hola! Quiero reservar el paseo a {nome}.\n\nFecha: \nNúmero de personas: ',
        waFaq:'¡Hola! Tengo una duda sobre los paseos: ',
        photoN:'Foto {n} de {m}', more:'Leer más', less:'Leer menos', galT:'Cananéia de cerca', galOpen:'Ver fotos: Cananéia de cerca · {t}',
        gal1:'Atardecer en el canal', gal2:'Delfines en el camino', gal3:'Manglar', gal4:'Aves al caer la tarde', gal5:'Playa desierta', gal6:'Comunidad caiçara', gal7:'Muelle de Marujá', gal8:'Sendero en la Mata Atlántica', gal9:'Regreso al atardecer', gal10:'Faro de Bom Abrigo', gal11:'Cangrejo en la arena', gal12:'Kayak en el estuario'}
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

  const valido=l=>Object.hasOwn(LANGS,l)?l:'pt';
  function apply(){
    const L=LANGS[lang], T=L.txt;
    document.documentElement.lang=L.html;
    document.title=T['doc.title']||PT['doc.title'];
    document.querySelectorAll('[data-i18n]').forEach(el=>{
      const k=el.dataset.i18n, v=k in T?T[k]:PT[k];
      if(el.innerHTML!==v) el.innerHTML=v;
    });
    PT_ATTR.forEach((list,el)=>list.forEach(([a,k,pt])=>el.setAttribute(a,k in T?T[k]:pt)));
    langOps.forEach(b=>b.setAttribute('aria-checked',String(b.dataset.lang===lang)));
    if(langBtn){ langBtn.querySelector('.lang-atual').textContent=L.sigla; langBtn.setAttribute('aria-label',L.rotulo); }
    document.dispatchEvent(new CustomEvent('langchange',{detail:{lang}}));
  }
  function set(l){
    l=valido(l);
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
  lang=valido(start);
  document.documentElement.dataset.langReady='1';
  apply();
  window.Idioma={get lang(){return lang},set,t};
})();
